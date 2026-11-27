import { NextResponse } from "next/server";
import { getAuthorizedWaClient, isMissingWaTableError } from "@/lib/supabaseAdmin";
import {
  getWaDeviceRuntimeState,
  sendWaOutboxItem,
  startWaDevice,
  stopWaDevice,
} from "@/lib/waNodeRuntime";

type EngineAction =
  | "status"
  | "start"
  | "stop"
  | "logout"
  | "process-outbox"
  | "send-test";

/**
 * Coordinates Baileys socket actions from the active lock-holding admin browser tab.
 */
export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      device_id?: string;
      tab_id?: string;
      action?: EngineAction;
      outbox_id?: string;
      recipient?: string;
      message?: string;
    };

    const deviceId = (body.device_id || "").trim();
    const tabId = (body.tab_id || "").trim();
    const action: EngineAction = body.action || "status";

    if (!deviceId) {
      return NextResponse.json(
        { error: "Field device_id wajib diisi." },
        { status: 400 }
      );
    }

    if (action === "status") {
      return NextResponse.json({
        device_id: deviceId,
        runtime: getWaDeviceRuntimeState(deviceId),
      });
    }

    // Verify lock ownership on mutating operations when a tab_id is passed.
    if (tabId) {
      const { data: lockRow, error: lockErr } = await auth.client
        .from("wa_locks")
        .select("locked_by, expires_at")
        .eq("device_id", deviceId)
        .maybeSingle();

      if (lockErr && !isMissingWaTableError(lockErr)) {
        return NextResponse.json({ error: lockErr.message }, { status: 500 });
      }

      if (
        lockRow &&
        lockRow.locked_by !== tabId &&
        new Date(lockRow.expires_at).getTime() > Date.now()
      ) {
        return NextResponse.json(
          {
            error: "Operasi ditolak karena device dikunci oleh tab admin lain.",
            runtime: getWaDeviceRuntimeState(deviceId),
          },
          { status: 409 }
        );
      }
    }

    if (action === "start") {
      const runtime = await startWaDevice(deviceId, auth.accessToken);
      return NextResponse.json({ runtime });
    }

    if (action === "stop") {
      const runtime = await stopWaDevice(deviceId, false, auth.accessToken);
      return NextResponse.json({ runtime });
    }

    if (action === "logout") {
      const runtime = await stopWaDevice(deviceId, true, auth.accessToken);
      return NextResponse.json({ runtime });
    }

    if (action === "process-outbox") {
      const outboxId = (body.outbox_id || "").trim();
      if (!outboxId) {
        return NextResponse.json(
          { error: "Field outbox_id wajib diisi." },
          { status: 400 }
        );
      }

      const { data: row, error: fetchErr } = await auth.client
        .from("wa_outbox")
        .select("id, device_id, recipient, message, status")
        .eq("id", outboxId)
        .eq("device_id", deviceId)
        .maybeSingle();

      if (fetchErr) {
        return NextResponse.json({ error: fetchErr.message }, { status: 500 });
      }
      if (!row) {
        return NextResponse.json(
          { error: "Item outbox tidak ditemukan." },
          { status: 404 }
        );
      }
      if (row.status !== "pending") {
        return NextResponse.json({
          skipped: true,
          status: row.status,
          runtime: getWaDeviceRuntimeState(deviceId),
        });
      }

      const result = await sendWaOutboxItem(
        row.id,
        row.device_id,
        row.recipient,
        row.message,
        auth.accessToken
      );

      return NextResponse.json({
        ...result,
        runtime: getWaDeviceRuntimeState(deviceId),
      });
    }

    if (action === "send-test") {
      const recipient = (body.recipient || "").trim();
      const message = (body.message || "").trim();
      if (!recipient || !message) {
        return NextResponse.json(
          { error: "Nomor tujuan dan isi pesan uji wajib diisi." },
          { status: 400 }
        );
      }

      const { data: outbox, error: insertErr } = await auth.client
        .from("wa_outbox")
        .insert({
          device_id: deviceId,
          recipient,
          message,
          status: "pending",
        })
        .select("id, device_id, recipient, message, status")
        .single();

      if (insertErr) {
        return NextResponse.json({ error: insertErr.message }, { status: 500 });
      }

      const result = await sendWaOutboxItem(
        outbox.id,
        outbox.device_id,
        outbox.recipient,
        outbox.message,
        auth.accessToken
      );

      return NextResponse.json({
        ...result,
        outbox,
        runtime: getWaDeviceRuntimeState(deviceId),
      });
    }

    return NextResponse.json(
      { error: `Action tidak dikenali: ${action}` },
      { status: 400 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "WA engine failure";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
