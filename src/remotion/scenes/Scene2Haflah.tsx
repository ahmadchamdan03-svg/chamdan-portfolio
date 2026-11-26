import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import { PhoneMockup, SceneBadge, SceneWrapper } from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

const QR_MATRIX: number[][] = [
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 1, 1, 0, 1, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 1, 1],
  [0, 1, 0, 1, 1, 0, 0, 1, 0],
  [1, 0, 1, 1, 0, 1, 1, 0, 1],
  [0, 1, 0, 0, 1, 0, 0, 1, 1],
  [1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 1, 1, 0, 1],
];

const formatDots = (num: number) =>
  Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Scene2Haflah: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const copySpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const mockupSlide = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const parallaxY = interpolate(frame, [0, durationInFrames], [22, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rawT = interpolate(frame, [20, 115], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const easedCount = 1 - Math.pow(1 - rawT, 3);
  const totalQuota = Math.round(easedCount * 1493);
  const waliCount = Math.round(easedCount * 1154);
  const tamuCount = Math.round(easedCount * 339);

  const toastSpring = spring({
    frame: Math.max(0, frame - 92),
    fps,
    config: { damping: 15, stiffness: 130 },
  });

  const laserProgress = (Math.sin(frame * 0.14) + 1) / 2;
  const livePulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  const dashboardBody = (
    <div
      style={{
        flex: 1,
        padding: isVertical ? "28px 26px" : "26px 28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: isVertical ? 18 : 16,
      }}
    >
      {/* Top Status Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 14,
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: isVertical ? 14 : 13,
              color: COLORS.emeraldBright,
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            HAFLAH AKHIRUSSANAH 1448 H
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isVertical ? 20 : 18,
              fontWeight: 700,
              color: COLORS.textPrimary,
              marginTop: 2,
            }}
          >
            Live Gate Dashboard &amp; QR Scanner
          </div>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 14px",
            borderRadius: 9999,
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            border: `1px solid ${COLORS.borderEmerald}`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 9999,
              backgroundColor: COLORS.emeraldBright,
              opacity: livePulse,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              color: COLORS.emeraldBright,
            }}
          >
            LIVE SYNC
          </span>
        </div>
      </div>

      {/* Main Live Counter Block */}
      <div
        style={{
          padding: isVertical ? "24px 26px" : "20px 24px",
          borderRadius: 24,
          backgroundColor: COLORS.surface,
          border: `1px solid ${COLORS.borderEmerald}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: "0.08em",
              color: COLORS.textMuted,
              textTransform: "uppercase",
            }}
          >
            Total Kuota Terkelola
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: isVertical ? 76 : 64,
              fontWeight: 800,
              lineHeight: 1.05,
              color: COLORS.gold,
              marginTop: 6,
            }}
          >
            {formatDots(totalQuota)}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 15,
              color: COLORS.emeraldBright,
              fontWeight: 600,
              marginTop: 6,
            }}
          >
            4 Role Otoritas Mandiri &bull; Realtime
          </div>
        </div>

        {/* Sub Counters */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            minWidth: isVertical ? 260 : 250,
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              borderRadius: 14,
              backgroundColor: "rgba(6, 78, 59, 0.32)",
              border: "1px solid rgba(52, 211, 153, 0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONTS.mono,
                fontSize: 14,
                color: COLORS.textSecondary,
                marginBottom: 6,
              }}
            >
              <span>Wali Santri</span>
              <strong style={{ color: COLORS.emeraldBright }}>
                {formatDots(waliCount)}
              </strong>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 9999,
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${easedCount * 82}%`,
                  height: "100%",
                  backgroundColor: COLORS.emeraldBright,
                  borderRadius: 9999,
                }}
              />
            </div>
          </div>

          <div
            style={{
              padding: "12px 16px",
              borderRadius: 14,
              backgroundColor: "rgba(217, 119, 6, 0.14)",
              border: `1px solid ${COLORS.borderGold}`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONTS.mono,
                fontSize: 14,
                color: COLORS.textSecondary,
                marginBottom: 6,
              }}
            >
              <span>Tamu Undangan</span>
              <strong style={{ color: COLORS.gold }}>{tamuCount}</strong>
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 9999,
                backgroundColor: "rgba(15, 23, 42, 0.9)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${easedCount * 68}%`,
                  height: "100%",
                  backgroundColor: COLORS.gold,
                  borderRadius: 9999,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: QR Gate Scanner + Verified Notification */}
      <div
        style={{
          display: "flex",
          gap: 18,
          alignItems: "stretch",
          flex: 1,
        }}
      >
        {/* QR Scanner Viewfinder */}
        <div
          style={{
            width: isVertical ? 290 : 265,
            borderRadius: 24,
            backgroundColor: "#040a0c",
            border: `1px solid ${COLORS.borderEmerald}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            padding: 18,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "relative",
              width: isVertical ? 176 : 152,
              height: isVertical ? 176 : 152,
              padding: 14,
              borderRadius: 16,
              backgroundColor: "rgba(16, 185, 129, 0.08)",
              border: "2px solid rgba(52, 211, 153, 0.45)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="100%" height="100%" viewBox="0 0 90 90">
              {QR_MATRIX.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c * 10 + 1}
                      y={r * 10 + 1}
                      width="8"
                      height="8"
                      rx="1.5"
                      fill={
                        (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3)
                          ? COLORS.gold
                          : COLORS.textPrimary
                      }
                    />
                  ) : null
                )
              )}
            </svg>

            {/* Laser Scan Beam */}
            <div
              style={{
                position: "absolute",
                left: 6,
                right: 6,
                top: `${10 + laserProgress * 80}%`,
                height: 3,
                borderRadius: 9999,
                backgroundColor: COLORS.emeraldBright,
                boxShadow: "0 0 14px 3px rgba(52, 211, 153, 0.85)",
              }}
            />
          </div>

          <span
            style={{
              marginTop: 12,
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 600,
              color: COLORS.emeraldBright,
            }}
          >
            SCANNING GERBANG 1...
          </span>
        </div>

        {/* Gate Roles & Live Toast Feed */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div
            style={{
              padding: "16px 18px",
              borderRadius: 20,
              backgroundColor: COLORS.surface,
              border: `1px solid ${COLORS.borderSubtle}`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                color: COLORS.textMuted,
                marginBottom: 10,
                textTransform: "uppercase",
              }}
            >
              Portal Otoritas Terisolasi
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              {[
                "Admin Haflah",
                "Pimpinan",
                "Penerima Tamu",
                "Penjaga Gerbang",
              ].map((role) => (
                <div
                  key={role}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 10,
                    backgroundColor: "rgba(6, 78, 59, 0.25)",
                    border: "1px solid rgba(52, 211, 153, 0.18)",
                    fontFamily: FONTS.sans,
                    fontSize: 13,
                    fontWeight: 600,
                    color: COLORS.textSecondary,
                  }}
                >
                  {role}
                </div>
              ))}
            </div>
          </div>

          {/* Live Check-in Toast Notification */}
          <div
            style={{
              padding: "16px 18px",
              borderRadius: 20,
              backgroundColor: "rgba(6, 78, 59, 0.65)",
              border: `1.5px solid ${COLORS.emeraldBright}`,
              boxShadow: "0 14px 32px rgba(6, 78, 59, 0.4)",
              opacity: toastSpring,
              transform: `translateY(${interpolate(toastSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.gold,
              }}
            >
              <span>CHECK-IN BERHASIL</span>
              <span>BARU SAJA</span>
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: isVertical ? 18 : 16,
                fontWeight: 700,
                color: COLORS.textPrimary,
                marginTop: 4,
              }}
            >
              ✓ SH0001 • Terverifikasi Gerbang 1
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                color: COLORS.emeraldBright,
                marginTop: 3,
              }}
            >
              Sync Excel &amp; Fonnte WhatsApp Aktif
            </div>
          </div>
        </div>
      </div>
    </div>
  );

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
          gap: isVertical ? 44 : 64,
          padding: isVertical
            ? "135px 76px 130px 114px"
            : "80px 110px 120px 110px",
        }}
      >
        {/* Text Block */}
        <div
          style={{
            flex: isVertical ? "none" : "0 0 42%",
            width: isVertical ? "100%" : undefined,
            textAlign: isVertical ? "center" : "left",
            display: "flex",
            flexDirection: "column",
            alignItems: isVertical ? "center" : "flex-start",
            opacity: copySpring,
            transform: `translateY(${interpolate(copySpring, [0, 1], [28, 0])}px)`,
          }}
        >
          <SceneBadge label="PROYEK 01 • HAFLAHP3TQ.SITE" />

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
            {isVertical
              ? "Sistem Presensi Digital "
              : "Sistem Presensi & Administrasi Digital "}
            <span style={{ color: COLORS.gold, fontStyle: "italic" }}>
              Haflah P3TQ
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
              maxWidth: isVertical ? 760 : 580,
            }}
          >
            {isVertical
              ? "Enterprise Dashboard & QR Scanner"
              : "Enterprise Event Gate Scanner & Realtime Dashboard"}
          </p>

          {!isVertical && (
            <div
              style={{
                marginTop: 32,
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {["1.493 Kuota", "QR Gate Scanner", "Supabase Realtime"].map(
                (item) => (
                  <span
                    key={item}
                    style={{
                      padding: "10px 18px",
                      borderRadius: 12,
                      backgroundColor: COLORS.surface,
                      border: `1px solid ${COLORS.borderEmerald}`,
                      fontFamily: FONTS.mono,
                      fontSize: 15,
                      color: COLORS.emeraldBright,
                    }}
                  >
                    {item}
                  </span>
                )
              )}
            </div>
          )}
        </div>

        {/* Visual Mockup Block with Parallax */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateY(${
              interpolate(mockupSlide, [0, 1], [110, 0]) + parallaxY
            }px)`,
            opacity: Math.min(1, mockupSlide * 1.25),
          }}
        >
          {isVertical ? (
            <PhoneMockup width={780} height={950} urlLabel="haflahp3tq.site">
              {dashboardBody}
            </PhoneMockup>
          ) : (
            <div
              style={{
                width: 820,
                height: 670,
                borderRadius: 30,
                backgroundColor: "#060e10",
                border: `1.5px solid ${COLORS.borderEmerald}`,
                boxShadow: "0 36px 80px rgba(0, 0, 0, 0.68)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Browser Window Bar */}
              <div
                style={{
                  height: 44,
                  padding: "0 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: `1px solid ${COLORS.borderSubtle}`,
                  backgroundColor: "rgba(4, 12, 14, 0.96)",
                }}
              >
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ width: 11, height: 11, borderRadius: 9999, backgroundColor: "#ef4444" }} />
                  <span style={{ width: 11, height: 11, borderRadius: 9999, backgroundColor: "#f59e0b" }} />
                  <span style={{ width: 11, height: 11, borderRadius: 9999, backgroundColor: "#10b981" }} />
                </div>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.textMuted }}>
                  https://haflahp3tq.site
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.emeraldBright }}>
                  PRODUCTION
                </span>
              </div>
              {dashboardBody}
            </div>
          )}
        </div>
      </div>
    </SceneWrapper>
  );
};
