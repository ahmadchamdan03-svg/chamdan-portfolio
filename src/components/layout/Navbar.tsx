"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Settings,
  Lock,
} from "lucide-react";
import { useTheme } from "next-themes";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import AmbientAudio from "@/components/ui/AmbientAudio";
import { triggerHaptic } from "@/components/providers/PWAProvider";

interface NavbarProps {
  currentLang?: "ID" | "EN" | "AR";
  onSelectLang?: (lang: "ID" | "EN" | "AR") => void;
  onToggleLang?: () => void;
  onOpenSearch?: () => void;
}

export default function Navbar({
  currentLang = "ID",
  onSelectLang,
  onToggleLang,
  onOpenSearch,
}: NavbarProps) {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest <= 50) {
      setIsVisible(true);
    } else if (latest > lastScrollY && latest > 100) {
      setIsVisible(false);
      setSettingsOpen(false);
      setMobileMenuOpen(false);
    } else if (latest < lastScrollY) {
      setIsVisible(true);
    }
    setLastScrollY(latest);
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    if (settingsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [settingsOpen]);

  const navItems = [
    { id: "home", labelID: "Beranda", labelEN: "Home", labelAR: "الرئيسية" },
    { id: "about", labelID: "Profil", labelEN: "About", labelAR: "نبذة" },
    { id: "skills", labelID: "Keahlian", labelEN: "Skills", labelAR: "المهارات" },
    { id: "projects", labelID: "Karya", labelEN: "Projects", labelAR: "الأعمال" },
    { id: "schedule", labelID: "Jadwal", labelEN: "Schedule", labelAR: "الجدول" },
    { id: "services", labelID: "Layanan", labelEN: "Services", labelAR: "الخدمات" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map((item) => document.getElementById(item.id));
      const scrollPos = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec && sec.offsetTop <= scrollPos) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const triggerSearch = () => {
    triggerHaptic(15);
    setSettingsOpen(false);
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      const event = new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        bubbles: true,
      });
      document.dispatchEvent(event);
    }
  };

  const toggleTheme = () => {
    triggerHaptic(15);
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLangSelect = (newLang: "ID" | "EN" | "AR") => {
    triggerHaptic(15);
    if (onSelectLang) {
      onSelectLang(newLang);
    } else if (onToggleLang) {
      onToggleLang();
    }
    if (typeof document !== "undefined") {
      if (newLang === "AR") {
        document.documentElement.dir = "rtl";
        document.documentElement.lang = "ar";
      } else {
        document.documentElement.dir = "ltr";
        document.documentElement.lang = newLang.toLowerCase();
      }
    }
  };

  const getLabel = (item: (typeof navItems)[0]) => {
    if (currentLang === "AR") return item.labelAR;
    if (currentLang === "EN") return item.labelEN;
    return item.labelID;
  };

  return (
    <>
      {/* Top Folio Editorial Navbar */}
      <motion.nav
        animate={isVisible ? "visible" : "hidden"}
        variants={{
          visible: { y: 0, opacity: 1 },
          hidden: { y: "-150%", opacity: 0 },
        }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="fixed top-3 inset-x-3 md:max-w-6xl mx-auto bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] px-4 md:px-6 py-2.5 flex items-center justify-between z-[100]"
        aria-label="Navigasi Utama Portofolio"
      >
        {/* Left: Brand Seal Emblem */}
        <Link
          href="#home"
          className="flex-shrink-0 flex items-center gap-2.5 group"
          aria-label="Ahmad Chamdan Yuwafin : Kembali ke Beranda"
        >
          <span className="w-10 h-10 rounded-full overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] shadow-[2px_2px_0_var(--border-ink)] group-hover:-translate-y-0.5 transition-transform">
            <Image
              src="/images/logo.png"
              width={40}
              height={40}
              alt="Logo Chamdan"
              className="w-full h-full object-cover"
              priority
            />
          </span>
          <span className="hidden lg:flex flex-col leading-none">
            <span className="font-serif font-bold text-sm text-[var(--ink)] tracking-tight">
              CHAMDAN
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)] mt-0.5">
              Khadimul Ilmi
            </span>
          </span>
        </Link>

        {/* Center: Desktop Archival Index Tabs */}
        <div className="hidden md:flex items-center gap-1.5 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`px-3.5 py-1.5 transition-all duration-150 font-mono text-xs uppercase tracking-wider ${
                  isActive
                    ? "bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-bold shadow-[2px_2px_0_#241A15]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-band)] border-2 border-transparent"
                }`}
              >
                {getLabel(item)}
              </a>
            );
          })}
        </div>

        {/* Right: Contact Stamp, Settings, & Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0" ref={dropdownRef}>
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 retro-btn-terra text-xs font-mono font-bold uppercase tracking-wider"
          >
            <span>
              {currentLang === "AR"
                ? "تواصل معي"
                : currentLang === "EN"
                ? "Contact Me"
                : "Hubungi Saya"}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={`flex items-center justify-center w-10 h-10 border-2 border-[var(--border-ink)] transition-all shadow-[2px_2px_0_var(--border-ink)] ${
              settingsOpen
                ? "bg-[#F2D68F] text-[#241A15]"
                : "bg-[var(--bg-band)] text-[var(--ink)] hover:bg-[var(--bg-paper)]"
            }`}
            aria-label="Pengaturan, Bahasa, Tema & Menu Cepat"
            aria-expanded={settingsOpen}
            title="Pengaturan & Preferensi"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 bg-[var(--bg-band)] text-[var(--ink)] border-2 border-[var(--border-ink)] shadow-[2px_2px_0_var(--border-ink)]"
            aria-label={mobileMenuOpen ? "Tutup Menu Navigasi" : "Buka Menu Navigasi"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Settings Ledger Popover */}
          {settingsOpen && (
            <div className="absolute right-0 top-14 z-50 w-68 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-4 shadow-[6px_6px_0_var(--border-ink)] text-[var(--ink)] flex flex-col gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)] block mb-2">
                  Bahasa / Language
                </span>
                <div className="grid grid-cols-3 gap-1.5 bg-[var(--bg-band)] p-1 border-2 border-[var(--border-ink)]">
                  {(["ID", "EN", "AR"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => handleLangSelect(l)}
                      className={`py-1.5 text-xs font-mono font-bold transition-all ${
                        currentLang === l
                          ? "bg-[var(--terra)] text-[#FFFDF8] border border-[var(--border-ink)]"
                          : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-card)]"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t-2 border-[var(--border-ink)]/20 flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Mode Kertas / Tinta
                </span>
                {mounted && (
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-band)] hover:bg-[#F2D68F] hover:text-[#241A15] text-xs font-mono font-bold text-[var(--ink)] border-2 border-[var(--border-ink)] transition-colors"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Gelap</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Krem</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Audio Ambien
                </span>
                <AmbientAudio />
              </div>

              <button
                type="button"
                onClick={triggerSearch}
                className="w-full flex items-center justify-between px-3 py-2 bg-[var(--bg-band)] hover:bg-[#F2D68F] hover:text-[#241A15] border-2 border-[var(--border-ink)] text-xs font-semibold transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                  <span>Cari Cepat</span>
                </span>
                <span className="font-mono text-[10px] font-bold bg-[var(--bg-card)] text-[var(--ink)] px-1.5 py-0.5 border border-[var(--border-ink)]">
                  Cmd K
                </span>
              </button>

              <Link
                href="/login"
                onClick={() => setSettingsOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2 retro-btn-petrol text-xs font-mono font-bold uppercase tracking-wider"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin Login</span>
              </Link>
            </div>
          )}
        </div>
      </motion.nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-3 top-20 z-[100] bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-4 shadow-[6px_6px_0_var(--border-ink)] flex flex-col gap-2 md:hidden">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-4 py-3 text-sm font-mono uppercase tracking-wider border-2 transition-colors ${
                activeSection === item.id
                  ? "bg-[#F2D68F] text-[#241A15] border-[#241A15] font-bold"
                  : "bg-[var(--bg-band)] text-[var(--ink)] border-transparent hover:border-[var(--border-ink)]"
              }`}
            >
              {getLabel(item)}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 px-4 py-3 retro-btn-terra font-mono font-bold text-xs uppercase tracking-wider"
          >
            <span>
              {currentLang === "AR"
                ? "تواصل معي"
                : currentLang === "EN"
                ? "Contact Me"
                : "Hubungi Saya"}
            </span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  );
}
