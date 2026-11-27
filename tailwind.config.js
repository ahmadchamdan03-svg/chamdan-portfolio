/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        retro: {
          paper: "var(--bg-paper)",
          card: "var(--bg-card)",
          band: "var(--bg-band)",
          ticket: "var(--bg-ticket)",
          ink: "var(--ink)",
          muted: "var(--ink-muted)",
          terra: "var(--terra)",
          alert: "var(--alert)",
          "alert-tint": "var(--alert-tint)",
          mustard: "var(--mustard)",
          "mustard-mid": "var(--mustard-mid)",
          ochre: "var(--ochre)",
          petrol: "var(--petrol)",
          "petrol-tint": "var(--petrol-tint)",
          "petrol-ink": "var(--petrol-ink)",
          charcoal: "var(--charcoal)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        mono: ["var(--font-jetbrains-mono)", "Consolas", "monospace"],
        arabic: ["var(--font-amiri)", "Traditional Arabic", "serif"],
      },
      boxShadow: {
        retro: "4px 4px 0 var(--border-ink)",
        "retro-sm": "2px 2px 0 var(--border-ink)",
        "retro-lg": "6px 6px 0 var(--border-ink)",
      },
    },
  },
  plugins: [],
};
