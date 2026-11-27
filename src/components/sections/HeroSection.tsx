"use client";

import PixelReveal from "./PixelReveal";

interface HeroSectionProps {
  name?: string;
  tagline?: string;
  lang?: "ID" | "EN" | "AR";
}

export default function HeroSection({
  name = "CHAMDAN",
  lang = "ID",
}: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative w-full min-h-[92vh] flex flex-col justify-between pt-28 sm:pt-32 pb-6 px-4 sm:px-8 overflow-hidden bg-[var(--bg-paper)] border-b-2 border-[var(--border-ink)] transition-colors"
    >
      {/* Retro Ben-Day Halftone Corner & Print Registration Marks */}
      <div
        aria-hidden="true"
        className="halftone-corner absolute top-16 left-0 w-64 h-64 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="halftone-corner absolute bottom-0 right-0 w-64 h-64 rotate-180 pointer-events-none"
      />

      {/* Top Layer: Editorial Folio Header */}
      <div className="relative z-20 w-full max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start gap-8 md:gap-4">
        {/* Left Column: Authentic Title Narrative */}
        <div className="max-w-md sm:max-w-lg bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--border-ink)] p-5 sm:p-6 relative">
          <div
            aria-hidden="true"
            className="tape-strip w-28 h-5 absolute -top-3 left-6 -rotate-2"
          />

          <div className="inline-block mb-3 px-2.5 py-1 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] font-mono font-bold text-[11px] uppercase tracking-widest text-[var(--ink)]">
            FOLIO NO. 01 • LIRBOYO ARCHIVE
          </div>

          <h1 className="font-sans text-xl sm:text-2xl md:text-3xl leading-snug tracking-tight text-[var(--ink)] font-medium">
            <span className="font-serif font-bold text-[var(--terra)]">
              Seorang Santri
            </span>
            <span className="text-[var(--ink-muted)]">, </span>
            <span className="font-bold text-[var(--ink)]">Khadimul Ilmi</span>{" "}
            <span className="text-[var(--ink-muted)]">
              {lang === "ID"
                ? "yang merajut khazanah dari turats hingga rekayasa"
                : "bridging classical turats to modern engineering:"}
            </span>{" "}
            <span className="inline-block px-1.5 bg-[#F2D68F] text-[#241A15] border-b-2 border-[#241A15] font-bold">
              AI-Driven Web
            </span>
            <span className="text-[var(--ink-muted)]">.</span>
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-[var(--ink-muted)] font-medium leading-relaxed max-w-sm">
            {lang === "ID"
              ? "Dari kajian Fikih & Ushul Fikih hingga otomasi sistem."
              : "From Islamic jurisprudence (Fikih) to system automation."}
          </p>
        </div>

        <div className="hidden md:block flex-1" />

        {/* Right Column: Authentic Arabic Calligraphy "خادم العلم" */}
        <div className="flex items-center gap-3 sm:gap-4 self-end md:self-start shrink-0 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] px-4 py-3">
          <div className="flex flex-col items-center">
            <span className="w-0.5 h-5 sm:h-6 bg-[var(--terra)] mb-1.5" />
            <div
              lang="ar"
              dir="rtl"
              className="font-arabic text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--terra)] tracking-wider select-none leading-loose [writing-mode:vertical-rl]"
            >
              خادم العلم
            </div>
            <span className="w-0.5 h-5 sm:h-6 bg-[var(--terra)] mt-1.5" />
          </div>

          <div className="flex flex-col text-right font-mono tracking-widest uppercase text-[var(--ink)]">
            <span className="block text-xs font-bold leading-tight text-[var(--ink-muted)]">
              Khadim
            </span>
            <span className="block text-xs font-bold text-[var(--ink)] leading-tight mt-1">
              Al-Ilmi
            </span>
          </div>
        </div>
      </div>

      {/* Center Layer: Interactive Pixel Reveal Portrait */}
      <div className="relative z-10 w-full flex justify-center items-center mt-6 sm:mt-4 md:mt-2 mb-[-2rem] sm:mb-[-3rem] md:mb-[-4rem]">
        <PixelReveal
          jacketSrc="/images/hero/anime-front.png"
          blueshirtSrc="/images/hero/real-back.png"
          alt="Ahmad Chamdan Yuwafin"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-2 left-0 right-0 h-28 bg-gradient-to-t from-[var(--bg-paper)] via-[var(--bg-paper)]/90 to-transparent pointer-events-none z-20 translate-y-[1px]"
        />
      </div>

      {/* Bottom Layer: Archival Editorial Masthead "CHAMDAN" */}
      <div className="relative z-30 w-full text-center pointer-events-none mt-auto">
        <h2 className="font-serif font-bold text-[15vw] sm:text-[16vw] md:text-[17vw] leading-[0.8] tracking-tight uppercase select-none text-[var(--ink)] drop-shadow-[4px_4px_0_var(--bg-card)]">
          {name}
        </h2>
      </div>
    </section>
  );
}
