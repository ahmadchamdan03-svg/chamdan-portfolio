export type VideoOrientation = "vertical" | "landscape";

export const COLORS = {
  bgDeep: "#050b0e",
  bgNavy: "#08141a",
  surface: "rgba(11, 22, 24, 0.94)",
  surfaceAlt: "rgba(15, 29, 28, 0.92)",
  surfaceSolid: "#0b1618",
  emerald: "#10b981",
  emeraldDark: "#064e3b",
  emeraldBright: "#34d399",
  gold: "#fbbf24",
  goldMuted: "#d97706",
  textPrimary: "#f8fafc",
  textSecondary: "#cbd5e1",
  textMuted: "#94a3b8",
  borderEmerald: "rgba(16, 185, 129, 0.25)",
  borderGold: "rgba(251, 191, 36, 0.35)",
  borderSubtle: "rgba(148, 163, 184, 0.16)",
} as const;

export const FONTS = {
  serif: '"Instrument Serif", Georgia, "Times New Roman", serif',
  sans: '"Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif',
  mono: '"JetBrains Mono", Consolas, "Courier New", monospace',
  arabic: '"Amiri", "Traditional Arabic", Georgia, serif',
} as const;

export interface ParticleSpec {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  speed: number;
  isGold: boolean;
  phase: number;
  opacity: number;
}

export const PARTICLES: ParticleSpec[] = Array.from({ length: 32 }, (_, i) => {
  const xPct = (i * 37 + 13) % 100;
  const yPct = (i * 53 + 29) % 100;
  const size = 2.5 + ((i * 19) % 5);
  const speed = 0.25 + ((i * 11) % 7) * 0.08;
  const isGold = i % 4 === 0;
  const phase = (i * 41) % 360;
  const opacity = 0.18 + ((i * 17) % 5) * 0.09;
  return {
    id: i,
    xPct,
    yPct,
    size,
    speed,
    isGold,
    phase,
    opacity,
  };
});

export interface SceneTiming {
  id: string;
  label: string;
  shortLabel: string;
  from: number;
  durationInFrames: number;
}

export const VERTICAL_TIMINGS: SceneTiming[] = [
  { id: "intro", label: "01 Intro", shortLabel: "01", from: 0, durationInFrames: 240 },
  { id: "haflah", label: "02 Haflah P3TQ", shortLabel: "02", from: 240, durationInFrames: 300 },
  { id: "alawna", label: "03 A'lawna", shortLabel: "03", from: 540, durationInFrames: 300 },
  { id: "dzaween", label: "04 Dzaween", shortLabel: "04", from: 840, durationInFrames: 300 },
  { id: "undangan", label: "05 Undangan", shortLabel: "05", from: 1140, durationInFrames: 360 },
  { id: "outro", label: "06 chamdan.site", shortLabel: "06", from: 1500, durationInFrames: 300 },
];

export const LANDSCAPE_TIMINGS: SceneTiming[] = [
  { id: "intro", label: "01 Intro", shortLabel: "01", from: 0, durationInFrames: 300 },
  { id: "haflah", label: "02 Haflah P3TQ", shortLabel: "02", from: 300, durationInFrames: 360 },
  { id: "alawna", label: "03 A'lawna", shortLabel: "03", from: 660, durationInFrames: 360 },
  { id: "dzaween", label: "04 Dzaween", shortLabel: "04", from: 1020, durationInFrames: 360 },
  { id: "undangan", label: "05 Undangan", shortLabel: "05", from: 1380, durationInFrames: 270 },
  { id: "outro", label: "06 chamdan.site", shortLabel: "06", from: 1650, durationInFrames: 150 },
];
