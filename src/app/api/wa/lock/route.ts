import { NextResponse } from "next/server";
import { getAuthorizedWaClient, isMissingWaTableError } from "@/lib/supabaseAdmin";

const LOCK_TTL_MS = 30_000;

type LockAction = "acquire" | "heartbeat" | "release";

/**
 * Manages distributed multi-tab device locks using wa_locks with a 30-second TTL.
 */
export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      device_id?: string;
      locked_by?: string;
      action?: LockAction;
    };

    const deviceId = (body.device_id || "").trim();
    const lockedBy = (body.locked_by || "").trim();
    const action: LockAction = body.action || "acquire";

    if (!deviceId || !lockedBy) {
      return NextResponse.json(
        { error: "Field device_id dan locked_by wajib diisi." },
        { status: 400 }
      );
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresIso = new Date(nowMs + LOCK_TTL_MS).toISOString();

    const { data: existing, error: fetchError } = await auth.client
      .from("wa_locks")
      .select("device_id, locked_by, expires_at")
      .eq("device_id", deviceId)
      .maybeSingle();

    if (fetchError) {
      if (isMissingWaTableError(fetchError)) {
        return NextResponse.json(
          { acquired: false, migrationRequired: true },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    if (action === "release") {
      if (existing && existing.locked_by === lockedBy) {
        await auth.client
          .from("wa_locks")
          .delete()
          .eq("device_id", deviceId)
          .eq("locked_by", lockedBy);
      }
      return NextResponse.json({ released: true, device_id: deviceId });
    }

    const isExpired =
      !existing || new Date(existing.expires_at).getTime() <= nowMs;
    const isOwner = existing?.locked_by === lockedBy;

    if (existing && !isExpired && !isOwner) {
      return NextResponse.json(
        {
          acquired: false,
          lock: existing,
          message: `Device sedang dikunci oleh tab lain hingga ${existing.expires_at}.`,
        },
        { status: 409 }
      );
    }

    const payload = {
      device_id: deviceId,
      locked_by: lockedBy,
      expires_at: expiresIso,
    };

    if (!existing) {
      const { data: inserted, error: insertError } = await auth.client
        .from("wa_locks")
        .insert(payload)
        .select("device_id, locked_by, expires_at")
        .single();

      if (insertError) {
        const { data: competitor } = await auth.client
          .from("wa_locks")
          .select("device_id, locked_by, expires_at")
          .eq("device_id", deviceId)
          .maybeSingle();

        if (competitor && competitor.locked_by !== lockedBy) {
          return NextResponse.json(
            { acquired: false, lock: competitor },
            { status: 409 }
          );
        }
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }

      return NextResponse.json({ acquired: true, lock: inserted, action });
    }

    // Atomic conditional update: only take over if we own the lock or it has already expired.
    let updateQuery = auth.client
      .from("wa_locks")
      .update({ locked_by: lockedBy, expires_at: expiresIso })
      .eq("device_id", deviceId);

    updateQuery = isOwner
      ? updateQuery.eq("locked_by", lockedBy)
      : updateQuery.lte("expires_at", nowIso);

    const { data: updated, error: updateError } = await updateQuery
      .select("device_id, locked_by, expires_at")
      .maybeSingle();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (!updated) {
      const { data: competitor } = await auth.client
        .from("wa_locks")
        .select("device_id, locked_by, expires_at")
        .eq("device_id", deviceId)
        .maybeSingle();
      return NextResponse.json(
        { acquired: false, lock: competitor ?? null },
        { status: 409 }
      );
    }

    return NextResponse.json({ acquired: true, lock: updated, action });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process WA lock";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
