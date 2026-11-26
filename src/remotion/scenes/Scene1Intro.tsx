import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, VideoOrientation } from "../theme";
import {
  LogoEmblem,
  SceneBadge,
  SceneWrapper,
  TypingText,
} from "../components/SharedEffects";

interface SceneProps {
  orientation: VideoOrientation;
  durationInFrames: number;
}

const STACK_TAGS = [
  "Next.js 16",
  "Supabase",
  "AI Automation",
  "Ma'had Aly Lirboyo",
];

export const Scene1Intro: React.FC<SceneProps> = ({
  orientation,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isVertical = orientation === "vertical";

  const arabOpacity = interpolate(frame, [6, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const nameSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const nameY = interpolate(nameSpring, [0, 1], [34, 0]);

  return (
    <SceneWrapper durationInFrames={durationInFrames} transitionType="fade-scale">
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
            : "80px 140px 120px 140px",
          textAlign: "center",
        }}
      >
        {/* Subtle Heritage Crest */}
        <div
          style={{
            opacity: arabOpacity,
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: isVertical ? 28 : 20,
          }}
        >
          <span
            style={{
              width: 36,
              height: 1,
              backgroundColor: COLORS.borderGold,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.arabic,
              fontSize: isVertical ? 30 : 26,
              color: COLORS.gold,
              letterSpacing: "0.02em",
            }}
          >
            ذوو العلى &bull; Lirboyo
          </span>
          <span
            style={{
              width: 36,
              height: 1,
              backgroundColor: COLORS.borderGold,
            }}
          />
        </div>

        {/* Center Illuminated Logo C */}
        <LogoEmblem size={isVertical ? 228 : 196} startFrame={0} />

        {/* Badge */}
        <div
          style={{
            marginTop: isVertical ? 42 : 30,
            opacity: interpolate(frame, [14, 30], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <SceneBadge label="PORTOFOLIO RESMI • 2026" gold />
        </div>

        {/* Name Headline */}
        <h1
          style={{
            margin: 0,
            marginTop: isVertical ? 28 : 22,
            fontFamily: FONTS.serif,
            fontSize: isVertical ? 88 : 96,
            fontWeight: 400,
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
            color: COLORS.textPrimary,
            opacity: nameSpring,
            transform: `translateY(${nameY}px)`,
            textShadow: "0 10px 32px rgba(0, 0, 0, 0.55)",
          }}
        >
          Ahmad Chamdan{" "}
          <span style={{ color: COLORS.gold, fontStyle: "italic" }}>
            Yuwafin
          </span>
        </h1>

        {/* Typing Tagline */}
        <div
          style={{
            marginTop: isVertical ? 28 : 20,
            minHeight: isVertical ? 110 : 64,
            maxWidth: isVertical ? 760 : 1040,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TypingText
            text="Santri Lirboyo, Khadimul Ilmi & AI-Driven Web Developer"
            startFrame={38}
            charsPerFrame={isVertical ? 0.92 : 0.72}
            style={{
              fontFamily: FONTS.sans,
              fontSize: isVertical ? 31 : 28,
              fontWeight: 500,
              lineHeight: 1.45,
              color: COLORS.textSecondary,
            }}
          />
        </div>

        {/* Divider Accent Line */}
        <div
          style={{
            width: interpolate(frame, [75, 115], [0, isVertical ? 280 : 340], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            height: 2,
            marginTop: isVertical ? 32 : 24,
            borderRadius: 9999,
            background: `linear-gradient(90deg, transparent, ${COLORS.emeraldBright}, ${COLORS.gold}, transparent)`,
          }}
        />

        {/* Staggered Tech Stack Pills */}
        <div
          style={{
            marginTop: isVertical ? 38 : 28,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: isVertical ? 14 : 16,
            maxWidth: isVertical ? 760 : 960,
          }}
        >
          {STACK_TAGS.map((tag, idx) => {
            const pillSpring = spring({
              frame: Math.max(0, frame - (95 + idx * 8)),
              fps,
              config: { damping: 16, stiffness: 140 },
            });
            return (
              <div
                key={tag}
                style={{
                  padding: isVertical ? "12px 22px" : "10px 20px",
                  borderRadius: 9999,
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${
                    idx === 3 ? COLORS.borderGold : COLORS.borderEmerald
                  }`,
                  fontFamily: FONTS.mono,
                  fontSize: isVertical ? 18 : 16,
                  fontWeight: 600,
                  color: idx === 3 ? COLORS.gold : COLORS.emeraldBright,
                  opacity: pillSpring,
                  transform: `translateY(${interpolate(pillSpring, [0, 1], [18, 0])}px)`,
                }}
              >
                {tag}
              </div>
            );
          })}
        </div>
      </div>
    </SceneWrapper>
  );
};
