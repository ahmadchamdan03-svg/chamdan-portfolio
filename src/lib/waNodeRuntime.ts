import makeWASocket, {
  BufferJSON,
  DisconnectReason,
  fetchLatestBaileysVersion,
  initAuthCreds,
  proto,
  type AuthenticationCreds,
  type SignalDataSet,
  type SignalDataTypeMap,
  type WASocket,
} from "@whiskeysockets/baileys";
import type { SupabaseClient } from "@supabase/supabase-js";
import pino from "pino";
import { getWaRuntimeDbClient } from "@/lib/supabaseAdmin";
import type { WaDeviceStatus } from "@/types/database";

export interface WaRuntimeSnapshot {
  deviceId: string;
  status: WaDeviceStatus;
  qr: string | null;
  phoneNumber: string | null;
  lastError: string | null;
  updatedAt: number;
}

interface WaRuntimeEntry extends WaRuntimeSnapshot {
  sock: WASocket | null;
  accessToken?: string;
  saveQueue: Promise<void>;
  restarting: boolean;
}

declare global {
  var __chamdanWaRuntime: Map<string, WaRuntimeEntry> | undefined;
  var __chamdanWaProcessingOutbox: Set<string> | undefined;
}

const runtimeMap: Map<string, WaRuntimeEntry> =
  globalThis.__chamdanWaRuntime || new Map<string, WaRuntimeEntry>();
globalThis.__chamdanWaRuntime = runtimeMap;

const processingOutboxIds: Set<string> =
  globalThis.__chamdanWaProcessingOutbox || new Set<string>();
globalThis.__chamdanWaProcessingOutbox = processingOutboxIds;

function getOrCreateEntry(deviceId: string): WaRuntimeEntry {
  const existing = runtimeMap.get(deviceId);
  if (existing) {
    return existing;
  }
  const initial: WaRuntimeEntry = {
    deviceId,
    status: "disconnected",
    qr: null,
    phoneNumber: null,
    lastError: null,
    updatedAt: Date.now(),
    sock: null,
    saveQueue: Promise.resolve(),
    restarting: false,
  };
  runtimeMap.set(deviceId, initial);
  return initial;
}

export function getWaDeviceRuntimeState(deviceId: string): WaRuntimeSnapshot {
  const entry = runtimeMap.get(deviceId);
  if (!entry) {
    return {
      deviceId,
      status: "disconnected",
      qr: null,
      phoneNumber: null,
      lastError: null,
      updatedAt: Date.now(),
    };
  }
  return {
    deviceId: entry.deviceId,
    status: entry.status,
    qr: entry.qr,
    phoneNumber: entry.phoneNumber,
    lastError: entry.lastError,
    updatedAt: entry.updatedAt,
  };
}

export function normalizeWaPhoneNumber(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error("Nomor tujuan WhatsApp tidak boleh kosong.");
  }
  if (trimmed.includes("@")) {
    return trimmed;
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8") && digits.length >= 9) {
    digits = `62${digits}`;
  }

  if (digits.length < 8) {
    throw new Error(`Nomor tujuan WhatsApp tidak valid: "${input}".`);
  }
  return `${digits}@s.whatsapp.net`;
}

function reviveJson<T>(raw: unknown): T | null {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(JSON.stringify(raw), BufferJSON.reviver) as T;
  } catch {
    return null;
  }
}

function serializeForJsonb(value: unknown): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value, BufferJSON.replacer)) as Record<
    string,
    unknown
  >;
}

async function updateDeviceStatusInDb(
  db: SupabaseClient,
  deviceId: string,
  status: WaDeviceStatus,
  phoneNumber?: string | null
) {
  const payload: { status: WaDeviceStatus; phone_number?: string | null } = {
    status,
  };
  if (phoneNumber !== undefined) {
    payload.phone_number = phoneNumber;
  }
  await db.from("wa_devices").update(payload).eq("id", deviceId);
}

async function useSupabaseWaAuthState(
  deviceId: string,
  entry: WaRuntimeEntry
): Promise<{
  state: {
    creds: AuthenticationCreds;
    keys: {
      get: <T extends keyof SignalDataTypeMap>(
        type: T,
        ids: string[]
      ) => Promise<{ [id: string]: SignalDataTypeMap[T] }>;
      set: (data: SignalDataSet) => Promise<void>;
    };
  };
  saveCreds: () => Promise<void>;
}> {
  const db = getWaRuntimeDbClient(entry.accessToken);
  const { data: existingRow } = await db
    .from("wa_sessions")
    .select("creds, keys")
    .eq("id", deviceId)
    .maybeSingle();

  const revivedCreds = reviveJson<AuthenticationCreds>(existingRow?.creds);
  const creds: AuthenticationCreds =
    revivedCreds && "noiseKey" in revivedCreds ? revivedCreds : initAuthCreds();

  const keysMap: Record<string, Record<string, unknown>> =
    (reviveJson<Record<string, Record<string, unknown>>>(existingRow?.keys) as
      | Record<string, Record<string, unknown>>
      | null) || {};

  const persist = () => {
    entry.saveQueue = entry.saveQueue
      .catch(() => undefined)
      .then(async () => {
        const client = getWaRuntimeDbClient(entry.accessToken);
        await client.from("wa_sessions").upsert(
          {
            id: deviceId,
            creds: serializeForJsonb(creds),
            keys: serializeForJsonb(keysMap),
          },
          { onConflict: "id" }
        );
      });
    return entry.saveQueue;
  };

  return {
    state: {
      creds,
      keys: {
        get: async <T extends keyof SignalDataTypeMap>(
          type: T,
          ids: string[]
        ) => {
          const result: { [id: string]: SignalDataTypeMap[T] } = {};
          const bucket = keysMap[type] || {};
          for (const id of ids) {
            let value = bucket[id];
            if (type === "app-state-sync-key" && value) {
              value = proto.Message.AppStateSyncKeyData.fromObject(
                value as Record<string, unknown>
              );
            }
            if (value !== undefined && value !== null) {
              result[id] = value as SignalDataTypeMap[T];
            }
          }
          return result;
        },
        set: async (data: SignalDataSet) => {
          for (const category of Object.keys(data) as Array<keyof SignalDataSet>) {
            const categoryEntries = data[category];
            if (!categoryEntries) {
              continue;
            }
            if (!keysMap[category]) {
              keysMap[category] = {};
            }
            for (const [id, value] of Object.entries(categoryEntries)) {
              if (value) {
                keysMap[category][id] = value;
              } else {
                delete keysMap[category][id];
              }
            }
          }
          await persist();
        },
      },
    },
    saveCreds: async () => {
      await persist();
    },
  };
}

/**
 * Starts or restarts a Baileys WhatsApp Web socket session for a device.
 */
export async function startWaDevice(
  deviceId: string,
  accessToken?: string,
  forceRestart = false
): Promise<WaRuntimeSnapshot> {
  const entry = getOrCreateEntry(deviceId);
  if (accessToken) {
    entry.accessToken = accessToken;
  }

  if (!forceRestart && entry.sock && entry.status !== "disconnected") {
    return getWaDeviceRuntimeState(deviceId);
  }

  if (entry.sock) {
    try {
      entry.sock.end(undefined);
    } catch {
      // Ignore cleanup failures before creating a new socket.
    }
    entry.sock = null;
  }

  const db = getWaRuntimeDbClient(entry.accessToken);
  entry.status = "scanning";
  entry.qr = null;
  entry.lastError = null;
  entry.updatedAt = Date.now();
  await updateDeviceStatusInDb(db, deviceId, "scanning");

  const { state, saveCreds } = await useSupabaseWaAuthState(deviceId, entry);
  const { version } = await Promise.race([
    fetchLatestBaileysVersion(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("WA version lookup timeout")), 3000)
    ),
  ]).catch(() => ({
    version: [2, 3000, 1043857760] as [number, number, number],
  }));

  const logger = pino({ level: "silent" });
  const sock = makeWASocket({
    version,
    auth: state,
    logger: logger as never,
    browser: ["Chamdan CMS", "Chrome", "1.0.0"],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    connectTimeoutMs: 25_000,
  });

  entry.sock = sock;

  let resolveInitialSignal: (() => void) | null = null;
  const initialSignalPromise = new Promise<void>((resolve) => {
    resolveInitialSignal = resolve;
    setTimeout(resolve, 4000);
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const activeDb = getWaRuntimeDbClient(entry.accessToken);

    if (update.qr) {
      entry.status = "scanning";
      entry.qr = update.qr;
      entry.lastError = null;
      entry.updatedAt = Date.now();
      await updateDeviceStatusInDb(activeDb, deviceId, "scanning");
      resolveInitialSignal?.();
      resolveInitialSignal = null;
    }

    if (update.connection === "open") {
      const rawId = sock.user?.id || "";
      const phone = rawId ? rawId.split(":")[0].split("@")[0] : null;
      entry.status = "connected";
      entry.qr = null;
      entry.phoneNumber = phone;
      entry.lastError = null;
      entry.updatedAt = Date.now();
      await updateDeviceStatusInDb(activeDb, deviceId, "connected", phone);
      resolveInitialSignal?.();
      resolveInitialSignal = null;
    }

    if (update.connection === "close") {
      const statusCode = (
        update.lastDisconnect?.error as { output?: { statusCode?: number } } | undefined
      )?.output?.statusCode;

      if (
        statusCode === DisconnectReason.restartRequired &&
        entry.sock === sock &&
        !entry.restarting
      ) {
        entry.restarting = true;
        setTimeout(() => {
          entry.restarting = false;
          void startWaDevice(deviceId, entry.accessToken, true);
        }, 600);
        return;
      }

      if (statusCode === DisconnectReason.loggedOut) {
        entry.status = "disconnected";
        entry.qr = null;
        entry.phoneNumber = null;
        entry.sock = null;
        entry.lastError = "Sesi WhatsApp keluar (logged out). Silakan scan QR ulang.";
        entry.updatedAt = Date.now();
        await activeDb.from("wa_sessions").delete().eq("id", deviceId);
        await updateDeviceStatusInDb(activeDb, deviceId, "disconnected", null);
        resolveInitialSignal?.();
        resolveInitialSignal = null;
        return;
      }

      if (entry.sock === sock) {
        const reasonMsg =
          update.lastDisconnect?.error?.message ||
          `Koneksi terputus (kode ${statusCode ?? "unknown"}).`;
        entry.status = "disconnected";
        entry.qr = null;
        entry.sock = null;
        entry.lastError = reasonMsg;
        entry.updatedAt = Date.now();
        await updateDeviceStatusInDb(activeDb, deviceId, "disconnected");
      }
      resolveInitialSignal?.();
      resolveInitialSignal = null;
    }
  });

  await initialSignalPromise;
  return getWaDeviceRuntimeState(deviceId);
}

/**
 * Disconnects an active socket, and clears session credentials when logout is true.
 */
export async function stopWaDevice(
  deviceId: string,
  logout = false,
  accessToken?: string
): Promise<WaRuntimeSnapshot> {
  const entry = getOrCreateEntry(deviceId);
  if (accessToken) {
    entry.accessToken = accessToken;
  }

  const sock = entry.sock;
  entry.sock = null;
  entry.status = "disconnected";
  entry.qr = null;
  entry.updatedAt = Date.now();

  if (sock) {
    try {
      if (logout) {
        await sock.logout();
      } else {
        await sock.end(undefined);
      }
    } catch {
      // Socket may already be closed during logout or teardown.
    }
  }

  const db = getWaRuntimeDbClient(entry.accessToken);
  if (logout) {
    entry.phoneNumber = null;
    await db.from("wa_sessions").delete().eq("id", deviceId);
    await updateDeviceStatusInDb(db, deviceId, "disconnected", null);
  } else {
    await updateDeviceStatusInDb(db, deviceId, "disconnected");
  }

  return getWaDeviceRuntimeState(deviceId);
}

/**
 * Sends a single wa_outbox row through an active socket and updates status cleanly.
 */
export async function sendWaOutboxItem(
  outboxId: string,
  deviceId: string,
  recipient: string,
  message: string,
  accessToken?: string
): Promise<{ ok: boolean; error?: string }> {
  if (processingOutboxIds.has(outboxId)) {
    return { ok: true };
  }
  processingOutboxIds.add(outboxId);

  const db = getWaRuntimeDbClient(accessToken);

  try {
    const { data: row } = await db
      .from("wa_outbox")
      .select("id, status")
      .eq("id", outboxId)
      .maybeSingle();

    if (row && row.status === "sent") {
      return { ok: true };
    }

    const entry = runtimeMap.get(deviceId);
    if (!entry?.sock || entry.status !== "connected") {
      const offlineMsg =
        "Socket WhatsApp belum aktif atau terputus pada server saat pengiriman.";
      await db
        .from("wa_outbox")
        .update({ status: "failed", error_log: offlineMsg })
        .eq("id", outboxId);
      return { ok: false, error: offlineMsg };
    }

    const jid = normalizeWaPhoneNumber(recipient);
    await entry.sock.sendMessage(jid, { text: message });

    await db
      .from("wa_outbox")
      .update({ status: "sent", error_log: null })
      .eq("id", outboxId);

    return { ok: true };
  } catch (err: unknown) {
    const errMsg =
      err instanceof Error ? err.message : "Gagal mengirim pesan melalui Baileys.";
    await db
      .from("wa_outbox")
      .update({ status: "failed", error_log: errMsg })
      .eq("id", outboxId);
    return { ok: false, error: errMsg };
  } finally {
    processingOutboxIds.delete(outboxId);
  }
}
