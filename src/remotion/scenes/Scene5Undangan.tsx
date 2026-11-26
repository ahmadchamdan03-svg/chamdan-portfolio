import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import { PhoneMockup, SceneBadge, SceneWrapper } from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

export const Scene5Undangan: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const cardSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 17, stiffness: 110 },
  });

  const infoStripSpring = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  // Deterministic ticking countdown every 30 frames (1 second)
  const secondsElapsed = Math.floor(frame / 30);
  const currentSeconds = Math.max(10, 46 - secondsElapsed);
  const frameInSec = frame % 30;
  const tickScale = interpolate(frameInSec, [0, 5, 14], [1.14, 1.0, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isConfirmed = frame >= 140;
  const confirmSpring = spring({
    frame: Math.max(0, frame - 140),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const countdownUnits = [
    { label: "HARI", value: "52", isSec: false },
    { label: "JAM", value: "17", isSec: false },
    { label: "MENIT", value: "03", isSec: false },
    {
      label: "DETIK",
      value: String(currentSeconds).padStart(2, "0"),
      isSec: true,
    },
  ];

  return (
    <SceneWrapper durationInFrames={durationInFrames} transitionType="slide-up">
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: isVertical ? "flex-start" : "space-between",
          gap: isVertical ? 36 : 64,
          padding: isVertical
            ? "135px 76px 130px 114px"
            : "80px 120px 120px 120px",
        }}
      >
        {/* Header / Copy Block */}
        <div
          style={{
            flex: isVertical ? "none" : "0 0 44%",
            width: isVertical ? "100%" : undefined,
            textAlign: isVertical ? "center" : "left",
            display: "flex",
            flexDirection: "column",
            alignItems: isVertical ? "center" : "flex-start",
          }}
        >
          <SceneBadge label="PROYEK 04 • E-INVITATION & RSVP" gold />

          <h2
            style={{
              margin: 0,
              marginTop: 22,
              fontFamily: FONTS.serif,
              fontSize: isVertical ? 64 : 68,
              fontWeight: 400,
              lineHeight: 1.06,
              color: COLORS.textPrimary,
            }}
          >
            {isVertical ? "Undangan Digital " : "Portal Undangan Digital "}
            <span style={{ color: COLORS.gold, fontStyle: "italic" }}>
              Interaktif
            </span>
          </h2>

          <p
            style={{
              margin: 0,
              marginTop: 16,
              fontFamily: FONTS.sans,
              fontSize: isVertical ? 26 : 24,
              fontWeight: 500,
              lineHeight: 1.4,
              color: COLORS.textSecondary,
              maxWidth: isVertical ? 760 : 560,
            }}
          >
            {isVertical
              ? "Mobile-First E-Invitation & RSVP"
              : "Mobile-First E-Invitation & Dynamic RSVP"}
          </p>

          {!isVertical && (
            <div
              style={{
                marginTop: 28,
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {[
                "100% Mobile Friendly",
                "RSVP Putra & Putri",
                "Usth. Tanya AI Concierge",
              ].map((badge) => (
                <span
                  key={badge}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 12,
                    backgroundColor: COLORS.surface,
                    border: `1px solid ${COLORS.borderEmerald}`,
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    color: COLORS.emeraldBright,
                  }}
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Phone Mockup with Glassmorphism Invitation Card */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: cardSpring,
            transform: `translateY(${interpolate(cardSpring, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneMockup
            width={isVertical ? 760 : 500}
            height={isVertical ? 960 : 710}
            urlLabel="haflahp3tq.site/portal"
          >
            <div
              style={{
                flex: 1,
                position: "relative",
                background:
                  "radial-gradient(circle at 50% 25%, rgba(6, 78, 59, 0.72) 0%, #051311 65%, #040a0c 100%)",
                padding: isVertical ? "28px 28px" : "18px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: isVertical ? 16 : 10,
              }}
            >
              {/* Ornate Geometric Gold Border Accent */}
              <svg
                viewBox="0 0 400 600"
                style={{
                  position: "absolute",
                  inset: 14,
                  width: "calc(100% - 28px)",
                  height: "calc(100% - 28px)",
                  pointerEvents: "none",
                  opacity: 0.28,
                }}
                preserveAspectRatio="none"
              >
                <rect
                  x="4"
                  y="4"
                  width="392"
                  height="592"
                  rx="24"
                  fill="none"
                  stroke={COLORS.gold}
                  strokeWidth="1.5"
                />
              </svg>

              {/* Single Signature Glassmorphism Invitation Card */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  borderRadius: 24,
                  background: "rgba(16, 34, 28, 0.62)",
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  border: `1.5px solid ${COLORS.borderGold}`,
                  padding: isVertical ? "28px 24px" : "18px 18px",
                  textAlign: "center",
                  boxShadow: "0 20px 44px rgba(0, 0, 0, 0.45)",
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: isVertical ? 13 : 11,
                    letterSpacing: "0.14em",
                    color: COLORS.emeraldBright,
                    fontWeight: 700,
                  }}
                >
                  UNDANGAN RESMI WALI SANTRI
                </div>

                <h3
                  style={{
                    margin: 0,
                    marginTop: 10,
                    fontFamily: FONTS.serif,
                    fontSize: isVertical ? 36 : 26,
                    fontWeight: 400,
                    color: COLORS.gold,
                    lineHeight: 1.15,
                  }}
                >
                  Haul &amp; Haflah{" "}
                  <span style={{ whiteSpace: "nowrap" }}>
                    Akhirussanah 1448&nbsp;H
                  </span>
                </h3>

                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: isVertical ? 17 : 13,
                    color: COLORS.textSecondary,
                    marginTop: 8,
                  }}
                >
                  Aula Al-Muktamar, Pondok Pesantren Lirboyo Kediri
                </div>

                {/* Personalized Cover Pill */}
                <div
                  style={{
                    marginTop: isVertical ? 18 : 10,
                    display: "inline-block",
                    padding: isVertical ? "10px 22px" : "7px 16px",
                    borderRadius: 14,
                    backgroundColor: "rgba(5, 11, 14, 0.65)",
                    border: `1px solid ${COLORS.borderEmerald}`,
                    fontFamily: FONTS.sans,
                    fontSize: isVertical ? 17 : 13,
                    color: COLORS.textPrimary,
                  }}
                >
                  Kepada Yth.{" "}
                  <strong style={{ color: COLORS.gold }}>Wali Santri</strong>{" "}
                  &bull; Bil Ghoib
                </div>

                {/* Ticking Countdown Grid */}
                <div
                  style={{
                    marginTop: isVertical ? 22 : 14,
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: isVertical ? 12 : 8,
                  }}
                >
                  {countdownUnits.map((unit) => (
                    <div
                      key={unit.label}
                      style={{
                        padding: isVertical ? "14px 8px" : "9px 4px",
                        borderRadius: 16,
                        backgroundColor: unit.isSec
                          ? "rgba(251, 191, 36, 0.14)"
                          : "rgba(5, 11, 14, 0.72)",
                        border: `1px solid ${
                          unit.isSec ? COLORS.borderGold : COLORS.borderEmerald
                        }`,
                        transform: unit.isSec
                          ? `scale(${tickScale})`
                          : undefined,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: isVertical ? 38 : 24,
                          fontWeight: 800,
                          color: unit.isSec
                            ? COLORS.gold
                            : COLORS.textPrimary,
                          lineHeight: 1.05,
                        }}
                      >
                        {unit.value}
                      </div>
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: isVertical ? 11 : 10,
                          fontWeight: 600,
                          color: unit.isSec
                            ? COLORS.gold
                            : COLORS.emeraldBright,
                          marginTop: 4,
                        }}
                      >
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle Event Logistics & Concierge Strip (matches portal navigation/venue) */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  borderRadius: 20,
                  backgroundColor: "rgba(11, 22, 24, 0.9)",
                  border: `1px solid ${COLORS.borderSubtle}`,
                  padding: isVertical ? "18px 22px" : "10px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: isVertical ? 12 : 8,
                  opacity: infoStripSpring,
                  transform: `translateY(${interpolate(infoStripSpring, [0, 1], [16, 0])}px)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: isVertical ? 13 : 11,
                      color: COLORS.gold,
                      fontWeight: 700,
                    }}
                  >
                    WAKTU &amp; NAVIGASI ACARA
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: isVertical ? 14 : 11,
                      color: COLORS.textSecondary,
                    }}
                  >
                    Sabtu, 24 Rajab 1448 H / 02 Jan 2027
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      padding: isVertical ? "11px 14px" : "8px 10px",
                      borderRadius: 12,
                      backgroundColor: "rgba(6, 78, 59, 0.28)",
                      border: `1px solid ${COLORS.borderEmerald}`,
                      fontFamily: FONTS.sans,
                      fontSize: isVertical ? 15 : 12,
                      fontWeight: 600,
                      color: COLORS.emeraldBright,
                      textAlign: "center",
                    }}
                  >
                    Denah Lokasi &amp; Parkir
                  </div>
                  <div
                    style={{
                      padding: isVertical ? "11px 14px" : "8px 10px",
                      borderRadius: 12,
                      backgroundColor: "rgba(217, 119, 6, 0.14)",
                      border: `1px solid ${COLORS.borderGold}`,
                      fontFamily: FONTS.sans,
                      fontSize: isVertical ? 15 : 12,
                      fontWeight: 600,
                      color: COLORS.gold,
                      textAlign: "center",
                    }}
                  >
                    Usth. Tanya AI Concierge
                  </div>
                </div>
              </div>

              {/* Dynamic 2-Zona RSVP Card */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  borderRadius: 22,
                  backgroundColor: "rgba(5, 11, 14, 0.88)",
                  border: `1px solid ${COLORS.borderEmerald}`,
                  padding: isVertical ? "22px 24px" : "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: isVertical ? 14 : 9,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontFamily: FONTS.mono,
                    fontSize: isVertical ? 14 : 11,
                    color: COLORS.textMuted,
                  }}
                >
                  <span>KONFIRMASI KEHADIRAN (RSVP)</span>
                  <span style={{ color: COLORS.emeraldBright }}>2 ZONA AKTIF</span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {[
                    { zone: "Zona Putra", count: "1 Tamu" },
                    { zone: "Zona Putri", count: "1 Tamu" },
                  ].map((z) => (
                    <div
                      key={z.zone}
                      style={{
                        padding: isVertical ? "14px 16px" : "9px 12px",
                        borderRadius: 14,
                        backgroundColor: "rgba(6, 78, 59, 0.25)",
                        border: `1px solid ${COLORS.borderSubtle}`,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONTS.sans,
                          fontSize: isVertical ? 16 : 13,
                          color: COLORS.textSecondary,
                          fontWeight: 600,
                        }}
                      >
                        {z.zone}
                      </span>
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: isVertical ? 16 : 13,
                          color: COLORS.gold,
                          fontWeight: 700,
                        }}
                      >
                        {z.count}
                      </span>
                    </div>
                  ))}
                </div>

                {/* RSVP Submit / Confirmed Button */}
                <div
                  style={{
                    padding: isVertical ? "16px 20px" : "11px 16px",
                    borderRadius: 14,
                    textAlign: "center",
                    fontFamily: FONTS.sans,
                    fontSize: isVertical ? 19 : 14,
                    fontWeight: 700,
                    backgroundColor: isConfirmed
                      ? COLORS.emerald
                      : "rgba(16, 185, 129, 0.18)",
                    color: isConfirmed ? "#04120e" : COLORS.emeraldBright,
                    border: `1.5px solid ${COLORS.emeraldBright}`,
                    transform: isConfirmed
                      ? `scale(${interpolate(confirmSpring, [0, 0.5, 1], [0.95, 1.03, 1])})`
                      : undefined,
                  }}
                >
                  {isConfirmed
                    ? "✓ RSVP Terkonfirmasi Otomatis"
                    : "Simpan Konfirmasi Kehadiran"}
                </div>
              </div>
            </div>
          </PhoneMockup>
        </div>
      </div>
    </SceneWrapper>
  );
};
