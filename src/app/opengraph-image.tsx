import { ImageResponse } from "next/og";
import fs from "fs";
import path from "path";

export const alt =
  "Ahmad Chamdan Yuwafin - Seorang Santri, Khadimul Ilmi & AI-Driven Full-Stack Web Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  const logoPath = path.join(process.cwd(), "public", "images", "logo.png");
  const logoBuffer = fs.readFileSync(logoPath);
  const logoBase64 = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4EBDC",
          padding: "42px 58px",
          color: "#241A15",
          fontFamily: "serif",
          border: "8px solid #241A15",
        }}
      >
        {/* Top Folio Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #241A15",
            paddingBottom: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "8px 20px",
              backgroundColor: "#F2D68F",
              border: "2px solid #241A15",
              color: "#241A15",
            }}
          >
            <span style={{ fontSize: "18px", fontWeight: 700 }}>
              KHADIMUL ILMI
            </span>
            <span style={{ fontSize: "16px", color: "#574337" }}>
              • Ma&apos;had Aly Lirboyo
            </span>
          </div>

          <div
            style={{
              padding: "8px 20px",
              backgroundColor: "#A63D22",
              border: "2px solid #241A15",
              color: "#FFFDF8",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "2px",
              fontFamily: "monospace",
            }}
          >
            WWW.CHAMDAN.SITE
          </div>
        </div>

        {/* Center Editorial Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "44px",
            backgroundColor: "#FBF5EA",
            border: "3px solid #241A15",
            padding: "36px 42px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              flex: 1,
            }}
          >
            <div
              style={{
                fontSize: "54px",
                fontWeight: 900,
                color: "#241A15",
                letterSpacing: "-1px",
                lineHeight: 1.08,
              }}
            >
              Ahmad Chamdan Yuwafin
            </div>
            <div
              style={{
                fontSize: "24px",
                color: "#A63D22",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontFamily: "sans-serif",
              }}
            >
              <span>Seorang Santri</span>
              <span style={{ color: "#1E5266" }}>•</span>
              <span style={{ color: "#1E5266" }}>AI-Driven Full-Stack Web Developer</span>
            </div>
            <div
              style={{
                fontSize: "19px",
                color: "#574337",
                lineHeight: 1.45,
                maxWidth: "740px",
                fontFamily: "sans-serif",
              }}
            >
              Merajut ketelitian khazanah turats Islam dengan rekayasa web modern, Next.js 16, Supabase, dan otomasi cerdas.
            </div>
          </div>

          {/* Archival Circular Emblem */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "176px",
              height: "176px",
              borderRadius: "999px",
              backgroundColor: "#F4EBDC",
              border: "4px solid #241A15",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoBase64}
              alt="Logo Emblem Chamdan"
              width="176"
              height="176"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        </div>

        {/* Bottom Ticket Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            backgroundColor: "#E4D5BC",
            border: "2px dashed #241A15",
            padding: "14px 22px",
            fontSize: "16px",
            color: "#241A15",
            fontFamily: "monospace",
            fontWeight: 700,
          }}
        >
          <span>KEDIRI, JAWA TIMUR</span>
          <span>ARSIP PORTOFOLIO &amp; SISTEM</span>
          <span>ahmadchamdan03@gmail.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
