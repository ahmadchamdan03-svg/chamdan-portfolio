import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS, PARTICLES, SceneTiming, VideoOrientation } from "../theme";

export const FontLoader: React.FC = () => {
  return (
    <style>
      {`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * {
          box-sizing: border-box;
        }
      `}
    </style>
  );
};

export const BackgroundCanvas: React.FC<{ orientation: VideoOrientation }> = ({
  orientation,
}) => {
  const frame = useCurrentFrame();
  const driftPhase = (frame * 0.6) % 360;
  const glowShiftX = Math.sin((driftPhase * Math.PI) / 180) * 4;
  const glowShiftY = Math.cos((driftPhase * Math.PI) / 180) * 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgDeep,
        overflow: "hidden",
      }}
    >
      {/* Primary Deep Navy-Emerald Radial Canvas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            orientation === "vertical"
              ? `radial-gradient(ellipse 85% 55% at ${50 + glowShiftX}% ${26 + glowShiftY}%, rgba(6, 78, 59, 0.42) 0%, rgba(8, 20, 26, 0.85) 55%, ${COLORS.bgDeep} 100%)`
              : `radial-gradient(ellipse 70% 70% at ${52 + glowShiftX}% ${38 + glowShiftY}%, rgba(6, 78, 59, 0.38) 0%, rgba(8, 20, 26, 0.88) 58%, ${COLORS.bgDeep} 100%)`,
        }}
      />

      {/* Subtle Secondary Gold Horizon Whisper */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at ${78 - glowShiftX}% ${82 - glowShiftY}%, rgba(217, 119, 6, 0.1) 0%, transparent 45%)`,
        }}
      />

      {/* Deterministic Emerald & Gold Floating Particles */}
      {PARTICLES.map((p) => {
        const yOffset = (frame * p.speed + p.phase) % 108;
        const topPct = 104 - yOffset;
        const swayX = Math.sin((frame * 0.03 + p.phase) * 0.9) * 1.4;
        const alpha =
          p.opacity *
          (0.65 + 0.35 * Math.sin(frame * 0.06 + p.id));

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${p.xPct + swayX}%`,
              top: `${topPct}%`,
              width: p.size,
              height: p.size,
              borderRadius: "9999px",
              backgroundColor: p.isGold ? COLORS.gold : COLORS.emeraldBright,
              opacity: alpha,
              boxShadow: p.isGold
                ? "0 0 10px rgba(251, 191, 36, 0.5)"
                : "0 0 10px rgba(52, 211, 153, 0.45)",
            }}
          />
        );
      })}

      {/* Crisp Dark Edge Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 58%, rgba(2, 6, 9, 0.65) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

interface GlowingLineProps {
  orientation: VideoOrientation;
  timings: SceneTiming[];
  totalFrames: number;
}

export const GlowingLine: React.FC<GlowingLineProps> = ({
  orientation,
  timings,
  totalFrames,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, totalFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const activeSceneIndex = timings.reduce((acc, item, idx) => {
    return frame >= item.from ? idx : acc;
  }, 0);

  if (orientation === "vertical") {
    return (
      <div
        style={{
          position: "absolute",
          left: 38,
          top: 130,
          bottom: 130,
          width: 28,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          pointerEvents: "none",
          zIndex: 30,
        }}
      >
        {/* Base Track */}
        <div
          style={{
            position: "absolute",
            top: 8,
            bottom: 8,
            left: "50%",
            width: 2,
            transform: "translateX(-50%)",
            backgroundColor: "rgba(148, 163, 184, 0.16)",
            borderRadius: 9999,
          }}
        />

        {/* Animated Emerald-to-Gold Filled Trail */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            width: 3,
            height: `${progress * 98}%`,
            transform: "translateX(-50%)",
            background: `linear-gradient(180deg, ${COLORS.emerald} 0%, ${COLORS.emeraldBright} 65%, ${COLORS.gold} 100%)`,
            borderRadius: 9999,
            boxShadow: "0 0 14px rgba(16, 185, 129, 0.65)",
          }}
        />

        {/* Traveling Energy Orb at Leading Edge */}
        <div
          style={{
            position: "absolute",
            top: `calc(${progress * 98}% + 2px)`,
            left: "50%",
            width: 12,
            height: 12,
            transform: "translate(-50%, -50%)",
            borderRadius: 9999,
            backgroundColor: COLORS.gold,
            boxShadow: `0 0 18px 4px rgba(251, 191, 36, 0.75)`,
          }}
        />

        {/* 6 Milestone Nodes */}
        {timings.map((t, idx) => {
          const isPassed = idx < activeSceneIndex;
          const isCurrent = idx === activeSceneIndex;
          return (
            <div
              key={t.id}
              style={{
                position: "relative",
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: isCurrent ? 14 : 9,
                  height: isCurrent ? 14 : 9,
                  borderRadius: 9999,
                  backgroundColor: isCurrent
                    ? COLORS.gold
                    : isPassed
                    ? COLORS.emerald
                    : "#1e293b",
                  border: isCurrent
                    ? "2px solid #fff"
                    : `1.5px solid ${isPassed ? COLORS.emeraldBright : "rgba(148,163,184,0.3)"}`,
                  boxShadow: isCurrent
                    ? "0 0 16px rgba(251, 191, 36, 0.85)"
                    : "none",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: 20,
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 700,
                  color: isCurrent
                    ? COLORS.gold
                    : isPassed
                    ? COLORS.emeraldBright
                    : "rgba(148, 163, 184, 0.45)",
                }}
              >
                {t.shortLabel}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: 36,
        left: 110,
        right: 110,
        height: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {/* Base Rail */}
      <div
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          top: 10,
          height: 2,
          backgroundColor: "rgba(148, 163, 184, 0.16)",
          borderRadius: 9999,
        }}
      />

      {/* Filled Progress Rail */}
      <div
        style={{
          position: "absolute",
          left: 12,
          top: 10,
          height: 3,
          width: `calc(${progress * 98.5}%)`,
          background: `linear-gradient(90deg, ${COLORS.emerald} 0%, ${COLORS.emeraldBright} 65%, ${COLORS.gold} 100%)`,
          borderRadius: 9999,
          boxShadow: "0 0 14px rgba(16, 185, 129, 0.65)",
        }}
      />

      {/* Leading Orb */}
      <div
        style={{
          position: "absolute",
          left: `calc(${progress * 98.5}% + 6px)`,
          top: 11,
          width: 12,
          height: 12,
          transform: "translate(-50%, -50%)",
          borderRadius: 9999,
          backgroundColor: COLORS.gold,
          boxShadow: "0 0 18px 4px rgba(251, 191, 36, 0.75)",
        }}
      />

      {timings.map((t, idx) => {
        const isPassed = idx < activeSceneIndex;
        const isCurrent = idx === activeSceneIndex;
        return (
          <div
            key={t.id}
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: isCurrent ? 13 : 9,
                height: isCurrent ? 13 : 9,
                borderRadius: 9999,
                marginTop: isCurrent ? 4 : 6,
                backgroundColor: isCurrent
                  ? COLORS.gold
                  : isPassed
                  ? COLORS.emerald
                  : "#1e293b",
                border: isCurrent
                  ? "2px solid #fff"
                  : `1.5px solid ${isPassed ? COLORS.emeraldBright : "rgba(148,163,184,0.3)"}`,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: isCurrent ? 700 : 500,
                letterSpacing: "0.04em",
                color: isCurrent
                  ? COLORS.gold
                  : isPassed
                  ? COLORS.emeraldBright
                  : "rgba(148, 163, 184, 0.55)",
              }}
            >
              {t.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

interface SceneWrapperProps {
  durationInFrames: number;
  transitionType?: "slide-up" | "fade-scale" | "zoom-blur";
  children: React.ReactNode;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  durationInFrames,
  transitionType = "slide-up",
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.9 },
  });

  const exitProgress = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const opacity =
    Math.min(1, enterSpring * 1.15) * (1 - exitProgress);

  let transform = "none";
  if (transitionType === "slide-up") {
    const enterY = interpolate(enterSpring, [0, 1], [48, 0]);
    const exitY = interpolate(exitProgress, [0, 1], [0, -28]);
    transform = `translateY(${enterY + exitY}px)`;
  } else if (transitionType === "fade-scale") {
    const enterScale = interpolate(enterSpring, [0, 1], [0.94, 1]);
    const exitScale = interpolate(exitProgress, [0, 1], [1, 1.03]);
    transform = `scale(${enterScale * exitScale})`;
  } else {
    const enterScale = interpolate(enterSpring, [0, 1], [0.9, 1]);
    const exitScale = interpolate(exitProgress, [0, 1], [1, 1.06]);
    transform = `scale(${enterScale * exitScale})`;
  }

  let blurPx = 0;
  if (transitionType === "zoom-blur") {
    if (frame < 10) {
      blurPx = interpolate(frame, [0, 10], [8, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (frame > durationInFrames - 10) {
      blurPx = interpolate(
        frame,
        [durationInFrames - 10, durationInFrames],
        [0, 8],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
    }
  }

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform,
        filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

interface LogoEmblemProps {
  size?: number;
  startFrame?: number;
  breathing?: boolean;
}

export const LogoEmblem: React.FC<LogoEmblemProps> = ({
  size = 190,
  startFrame = 0,
  breathing = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.8 },
  });

  const orbitDeg = (frame * 1.1) % 360;
  const breathScale = breathing ? 1 + Math.sin(frame * 0.08) * 0.025 : 1;
  const finalScale = interpolate(appear, [0, 1], [0.5, 1]) * breathScale;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${finalScale})`,
        opacity: Math.min(1, appear * 1.3),
      }}
    >
      {/* Ambient Emerald-Gold Radial Back Glow */}
      <div
        style={{
          position: "absolute",
          inset: -size * 0.28,
          borderRadius: 9999,
          background:
            "radial-gradient(circle, rgba(16, 185, 129, 0.35) 0%, rgba(251, 191, 36, 0.12) 45%, transparent 72%)",
        }}
      />

      {/* Orbital Accent Ring */}
      <svg
        width={size + 26}
        height={size + 26}
        viewBox="0 0 220 220"
        style={{
          position: "absolute",
          transform: `rotate(${orbitDeg}deg)`,
        }}
      >
        <defs>
          <linearGradient id="orbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={COLORS.gold} stopOpacity="0.95" />
            <stop offset="50%" stopColor={COLORS.emeraldBright} stopOpacity="0.4" />
            <stop offset="100%" stopColor={COLORS.emerald} stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle
          cx="110"
          cy="110"
          r="104"
          fill="none"
          stroke="url(#orbitGrad)"
          strokeWidth="2.5"
          strokeDasharray="190 460"
          strokeLinecap="round"
        />
      </svg>

      {/* Main Medallion Circle */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 9999,
          background: `linear-gradient(145deg, ${COLORS.emeraldDark} 0%, #051613 65%, #071915 100%)`,
          border: `2.5px solid ${COLORS.borderGold}`,
          boxShadow:
            "0 24px 60px rgba(0, 0, 0, 0.65), inset 0 0 24px rgba(16, 185, 129, 0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        {/* Inner Hairline Ring */}
        <div
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: 9999,
            border: "1px solid rgba(52, 211, 153, 0.24)",
          }}
        />

        {/* Monogram C */}
        <span
          style={{
            fontFamily: FONTS.serif,
            fontSize: size * 0.56,
            fontWeight: 400,
            fontStyle: "italic",
            lineHeight: 1,
            color: COLORS.gold,
            textShadow: "0 4px 24px rgba(251, 191, 36, 0.45)",
            transform: "translateX(-2px)",
          }}
        >
          C
        </span>
      </div>
    </div>
  );
};

interface TypingTextProps {
  text: string;
  startFrame?: number;
  charsPerFrame?: number;
  style?: React.CSSProperties;
  caretColor?: string;
}

export const TypingText: React.FC<TypingTextProps> = ({
  text,
  startFrame = 0,
  charsPerFrame = 0.85,
  style,
  caretColor = COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const elapsed = Math.max(0, frame - startFrame);
  const charCount = Math.min(text.length, Math.floor(elapsed * charsPerFrame));
  const visibleText = text.slice(0, charCount);
  const isDone = charCount >= text.length;
  const showCaret = elapsed >= 0 && (!isDone || elapsed < text.length / charsPerFrame + 45) && frame % 18 < 10;

  return (
    <span style={style}>
      {visibleText}
      {showCaret && (
        <span
          style={{
            display: "inline-block",
            width: 3,
            height: "0.95em",
            backgroundColor: caretColor,
            marginLeft: 4,
            verticalAlign: "-0.12em",
            borderRadius: 2,
          }}
        />
      )}
    </span>
  );
};

export const SceneBadge: React.FC<{ label: string; gold?: boolean }> = ({
  label,
  gold = false,
}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 18px",
        borderRadius: 9999,
        backgroundColor: "rgba(6, 78, 59, 0.42)",
        border: `1px solid ${gold ? COLORS.borderGold : COLORS.borderEmerald}`,
        fontFamily: FONTS.mono,
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: "0.08em",
        color: gold ? COLORS.gold : COLORS.emeraldBright,
        textTransform: "uppercase",
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 9999,
          backgroundColor: COLORS.gold,
          boxShadow: "0 0 8px rgba(251, 191, 36, 0.8)",
        }}
      />
      <span>{label}</span>
    </div>
  );
};

interface PhoneMockupProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  urlLabel?: string;
}

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  children,
  width = 760,
  height = 980,
  style,
  urlLabel = "chamdan.site",
}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 46,
        padding: 12,
        background: "linear-gradient(160deg, #2b3438 0%, #0d1316 55%, #1d2629 100%)",
        boxShadow:
          "0 36px 80px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.12)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: 36,
          backgroundColor: "#060e10",
          border: "1px solid rgba(52, 211, 153, 0.14)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        {/* Status Bar & Dynamic Island */}
        <div
          style={{
            height: 44,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
            backgroundColor: "rgba(4, 12, 14, 0.9)",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 600,
              color: COLORS.textSecondary,
            }}
          >
            09:41
          </span>

          <div
            style={{
              width: 112,
              height: 22,
              borderRadius: 9999,
              backgroundColor: "#020506",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.mono,
              fontSize: 11,
              color: COLORS.emeraldBright,
            }}
          >
            {urlLabel}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 9999,
                backgroundColor: COLORS.emerald,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                color: COLORS.textMuted,
              }}
            >
              5G
            </span>
          </div>
        </div>

        {/* Viewport Screen Content */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
