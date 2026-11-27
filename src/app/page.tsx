"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import SkillsSection from "@/components/sections/SkillsSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import WritingsSection from "@/components/sections/WritingsSection";
import ServicesSection from "@/components/sections/ServicesSection";
import JadwalKajianSection from "@/components/sections/JadwalKajianSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import EducationSection from "@/components/sections/EducationSection";
import ContactSection from "@/components/sections/ContactSection";
import Footer from "@/components/layout/Footer";
import CursorTrail from "@/components/ui/CursorTrail";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import IntroLoader from "@/components/ui/IntroLoader";
import EasterEgg from "@/components/ui/EasterEgg";
import CookieBanner from "@/components/ui/CookieBanner";

const GallerySection = dynamic(
  () => import("@/components/sections/GallerySection"),
  {
    ssr: false,
    loading: () => (
      <div className="py-24 bg-[var(--bg-ticket)] border-y-2 border-[var(--border-ink)] flex flex-col items-center justify-center min-h-[460px] text-[var(--ink-muted)]">
        <div className="w-10 h-10 rounded-none border-2 border-[var(--border-ink)] border-t-[var(--terra)] animate-spin mb-3" />
        <span className="text-xs font-mono font-bold uppercase tracking-wider">
          Memuat arsip galeri 3D...
        </span>
      </div>
    ),
  }
);

const AIChatWidget = dynamic(() => import("@/components/ui/AIChatWidget"), {
  ssr: false,
});

const CommandPalette = dynamic(() => import("@/components/ui/CommandPalette"), {
  ssr: false,
});

export default function Home() {
  const [lang, setLang] = useState<"ID" | "EN" | "AR">("ID");
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleLang = () => {
    setLang((prev) => (prev === "ID" ? "EN" : prev === "EN" ? "AR" : "ID"));
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--bg-paper)] text-[var(--ink)] transition-colors">
      <IntroLoader />
      <CursorTrail />
      <WhatsAppButton />
      <AIChatWidget />
      <CommandPalette isOpen={searchOpen} setIsOpen={setSearchOpen} />
      <EasterEgg />

      <Navbar
        currentLang={lang}
        onSelectLang={setLang}
        onToggleLang={toggleLang}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-grow">
        <HeroSection
          name="CHAMDAN"
          tagline="Seorang Santri, Khadimul Ilmi yang merajut khazanah dari turats hingga rekayasa AI-Driven Web."
          lang={lang}
        />
        <AboutSection lang={lang} />
        <SkillsSection lang={lang} />
        <ProjectsSection lang={lang} />
        <ServicesSection lang={lang} />
        <GallerySection lang={lang} />
        <WritingsSection lang={lang} />
        <TestimonialsSection lang={lang} />
        <ExperienceSection lang={lang} />
        <EducationSection lang={lang} />
        <JadwalKajianSection lang={lang} />
        <ContactSection lang={lang} />
      </main>

      <CookieBanner />
      <Footer lang={lang} />
    </div>
  );
}
