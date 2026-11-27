import { NextResponse } from "next/server";
import { getAuthorizedWaClient, isMissingWaTableError } from "@/lib/supabaseAdmin";

function sanitizeSessionPayload(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

/**
 * Retrieves saved Baileys credentials and Signal keys for a device.
 */
export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const deviceId = searchParams.get("device_id")?.trim();
    if (!deviceId) {
      return NextResponse.json(
        { error: "Parameter device_id wajib disertakan." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.client
      .from("wa_sessions")
      .select("id, creds, keys, updated_at")
      .eq("id", deviceId)
      .maybeSingle();

    if (error) {
      if (isMissingWaTableError(error)) {
        return NextResponse.json(
          { session: null, migrationRequired: true },
          { status: 200 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ session: data ?? null });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch WA session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Persists or updates Baileys creds and Signal keys in Supabase.
 */
export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedWaClient(req);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      device_id?: string;
      id?: string;
      creds?: unknown;
      keys?: unknown;
    };

    const deviceId = (body.device_id || body.id || "").trim();
    if (!deviceId) {
      return NextResponse.json(
        { error: "Field device_id wajib diisi." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.client
      .from("wa_sessions")
      .upsert(
        {
          id: deviceId,
          creds: sanitizeSessionPayload(body.creds),
          keys: sanitizeSessionPayload(body.keys),
        },
        { onConflict: "id" }
      )
      .select("id, creds, keys, updated_at")
      .single();

    if (error) {
      if (isMissingWaTableError(error)) {
        return NextResponse.json(
          { error: "Tabel wa_sessions belum dibuat.", migrationRequired: true },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ session: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save WA session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
