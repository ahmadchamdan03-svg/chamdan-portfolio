import { NextResponse } from "next/server";
import {
  extractBearerToken,
  getSupabaseAdmin,
  isMissingWaTableError,
  MissingServiceRoleKeyError,
} from "@/lib/supabaseAdmin";
import { getWaDeviceRuntimeState, sendWaOutboxItem } from "@/lib/waNodeRuntime";

const TOKEN_SIGNATURE = "Sent by Usth. Halwaa via chamdan.site";

function appendTokenSignature(text: string): string {
  const trimmed = text.trim();
  if (trimmed.endsWith(TOKEN_SIGNATURE)) {
    return trimmed;
  }
  return `${trimmed}\n\n${TOKEN_SIGNATURE}`;
}

/**
 * Public API Gateway endpoint for external applications.
 * Validates Authorization: Bearer <api_key> and enqueues messages in wa_outbox.
 */
export async function POST(req: Request) {
  try {
    const apiKey = extractBearerToken(req);
    if (!apiKey) {
      return NextResponse.json(
        { error: "Header Authorization: Bearer <api_key> wajib diisi." },
        { status: 401 }
      );
    }

    let body: {
      recipient?: string;
      to?: string;
      phone?: string;
      number?: string;
      message?: string;
      text?: string;
    };

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Payload JSON tidak valid." },
        { status: 400 }
      );
    }

    const recipient = (
      body.recipient ||
      body.to ||
      body.phone ||
      body.number ||
      ""
    ).trim();
    const rawMessage = (body.message || body.text || "").trim();

    if (!recipient || !rawMessage) {
      return NextResponse.json(
        { error: "Field recipient dan message wajib diisi." },
        { status: 400 }
      );
    }

    const message = appendTokenSignature(rawMessage);

    const admin = getSupabaseAdmin();

    const { data: device, error: deviceError } = await admin
      .from("wa_devices")
      .select("id, device_name, status")
      .eq("api_key", apiKey)
      .maybeSingle();

    if (deviceError) {
      if (isMissingWaTableError(deviceError)) {
        return NextResponse.json(
          { error: "Skema tabel wa_devices belum dibuat di Supabase." },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: deviceError.message }, { status: 500 });
    }

    if (!device) {
      return NextResponse.json(
        { error: "API Key perangkat WhatsApp tidak valid." },
        { status: 401 }
      );
    }

    const { data: outbox, error: insertError } = await admin
      .from("wa_outbox")
      .insert({
        device_id: device.id,
        recipient,
        message,
        status: "pending",
      })
      .select("id, device_id, recipient, message, status, created_at")
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Dispatch immediately when an active socket is warm in the same Node process.
    if (getWaDeviceRuntimeState(device.id).status === "connected") {
      void sendWaOutboxItem(outbox.id, device.id, recipient, message);
    }

    return NextResponse.json(
      {
        success: true,
        outbox,
        device_name: device.device_name,
        message: "Pesan berhasil dimasukkan ke antrean wa_outbox.",
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    if (err instanceof MissingServiceRoleKeyError) {
      return NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi pada server lokal. Endpoint ini memerlukan service_role key di .env.local atau dijalankan di Vercel Production.",
        },
        { status: 503 }
      );
    }

    const message = err instanceof Error ? err.message : "Failed to enqueue message";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
