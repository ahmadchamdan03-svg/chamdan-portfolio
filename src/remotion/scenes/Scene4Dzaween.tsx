import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import { PhoneMockup, SceneBadge, SceneWrapper } from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

const BOOK_SALES = [
  { title: "Fikih Gen Z", pct: 92, count: "418 Eks", color: COLORS.emeraldBright },
  { title: "Ensiklopedia", pct: 78, count: "312 Eks", color: COLORS.emerald },
  { title: "Rekonstruksi", pct: 68, count: "264 Eks", color: COLORS.gold },
  { title: "Islam & Ekon", pct: 59, count: "215 Eks", color: COLORS.goldMuted },
];

export const Scene4Dzaween: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const notif1Spring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 14, stiffness: 125 },
  });

  const notif2Spring = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const lineDrawProgress = interpolate(frame, [45, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pathLength = 520;
  const dashOffset = pathLength * (1 - lineDrawProgress);

  const notificationsStack = (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Notification 1: Shift Reminder */}
      <div
        style={{
          padding: isVertical ? "18px 20px" : "15px 18px",
          borderRadius: 20,
          backgroundColor: "rgba(11, 22, 24, 0.96)",
          border: `1px solid ${COLORS.borderEmerald}`,
          boxShadow: "0 14px 32px rgba(0, 0, 0, 0.45)",
          opacity: notif1Spring,
          transform: `translateY(${interpolate(notif1Spring, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 9999,
                backgroundColor: COLORS.gold,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.gold,
              }}
            >
              Fonnte WA Bot &bull; Shift 1
            </span>
          </div>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              color: COLORS.textMuted,
            }}
          >
            14:00 WIB
          </span>
        </div>
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: isVertical ? 18 : 16,
            color: COLORS.textPrimary,
            fontWeight: 600,
            lineHeight: 1.38,
          }}
        >
          Reminder disiplin input rekap bazar aktif.
        </div>
      </div>

      {/* Notification 2: Shift Recap Report */}
      <div
        style={{
          padding: isVertical ? "20px 22px" : "16px 18px",
          borderRadius: 22,
          backgroundColor: "rgba(6, 78, 59, 0.56)",
          border: `1.5px solid ${COLORS.emeraldBright}`,
          boxShadow: "0 18px 40px rgba(6, 78, 59, 0.42)",
          opacity: notif2Spring,
          transform: `translateY(${interpolate(notif2Spring, [0, 1], [-28, 0])}px) scale(${interpolate(
            notif2Spring,
            [0, 1],
            [0.94, 1]
          )})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.05em",
              color: COLORS.emeraldBright,
            }}
          >
            LAPORAN REKAPAN PENJUALAN
          </span>
          <span
            style={{
              padding: "3px 10px",
              borderRadius: 9999,
              backgroundColor: "rgba(251, 191, 36, 0.16)",
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 700,
              color: COLORS.gold,
            }}
          >
            AUTO-RECAP
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: isVertical ? 19 : 17,
            fontWeight: 600,
            color: COLORS.textPrimary,
            lineHeight: 1.42,
          }}
        >
          Tim Dzaween Lirboyo Press &bull; Shift 2
        </div>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isVertical ? 14 : 13,
            color: COLORS.textSecondary,
            marginTop: 6,
          }}
        >
          Zero-Loss Audit &bull; Sent via fonnte.com &#10003;&#10003;
        </div>
      </div>
    </div>
  );

  const salesChartPanel = (
    <div
      style={{
        flex: 1,
        borderRadius: 24,
        backgroundColor: COLORS.surface,
        border: `1px solid ${COLORS.borderEmerald}`,
        padding: isVertical ? "24px 24px" : "20px 24px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              color: COLORS.gold,
              fontWeight: 700,
            }}
          >
            GRAFIK PENJUALAN REALTIME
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
            Muktamar NU Ke-35 &bull; Lirboyo Press
          </div>
        </div>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 15,
            fontWeight: 800,
            color: COLORS.emeraldBright,
          }}
        >
          100% Auto
        </span>
      </div>

      {/* Animated Bars + Glowing Trend SVG Overlay */}
      <div style={{ position: "relative", paddingTop: 10 }}>
        {/* Rising Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {BOOK_SALES.map((book, idx) => {
            const barSpring = spring({
              frame: Math.max(0, frame - (35 + idx * 14)),
              fps,
              config: { damping: 18, stiffness: 95 },
            });
            return (
              <div key={book.title} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span
                  style={{
                    width: 118,
                    fontFamily: FONTS.sans,
                    fontSize: 15,
                    fontWeight: 600,
                    color: COLORS.textSecondary,
                  }}
                >
                  {book.title}
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 18,
                    borderRadius: 9999,
                    backgroundColor: "rgba(5, 11, 14, 0.9)",
                    overflow: "hidden",
                    border: "1px solid rgba(148, 163, 184, 0.14)",
                  }}
                >
                  <div
                    style={{
                      width: `${barSpring * book.pct}%`,
                      height: "100%",
                      borderRadius: 9999,
                      backgroundColor: book.color,
                    }}
                  />
                </div>
                <span
                  style={{
                    width: 74,
                    textAlign: "right",
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    color: book.color,
                  }}
                >
                  {book.count}
                </span>
              </div>
            );
          })}
        </div>

        {/* SVG Cumulative Revenue Growth Line */}
        <div style={{ marginTop: 18 }}>
          <svg width="100%" height={isVertical ? 120 : 108} viewBox="0 0 460 110">
            <defs>
              <linearGradient id="trendGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={COLORS.emerald} />
                <stop offset="65%" stopColor={COLORS.emeraldBright} />
                <stop offset="100%" stopColor={COLORS.gold} />
              </linearGradient>
            </defs>
            {/* Subtle Baseline */}
            <line
              x1="10"
              y1="96"
              x2="450"
              y2="96"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="1.5"
            />
            <path
              d="M15,92 C95,86 155,70 220,56 C295,40 365,24 445,14"
              fill="none"
              stroke="url(#trendGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={pathLength}
              strokeDashoffset={dashOffset}
            />
            {lineDrawProgress > 0.05 && (
              <circle
                cx={15 + lineDrawProgress * 430}
                cy={92 - Math.pow(lineDrawProgress, 0.92) * 78}
                r="7"
                fill={COLORS.gold}
              />
            )}
          </svg>
        </div>
      </div>

      {/* Bottom Metric Chips */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 10,
        }}
      >
        {["Instant Rekap", "Zero-Loss", "100% Auto"].map((pill) => (
          <div
            key={pill}
            style={{
              textAlign: "center",
              padding: "10px 8px",
              borderRadius: 12,
              backgroundColor: "rgba(6, 78, 59, 0.34)",
              border: `1px solid ${COLORS.borderEmerald}`,
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              color: COLORS.emeraldBright,
            }}
          >
            {pill}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <SceneWrapper durationInFrames={durationInFrames} transitionType="zoom-blur">
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: isVertical ? "flex-start" : "space-between",
          gap: isVertical ? 36 : 56,
          padding: isVertical
            ? "135px 76px 130px 114px"
            : "80px 110px 120px 110px",
        }}
      >
        {/* Header / Copy */}
        <div
          style={{
            flex: isVertical ? "none" : "0 0 38%",
            width: isVertical ? "100%" : undefined,
            textAlign: isVertical ? "center" : "left",
            display: "flex",
            flexDirection: "column",
            alignItems: isVertical ? "center" : "flex-start",
          }}
        >
          <SceneBadge label="PROYEK 03 • MUKTAMAR NU KE-35" />

          <h2
            style={{
              margin: 0,
              marginTop: 22,
              fontFamily: FONTS.serif,
              fontSize: isVertical ? 64 : 64,
              fontWeight: 400,
              lineHeight: 1.06,
              color: COLORS.textPrimary,
            }}
          >
            {isVertical
              ? "Otomasi Penjualan "
              : "Sistem Penjualan & Otomasi Pelaporan Buku "}
            <span style={{ color: COLORS.gold, fontStyle: "italic" }}>
              Dzaween
            </span>
          </h2>

          <p
            style={{
              margin: 0,
              marginTop: 16,
              fontFamily: FONTS.sans,
              fontSize: isVertical ? 26 : 23,
              fontWeight: 500,
              lineHeight: 1.4,
              color: COLORS.textSecondary,
              maxWidth: isVertical ? 760 : 540,
            }}
          >
            {isVertical
              ? "WhatsApp Bot Notifier & Realtime Report"
              : "Event Sales Management & WhatsApp Bot Notifier"}
          </p>
        </div>

        {/* Visual Area */}
        <div
          style={{
            flex: 1,
            width: isVertical ? "100%" : undefined,
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            alignItems: "stretch",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {isVertical ? (
            <PhoneMockup width={780} height={970} urlLabel="api.fonnte.com/dzaween">
              <div
                style={{
                  flex: 1,
                  padding: "24px 26px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 20,
                }}
              >
                {notificationsStack}
                {salesChartPanel}
              </div>
            </PhoneMockup>
          ) : (
            <>
              <div style={{ flex: "0 0 430px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <PhoneMockup width={430} height={670} urlLabel="fonnte.com/wa-bot">
                  <div
                    style={{
                      flex: 1,
                      padding: 20,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: 16,
                    }}
                  >
                    {notificationsStack}
                    <div
                      style={{
                        padding: "14px 16px",
                        borderRadius: 16,
                        backgroundColor: COLORS.surface,
                        border: `1px solid ${COLORS.borderSubtle}`,
                        fontFamily: FONTS.mono,
                        fontSize: 13,
                        color: COLORS.emeraldBright,
                        textAlign: "center",
                      }}
                    >
                      Google Sheets + Apps Script Sync Active
                    </div>
                  </div>
                </PhoneMockup>
              </div>
              {salesChartPanel}
            </>
          )}
        </div>
      </div>
    </SceneWrapper>
  );
};
