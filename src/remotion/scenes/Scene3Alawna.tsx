import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import { SceneBadge, SceneWrapper } from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

export const Scene3Alawna: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const cardSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const userBubbleSpring = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 16, stiffness: 125 },
  });

  const showTypingDots = frame >= 70 && frame < 100;
  const aiBubbleSpring = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: { damping: 15, stiffness: 115 },
  });

  const highlightSpring = spring({
    frame: Math.max(0, frame - 125),
    fps,
    config: { damping: 17, stiffness: 115 },
  });

  return (
    <SceneWrapper durationInFrames={durationInFrames} transitionType="fade-scale">
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: isVertical ? "center" : "space-between",
          gap: isVertical ? 36 : 60,
          padding: isVertical
            ? "125px 76px 125px 114px"
            : "80px 110px 120px 110px",
        }}
      >
        {/* Header / Copy Block */}
        <div
          style={{
            flex: isVertical ? "none" : "0 0 40%",
            width: isVertical ? "100%" : undefined,
            textAlign: isVertical ? "center" : "left",
            display: "flex",
            flexDirection: "column",
            alignItems: isVertical ? "center" : "flex-start",
          }}
        >
          <SceneBadge label="PROYEK 02 • FKI-ALAWNA.VERCEL.APP" gold />

          <h2
            style={{
              margin: 0,
              marginTop: 22,
              fontFamily: FONTS.serif,
              fontSize: isVertical ? 68 : 68,
              fontWeight: 400,
              lineHeight: 1.06,
              color: COLORS.textPrimary,
            }}
          >
            {isVertical ? "Portal Wisuda " : "Website Angkatan & Portal Wisuda "}
            <span style={{ color: COLORS.gold, fontStyle: "italic" }}>
              A&apos;lawna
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
            Interactive Graduation Showcase &amp; AI Guide
          </p>
        </div>

        {/* Main Showcase Stage + AI Intelligence Overlay */}
        <div
          style={{
            flex: isVertical ? "none" : 1,
            width: isVertical ? "100%" : undefined,
            display: "flex",
            flexDirection: "column",
            gap: isVertical ? 24 : 20,
            opacity: cardSpring,
            transform: `translateY(${interpolate(cardSpring, [0, 1], [36, 0])}px)`,
          }}
        >
          {/* Graduation Stage Banner Card */}
          <div
            style={{
              borderRadius: 30,
              overflow: "hidden",
              backgroundColor: "#071412",
              border: `1.5px solid ${COLORS.borderGold}`,
              boxShadow: "0 28px 64px rgba(0, 0, 0, 0.65)",
              position: "relative",
              padding: isVertical ? "40px 32px" : "28px 32px",
            }}
          >
            {/* Ornate Islamic Arch Silhouette SVG */}
            <svg
              viewBox="0 0 600 220"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: 0.18,
                pointerEvents: "none",
              }}
              preserveAspectRatio="none"
            >
              <path
                d="M120,220 L120,105 Q300,-10 480,105 L480,220 Z"
                fill="none"
                stroke={COLORS.gold}
                strokeWidth="3"
              />
              <path
                d="M170,220 L170,120 Q300,30 430,120 L430,220 Z"
                fill="none"
                stroke={COLORS.emeraldBright}
                strokeWidth="2"
              />
            </svg>

            <div style={{ position: "relative", zIndex: 2, textAlign: "center" }}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  letterSpacing: "0.14em",
                  color: COLORS.gold,
                  textTransform: "uppercase",
                }}
              >
                HAFLAH TAKHORRUJ ALIYAH P3TQ-MHMTQ
              </div>

              <div
                style={{
                  fontFamily: FONTS.serif,
                  fontSize: isVertical ? 82 : 62,
                  fontWeight: 400,
                  color: COLORS.textPrimary,
                  letterSpacing: "0.08em",
                  marginTop: 8,
                }}
              >
                A&apos;LAWNA
              </div>

              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isVertical ? 17 : 14,
                  color: COLORS.emeraldBright,
                  letterSpacing: "0.22em",
                  marginTop: 6,
                }}
              >
                LUHUR &bull; BERADAB &bull; BERMANFAAT
              </div>

              {/* 3 Cohort Stats */}
              <div
                style={{
                  marginTop: 30,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 14,
                }}
              >
                {[
                  { val: "326+", label: "Wisudawati" },
                  { val: "24", label: "Mustahiq/oh" },
                  { val: "9", label: "Divisi Tim" },
                ].map((stat, idx) => {
                  const s = spring({
                    frame: Math.max(0, frame - (20 + idx * 8)),
                    fps,
                    config: { damping: 16, stiffness: 120 },
                  });
                  return (
                    <div
                      key={stat.label}
                      style={{
                        padding: isVertical ? "20px 12px" : "14px 10px",
                        borderRadius: 18,
                        backgroundColor: "rgba(5, 11, 14, 0.85)",
                        border: `1px solid ${COLORS.borderEmerald}`,
                        transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
                        opacity: s,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: isVertical ? 38 : 32,
                          fontWeight: 800,
                          color: COLORS.gold,
                        }}
                      >
                        {stat.val}
                      </div>
                      <div
                        style={{
                          fontFamily: FONTS.sans,
                          fontSize: isVertical ? 16 : 14,
                          color: COLORS.textSecondary,
                          marginTop: 4,
                        }}
                      >
                        {stat.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* A'lawna Intelligence Chat Widget */}
          <div
            style={{
              borderRadius: 28,
              backgroundColor: COLORS.surface,
              border: `1px solid ${COLORS.borderEmerald}`,
              padding: isVertical ? "28px 28px" : "22px 24px",
              boxShadow: "0 24px 54px rgba(0, 0, 0, 0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            {/* Chat Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: 12,
                borderBottom: `1px solid ${COLORS.borderSubtle}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 9999,
                    backgroundColor: COLORS.emeraldDark,
                    border: `1.5px solid ${COLORS.gold}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONTS.serif,
                    fontSize: 22,
                    fontStyle: "italic",
                    color: COLORS.gold,
                  }}
                >
                  A
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 18,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    A&apos;lawna Intelligence
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      color: COLORS.emeraldBright,
                    }}
                  >
                    AI Virtual Guide &bull; Online
                  </div>
                </div>
              </div>

              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: 9999,
                  backgroundColor: "rgba(251, 191, 36, 0.14)",
                  border: `1px solid ${COLORS.borderGold}`,
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  color: COLORS.gold,
                }}
              >
                AI GUIDE
              </span>
            </div>

            {/* User Message Bubble */}
            <div
              style={{
                alignSelf: "flex-end",
                maxWidth: "82%",
                padding: "14px 20px",
                borderRadius: "20px 20px 4px 20px",
                backgroundColor: COLORS.emeraldDark,
                border: `1px solid ${COLORS.borderEmerald}`,
                fontFamily: FONTS.sans,
                fontSize: isVertical ? 21 : 18,
                color: COLORS.textPrimary,
                opacity: userBubbleSpring,
                transform: `translateY(${interpolate(userBubbleSpring, [0, 1], [16, 0])}px)`,
              }}
            >
              Apa filosofi angkatan A&apos;lawna?
            </div>

            {/* Typing Indicator or AI Response */}
            {showTypingDots && (
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "14px 22px",
                  borderRadius: "20px 20px 20px 4px",
                  backgroundColor: "rgba(15, 29, 28, 0.95)",
                  border: `1px solid ${COLORS.borderSubtle}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {[0, 1, 2].map((dotIdx) => (
                  <span
                    key={dotIdx}
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 9999,
                      backgroundColor: COLORS.emeraldBright,
                      transform: `translateY(${
                        Math.sin(frame * 0.38 + dotIdx * 1.1) * 4
                      }px)`,
                    }}
                  />
                ))}
              </div>
            )}

            {frame >= 98 && (
              <div
                style={{
                  alignSelf: "flex-start",
                  maxWidth: "92%",
                  padding: "18px 22px",
                  borderRadius: "20px 20px 20px 4px",
                  backgroundColor: "rgba(15, 29, 28, 0.95)",
                  border: `1px solid ${COLORS.borderGold}`,
                  fontFamily: FONTS.sans,
                  fontSize: isVertical ? 21 : 18,
                  lineHeight: 1.5,
                  color: COLORS.textSecondary,
                  opacity: aiBubbleSpring,
                  transform: `translateY(${interpolate(aiBubbleSpring, [0, 1], [18, 0])}px)`,
                }}
              >
                <strong style={{ color: COLORS.gold }}>A&apos;lawna</strong>{" "}
                bermakna luhur &amp; unggul dalam ilmu, adab, serta kebermanfaatan nyata untuk umat.
              </div>
            )}
          </div>

          {/* Cohort Highlights Bar (Balances Vertical Rhythm & Features) */}
          {isVertical && (
            <div
              style={{
                borderRadius: 24,
                backgroundColor: "rgba(11, 22, 24, 0.88)",
                border: `1px solid ${COLORS.borderSubtle}`,
                padding: "22px 24px",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
                opacity: highlightSpring,
                transform: `translateY(${interpolate(highlightSpring, [0, 1], [20, 0])}px)`,
              }}
            >
              {[
                { tag: "NEXT.JS 16", title: "Stage Showcase" },
                { tag: "AI ENGINE", title: "Chatbot Wisuda" },
                { tag: "AUTH GATE", title: "Arsip Angkatan" },
              ].map((feat) => (
                <div
                  key={feat.tag}
                  style={{
                    padding: "14px 12px",
                    borderRadius: 16,
                    backgroundColor: "rgba(6, 78, 59, 0.25)",
                    border: `1px solid ${COLORS.borderEmerald}`,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      fontWeight: 700,
                      color: COLORS.gold,
                    }}
                  >
                    {feat.tag}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 16,
                      fontWeight: 600,
                      color: COLORS.textPrimary,
                      marginTop: 4,
                    }}
                  >
                    {feat.title}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SceneWrapper>
  );
};
