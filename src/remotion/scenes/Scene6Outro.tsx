import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import { LogoEmblem, SceneWrapper } from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

export const Scene6Outro: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const headlineSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const urlSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const ctaSpring = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 15, stiffness: 125 },
  });

  // Diagonal shimmer crossing CTA button twice
  const shine1 = interpolate(frame, [48, 86], [-120, 480], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shine2 = interpolate(frame, [105, 145], [-120, 480], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneWrapper durationInFrames={durationInFrames} transitionType="zoom-blur">
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical
            ? "140px 84px 140px 116px"
            : "80px 120px 120px 120px",
          textAlign: "center",
        }}
      >
        {/* Illuminated Breathing Logo C */}
        <LogoEmblem size={isVertical ? 240 : 210} startFrame={0} breathing />

        {/* Headline */}
        <p
          style={{
            margin: 0,
            marginTop: isVertical ? 44 : 28,
            fontFamily: FONTS.sans,
            fontSize: isVertical ? 32 : 28,
            fontWeight: 500,
            letterSpacing: "0.02em",
            color: COLORS.textSecondary,
            opacity: headlineSpring,
            transform: `translateY(${interpolate(headlineSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          Kunjungi Portofolio Lengkap
        </p>

        {/* Hero Domain URL */}
        <h2
          style={{
            margin: 0,
            marginTop: isVertical ? 18 : 12,
            fontFamily: FONTS.serif,
            fontSize: isVertical ? 96 : 104,
            fontWeight: 400,
            fontStyle: "italic",
            lineHeight: 1.05,
            color: COLORS.gold,
            letterSpacing: "-0.02em",
            opacity: urlSpring,
            transform: `scale(${interpolate(urlSpring, [0, 1], [0.92, 1])})`,
            textShadow: "0 12px 36px rgba(251, 191, 36, 0.32)",
          }}
        >
          www.chamdan.site
        </h2>

        {/* Visual CTA Button with Diagonal Light Sweep */}
        <div
          style={{
            marginTop: isVertical ? 48 : 34,
            position: "relative",
            overflow: "hidden",
            borderRadius: 9999,
            padding: isVertical ? "24px 52px" : "20px 46px",
            background: `linear-gradient(135deg, ${COLORS.emerald} 0%, ${COLORS.emeraldDark} 65%, #065f46 100%)`,
            border: `2px solid ${COLORS.gold}`,
            boxShadow:
              "0 22px 50px rgba(16, 185, 129, 0.32), inset 0 0 18px rgba(251, 191, 36, 0.2)",
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            opacity: ctaSpring,
            transform: `translateY(${interpolate(ctaSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: isVertical ? 28 : 24,
              fontWeight: 700,
              color: COLORS.textPrimary,
              letterSpacing: "0.02em",
              position: "relative",
              zIndex: 2,
            }}
          >
            Eksplorasi Portofolio &rarr;
          </span>

          {/* Light sweep 1 */}
          <div
            style={{
              position: "absolute",
              top: -20,
              bottom: -20,
              left: shine1,
              width: 72,
              background:
                "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)",
              transform: "skewX(-24deg)",
              pointerEvents: "none",
            }}
          />

          {/* Light sweep 2 */}
          <div
            style={{
              position: "absolute",
              top: -20,
              bottom: -20,
              left: shine2,
              width: 72,
              background:
                "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)",
              transform: "skewX(-24deg)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Bottom Signature Credits */}
        <div
          style={{
            marginTop: isVertical ? 48 : 30,
            fontFamily: FONTS.mono,
            fontSize: isVertical ? 18 : 16,
            color: COLORS.textMuted,
            letterSpacing: "0.06em",
            opacity: interpolate(frame, [45, 75], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          Ahmad Chamdan Yuwafin &bull; Lirboyo Kediri &bull; Next.js &amp; AI
        </div>
      </div>
    </SceneWrapper>
  );
};
