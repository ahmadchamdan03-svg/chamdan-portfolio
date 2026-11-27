import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { title, content } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: "Judul siaran dan isi pesan wajib diisi." },
        { status: 400 }
      );
    }

    // Fetch all subscriber emails
    const { data: subscribers, error: fetchErr } = await supabase
      .from("subscribers")
      .select("email");

    if (fetchErr) {
      return NextResponse.json(
        { error: "Gagal mengambil daftar pelanggan." },
        { status: 500 }
      );
    }

    if (!subscribers || subscribers.length === 0) {
      return NextResponse.json(
        { error: "Belum ada email yang terdaftar dalam daftar pelanggan." },
        { status: 400 }
      );
    }

    const recipientEmails = subscribers.map((s) => s.email);

    // Optional: Send via Resend if RESEND_API_KEY is configured
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify(
            recipientEmails.map((email) => ({
              from: "Ahmad Chamdan Yuwafin <newsletter@chamdan.site>",
              to: [email],
              subject: title,
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #241A15; line-height: 1.6; background: #FBF5EA; border: 2px solid #241A15;">
                  <h2 style="color: #A63D22; font-family: Georgia, serif; font-size: 24px;">${title}</h2>
                  <div style="margin-top: 16px; font-size: 15px; color: #5C4A3E;">
                    ${content.replace(/\n/g, "<br/>")}
                  </div>
                  <hr style="margin-top: 32px; border: none; border-top: 1px solid #C8B9A3;" />
                  <p style="font-size: 12px; color: #8A7666;">
                    Anda menerima email ini karena berlangganan buletin di chamdan.site.
                  </p>
                </div>
              `,
            }))
          ),
        });
      } catch (err) {
        console.error("Batch email broadcast warning:", err);
      }
    }

    return NextResponse.json({
      success: true,
      recipientsCount: recipientEmails.length,
      message: `Siaran berhasil diproses untuk ${recipientEmails.length} pelanggan.`,
    });
  } catch (err: unknown) {
    console.error("Broadcast route error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal pada server." },
      { status: 500 }
    );
  }
}
