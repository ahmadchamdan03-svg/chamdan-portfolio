import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getAuthorizedWaClient, isMissingWaTableError } from "@/lib/supabaseAdmin";

/**
 * GET /api/wa/devices - Lists registered WhatsApp gateway devices.
 */
export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await auth.client
      .from("wa_devices")
      .select("id, user_id, device_name, phone_number, status, api_key, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) {
      if (isMissingWaTableError(error)) {
        return NextResponse.json({
          devices: [],
          migrationRequired: true,
        });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      devices: data ?? [],
      migrationRequired: false,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load devices";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/wa/devices - Creates a new WhatsApp gateway device with a fresh UUID API key.
 */
export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as { device_name?: string };
    const deviceName = (body.device_name || "").trim();

    if (!deviceName) {
      return NextResponse.json(
        { error: "Nama perangkat wajib diisi." },
        { status: 400 }
      );
    }

    const apiKey = `cw_${uuidv4().replace(/-/g, "")}`;

    const { data, error } = await auth.client
      .from("wa_devices")
      .insert({
        user_id: auth.user.id,
        device_name: deviceName,
        status: "disconnected",
        api_key: apiKey,
      })
      .select("id, user_id, device_name, phone_number, status, api_key, created_at, updated_at")
      .single();

    if (error) {
      if (isMissingWaTableError(error)) {
        return NextResponse.json(
          {
            error: "Tabel wa_devices belum dibuat di Supabase.",
            migrationRequired: true,
          },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ device: data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create device";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * DELETE /api/wa/devices - Disconnects active session and deletes device records.
 */
export async function DELETE(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let deviceId = searchParams.get("id")?.trim() || "";

    if (!deviceId) {
      try {
        const body = (await req.json()) as { id?: string };
        deviceId = (body.id || "").trim();
      } catch {
        // Ignore empty body when query string id is omitted.
      }
    }

    if (!deviceId) {
      return NextResponse.json(
        { error: "Parameter id perangkat wajib disertakan." },
        { status: 400 }
      );
    }

    const { stopWaDevice } = await import("@/lib/waNodeRuntime");
    await stopWaDevice(deviceId, true, auth.accessToken).catch(() => undefined);
    await auth.client.from("wa_locks").delete().eq("device_id", deviceId);
    await auth.client.from("wa_sessions").delete().eq("id", deviceId);

    const { error } = await auth.client
      .from("wa_devices")
      .delete()
      .eq("id", deviceId);

    if (error) {
      if (isMissingWaTableError(error)) {
        return NextResponse.json(
          { error: "Tabel wa_devices belum dibuat di Supabase.", migrationRequired: true },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true, id: deviceId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete device";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
