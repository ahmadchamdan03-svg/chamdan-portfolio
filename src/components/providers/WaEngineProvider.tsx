"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import QRCode from "qrcode";
import { supabase } from "@/lib/supabase";
import {
  deleteLocalWaSession,
  getLocalWaSession,
  saveLocalWaSession,
} from "@/lib/waIndexedDb";
import type { WaDevice, WaLock, WaOutbox } from "@/types/database";

export interface WaRuntimeSnapshot {
  deviceId: string;
  status: "connected" | "disconnected" | "scanning";
  qr: string | null;
  phoneNumber: string | null;
  lastError: string | null;
  updatedAt: number;
}

interface WaEngineContextValue {
  tabId: string;
  authChecked: boolean;
  authenticated: boolean;
  devices: WaDevice[];
  locks: Record<string, WaLock>;
  runtimeMap: Record<string, WaRuntimeSnapshot>;
  qrDataUrls: Record<string, string>;
  migrationRequired: boolean;
  loading: boolean;
  errorMessage: string | null;
  refreshDevices: () => Promise<void>;
  acquireLock: (deviceId: string) => Promise<boolean>;
  releaseLock: (deviceId: string) => Promise<void>;
  startSession: (deviceId: string) => Promise<{ ok: boolean; error?: string }>;
  stopSession: (deviceId: string) => Promise<{ ok: boolean; error?: string }>;
  logoutSession: (deviceId: string) => Promise<{ ok: boolean; error?: string }>;
  processOutboxItem: (
    deviceId: string,
    outboxId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  sendTestMessage: (
    deviceId: string,
    recipient: string,
    message: string
  ) => Promise<{ ok: boolean; error?: string }>;
  forgetLocalDeviceCache: (deviceId: string) => Promise<void>;
}

const WaEngineContext = createContext<WaEngineContextValue | null>(null);

function getOrCreateTabId(): string {
  if (typeof window === "undefined") {
    return "server-tab";
  }
  const key = "chamdan_wa_tab_id";
  const existing = window.sessionStorage.getItem(key);
  if (existing) {
    return existing;
  }
  const generated =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `tab_${crypto.randomUUID()}`
      : `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  window.sessionStorage.setItem(key, generated);
  return generated;
}

export function WaEngineProvider({ children }: { children: React.ReactNode }) {
  const [tabId, setTabId] = useState<string>("server-tab");
  const [authChecked, setAuthChecked] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [devices, setDevices] = useState<WaDevice[]>([]);
  const [locks, setLocks] = useState<Record<string, WaLock>>({});
  const [runtimeMap, setRuntimeMap] = useState<Record<string, WaRuntimeSnapshot>>(
    {}
  );
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const tokenRef = useRef<string | null>(null);
  const heldLockIdsRef = useRef<Set<string>>(new Set());
  const locksRef = useRef<Record<string, WaLock>>({});

  useEffect(() => {
    locksRef.current = locks;
  }, [locks]);

  const authFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      let token = tokenRef.current;
      if (!token) {
        const { data } = await supabase.auth.getSession();
        token = data.session?.access_token || null;
        if (token) {
          tokenRef.current = token;
          setAccessToken(token);
        }
      }
      if (!token) {
        throw new Error("Sesi login admin belum aktif. Silakan masuk via /login.");
      }

      const execute = (bearer: string) => {
        const headers = new Headers(init?.headers || {});
        headers.set("Authorization", `Bearer ${bearer}`);
        if (init?.body && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        return fetch(url, { ...init, headers });
      };

      const res = await execute(token);
      if (res.status === 401) {
        const { data: refreshed } = await supabase.auth.refreshSession();
        const nextToken = refreshed.session?.access_token || null;
        if (nextToken && nextToken !== token) {
          tokenRef.current = nextToken;
          setAccessToken(nextToken);
          return execute(nextToken);
        }
      }
      return res;
    },
    []
  );

  const syncQrDataUrl = useCallback(
    async (deviceId: string, qrText: string | null) => {
      if (!qrText) {
        setQrDataUrls((prev) => {
          if (!(deviceId in prev)) {
            return prev;
          }
          const copy = { ...prev };
          delete copy[deviceId];
          return copy;
        });
        return;
      }

      try {
        const dataUrl = await QRCode.toDataURL(qrText, {
          width: 280,
          margin: 2,
          color: {
            dark: "#241A15",
            light: "#FBF5EA",
          },
        });
        setQrDataUrls((prev) => ({ ...prev, [deviceId]: dataUrl }));
      } catch {
        // Ignore transient QR encoding errors.
      }
    },
    []
  );

  const syncSessionWithIndexedDb = useCallback(
    async (deviceId: string) => {
      if (!tokenRef.current) {
        return;
      }
      try {
        const res = await authFetch(
          `/api/wa/session?device_id=${encodeURIComponent(deviceId)}`
        );
        if (!res.ok) {
          return;
        }
        const json = (await res.json()) as {
          session?: {
            id: string;
            creds: Record<string, unknown>;
            keys: Record<string, unknown>;
            updated_at: string;
          } | null;
        };

        if (json.session && Object.keys(json.session.creds || {}).length > 0) {
          await saveLocalWaSession(json.session);
          return;
        }

        // Restore from local IndexedDB if cloud session row is still empty.
        const local = await getLocalWaSession(deviceId);
        if (local && Object.keys(local.creds || {}).length > 0) {
          await authFetch("/api/wa/session", {
            method: "POST",
            body: JSON.stringify({
              device_id: deviceId,
              creds: local.creds,
              keys: local.keys,
            }),
          });
        }
      } catch {
        // Silent best-effort cache sync.
      }
    },
    [authFetch]
  );

  const refreshDevices = useCallback(async () => {
    if (!tokenRef.current) {
      return;
    }
    setLoading(true);
    try {
      const res = await authFetch("/api/wa/devices");
      const json = (await res.json()) as {
        devices?: WaDevice[];
        migrationRequired?: boolean;
        error?: string;
      };

      if (json.migrationRequired) {
        setMigrationRequired(true);
        setDevices([]);
        setErrorMessage(null);
        return;
      }

      if (!res.ok) {
        setErrorMessage(json.error || "Gagal memuat daftar perangkat WA.");
        return;
      }

      setMigrationRequired(false);
      setErrorMessage(null);
      setDevices(json.devices || []);

      const { data: lockRows } = await supabase
        .from("wa_locks")
        .select("device_id, locked_by, expires_at");

      if (lockRows) {
        const mapped: Record<string, WaLock> = {};
        for (const row of lockRows as WaLock[]) {
          mapped[row.device_id] = row;
        }
        setLocks(mapped);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat data Koneksi WA."
      );
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  const acquireLock = useCallback(
    async (deviceId: string): Promise<boolean> => {
      if (!tokenRef.current) {
        return false;
      }
      try {
        const res = await authFetch("/api/wa/lock", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            locked_by: tabId,
            action: "acquire",
          }),
        });
        const json = (await res.json()) as {
          acquired?: boolean;
          lock?: WaLock | null;
        };

        if (json.lock) {
          setLocks((prev) => ({ ...prev, [deviceId]: json.lock as WaLock }));
        }
        if (res.ok && json.acquired) {
          heldLockIdsRef.current.add(deviceId);
          return true;
        }
        heldLockIdsRef.current.delete(deviceId);
        return false;
      } catch {
        return false;
      }
    },
    [authFetch, tabId]
  );

  const releaseLock = useCallback(
    async (deviceId: string) => {
      heldLockIdsRef.current.delete(deviceId);
      if (!tokenRef.current) {
        return;
      }
      try {
        await authFetch("/api/wa/lock", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            locked_by: tabId,
            action: "release",
          }),
        });
        setLocks((prev) => {
          if (!(deviceId in prev)) {
            return prev;
          }
          const copy = { ...prev };
          delete copy[deviceId];
          return copy;
        });
      } catch {
        // Ignore cleanup failures.
      }
    },
    [authFetch, tabId]
  );

  const applyRuntimeSnapshot = useCallback(
    async (snapshot?: WaRuntimeSnapshot, fromPoll = false) => {
      if (!snapshot) {
        return;
      }
      if (
        fromPoll &&
        snapshot.status === "disconnected" &&
        !snapshot.lastError &&
        !snapshot.qr
      ) {
        // Ignore empty disconnected polls from stateless serverless lambdas while QR scan is active.
        return;
      }
      setRuntimeMap((prev) => ({ ...prev, [snapshot.deviceId]: snapshot }));
      await syncQrDataUrl(snapshot.deviceId, snapshot.qr);
      if (snapshot.status === "connected") {
        void syncSessionWithIndexedDb(snapshot.deviceId);
      }
    },
    [syncQrDataUrl, syncSessionWithIndexedDb]
  );

  const startSession = useCallback(
    async (deviceId: string): Promise<{ ok: boolean; error?: string }> => {
      const gotLock = await acquireLock(deviceId);
      if (!gotLock) {
        return {
          ok: false,
          error:
            "Perangkat sedang dikendalikan oleh tab browser admin lain. Tutup atau tunggu lock selesai.",
        };
      }

      await syncSessionWithIndexedDb(deviceId);

      const res = await authFetch("/api/wa/engine", {
        method: "POST",
        body: JSON.stringify({
          device_id: deviceId,
          tab_id: tabId,
          action: "start",
        }),
      });
      const json = (await res.json()) as {
        runtime?: WaRuntimeSnapshot;
        error?: string;
      };
      await applyRuntimeSnapshot(json.runtime);

      if (!res.ok) {
        return { ok: false, error: json.error || "Gagal memulai sesi WA." };
      }
      return { ok: true };
    },
    [acquireLock, applyRuntimeSnapshot, authFetch, syncSessionWithIndexedDb, tabId]
  );

  const stopSession = useCallback(
    async (deviceId: string): Promise<{ ok: boolean; error?: string }> => {
      await acquireLock(deviceId);
      const res = await authFetch("/api/wa/engine", {
        method: "POST",
        body: JSON.stringify({
          device_id: deviceId,
          tab_id: tabId,
          action: "stop",
        }),
      });
      const json = (await res.json()) as {
        runtime?: WaRuntimeSnapshot;
        error?: string;
      };
      await applyRuntimeSnapshot(json.runtime);
      await releaseLock(deviceId);

      if (!res.ok) {
        return { ok: false, error: json.error || "Gagal memutus koneksi." };
      }
      return { ok: true };
    },
    [acquireLock, applyRuntimeSnapshot, authFetch, releaseLock, tabId]
  );

  const logoutSession = useCallback(
    async (deviceId: string): Promise<{ ok: boolean; error?: string }> => {
      await acquireLock(deviceId);
      const res = await authFetch("/api/wa/engine", {
        method: "POST",
        body: JSON.stringify({
          device_id: deviceId,
          tab_id: tabId,
          action: "logout",
        }),
      });
      const json = (await res.json()) as {
        runtime?: WaRuntimeSnapshot;
        error?: string;
      };
      await applyRuntimeSnapshot(json.runtime);
      await deleteLocalWaSession(deviceId);
      await releaseLock(deviceId);

      if (!res.ok) {
        return { ok: false, error: json.error || "Gagal logout sesi WA." };
      }
      return { ok: true };
    },
    [acquireLock, applyRuntimeSnapshot, authFetch, releaseLock, tabId]
  );

  const processOutboxItem = useCallback(
    async (
      deviceId: string,
      outboxId: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await authFetch("/api/wa/engine", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            tab_id: tabId,
            action: "process-outbox",
            outbox_id: outboxId,
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          error?: string;
          runtime?: WaRuntimeSnapshot;
        };
        await applyRuntimeSnapshot(json.runtime);
        if (!res.ok || json.ok === false) {
          return { ok: false, error: json.error || "Pengiriman outbox gagal." };
        }
        return { ok: true };
      } catch (err: unknown) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Gagal memproses antrean.",
        };
      }
    },
    [applyRuntimeSnapshot, authFetch, tabId]
  );

  const sendTestMessage = useCallback(
    async (
      deviceId: string,
      recipient: string,
      message: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await authFetch("/api/wa/engine", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            tab_id: tabId,
            action: "send-test",
            recipient,
            message,
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          error?: string;
          runtime?: WaRuntimeSnapshot;
        };
        await applyRuntimeSnapshot(json.runtime);
        if (!res.ok || json.ok === false) {
          return { ok: false, error: json.error || "Pesan uji gagal dikirim." };
        }
        return { ok: true };
      } catch (err: unknown) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Gagal mengirim pesan uji.",
        };
      }
    },
    [applyRuntimeSnapshot, authFetch, tabId]
  );

  const forgetLocalDeviceCache = useCallback(async (deviceId: string) => {
    heldLockIdsRef.current.delete(deviceId);
    await deleteLocalWaSession(deviceId);
  }, []);

  // Track Supabase Admin auth state without activating listeners for public visitors.
  useEffect(() => {
    setTabId(getOrCreateTabId());
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) {
        return;
      }
      const token = data.session?.access_token || null;
      tokenRef.current = token;
      setAccessToken(token);
      setAuthChecked(true);
      if (token) {
        void refreshDevices();
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const token = session?.access_token || null;
        tokenRef.current = token;
        setAccessToken(token);
        setAuthChecked(true);
        if (token) {
          void refreshDevices();
        } else {
          setDevices([]);
          setLocks({});
          heldLockIdsRef.current.clear();
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshDevices]);

  // 15-second lock heartbeat and graceful lock release on tab close.
  useEffect(() => {
    if (!accessToken || migrationRequired) {
      return;
    }

    const heartbeatTimer = window.setInterval(() => {
      const heldIds = Array.from(heldLockIdsRef.current);
      for (const deviceId of heldIds) {
        void authFetch("/api/wa/lock", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            locked_by: tabId,
            action: "heartbeat",
          }),
        })
          .then(async (res) => {
            if (!res.ok) {
              heldLockIdsRef.current.delete(deviceId);
              return;
            }
            const json = (await res.json()) as { lock?: WaLock };
            if (json.lock) {
              setLocks((prev) => ({ ...prev, [deviceId]: json.lock as WaLock }));
            }
          })
          .catch(() => undefined);
      }
    }, 15_000);

    const handleBeforeUnload = () => {
      const token = tokenRef.current;
      if (!token) {
        return;
      }
      const heldIds = Array.from(heldLockIdsRef.current);
      for (const deviceId of heldIds) {
        void fetch("/api/wa/lock", {
          method: "POST",
          keepalive: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            device_id: deviceId,
            locked_by: tabId,
            action: "release",
          }),
        });
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.clearInterval(heartbeatTimer);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [accessToken, authFetch, migrationRequired, tabId]);

  // Poll QR / connection snapshots for devices actively scanning or locked by this tab.
  useEffect(() => {
    if (!accessToken || migrationRequired) {
      return;
    }

    const pollTimer = window.setInterval(() => {
      const targetIds = new Set<string>(heldLockIdsRef.current);
      for (const d of devices) {
        if (d.status === "scanning" || runtimeMap[d.id]?.status === "scanning") {
          targetIds.add(d.id);
        }
      }

      for (const deviceId of targetIds) {
        void authFetch("/api/wa/engine", {
          method: "POST",
          body: JSON.stringify({
            device_id: deviceId,
            action: "status",
          }),
        })
          .then(async (res) => {
            if (!res.ok) {
              return;
            }
            const json = (await res.json()) as { runtime?: WaRuntimeSnapshot };
            if (json.runtime) {
              await applyRuntimeSnapshot(json.runtime, true);
            }
          })
          .catch(() => undefined);
      }
    }, 2500);

    return () => {
      window.clearInterval(pollTimer);
    };
  }, [accessToken, applyRuntimeSnapshot, authFetch, devices, migrationRequired, runtimeMap]);

  // Global Realtime listener for wa_devices, wa_locks, and pending wa_outbox dispatches.
  useEffect(() => {
    if (!accessToken || migrationRequired) {
      return;
    }

    const channel = supabase
      .channel("chamdan-wa-global-engine")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wa_devices" },
        (payload) => {
          if (payload.eventType === "DELETE" && payload.old) {
            const oldRow = payload.old as { id?: string };
            if (oldRow.id) {
              setDevices((prev) => prev.filter((d) => d.id !== oldRow.id));
            }
            return;
          }
          if (payload.new) {
            const updated = payload.new as WaDevice;
            setDevices((prev) => {
              const exists = prev.some((d) => d.id === updated.id);
              if (!exists) {
                return [updated, ...prev];
              }
              return prev.map((d) => (d.id === updated.id ? updated : d));
            });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wa_locks" },
        (payload) => {
          if (payload.eventType === "DELETE" && payload.old) {
            const oldLock = payload.old as { device_id?: string };
            if (oldLock.device_id) {
              const deletedId = oldLock.device_id;
              setLocks((prev) => {
                const copy = { ...prev };
                delete copy[deletedId];
                return copy;
              });
            }
            return;
          }
          if (payload.new) {
            const nextLock = payload.new as WaLock;
            setLocks((prev) => ({ ...prev, [nextLock.device_id]: nextLock }));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wa_outbox" },
        async (payload) => {
          const item = payload.new as WaOutbox | undefined;
          if (!item || item.status !== "pending") {
            return;
          }

          const currentLock = locksRef.current[item.device_id];
          const isLockedByOther =
            currentLock &&
            currentLock.locked_by !== tabId &&
            new Date(currentLock.expires_at).getTime() > Date.now();

          if (isLockedByOther) {
            return;
          }

          if (!heldLockIdsRef.current.has(item.device_id)) {
            const acquired = await acquireLock(item.device_id);
            if (!acquired) {
              return;
            }
          }

          void processOutboxItem(item.device_id, item.id);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [accessToken, acquireLock, migrationRequired, processOutboxItem, tabId]);

  return (
    <WaEngineContext.Provider
      value={{
        tabId,
        authChecked,
        authenticated: Boolean(accessToken),
        devices,
        locks,
        runtimeMap,
        qrDataUrls,
        migrationRequired,
        loading,
        errorMessage,
        refreshDevices,
        acquireLock,
        releaseLock,
        startSession,
        stopSession,
        logoutSession,
        processOutboxItem,
        sendTestMessage,
        forgetLocalDeviceCache,
      }}
    >
      {children}
    </WaEngineContext.Provider>
  );
}

export function useWaEngine() {
  const ctx = useContext(WaEngineContext);
  if (!ctx) {
    throw new Error("useWaEngine must be used within WaEngineProvider.");
  }
  return ctx;
}
