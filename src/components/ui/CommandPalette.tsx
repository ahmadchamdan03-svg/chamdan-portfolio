"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Search,
  Compass,
  FolderGit2,
  GraduationCap,
  Briefcase,
  Layers,
  User,
  Mail,
  ExternalLink,
  BookOpen,
  Calculator,
} from "lucide-react";

interface SearchItem {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  isExternal?: boolean;
}

export default function CommandPalette({
  isOpen,
  setIsOpen,
}: {
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
}) {
  const [openInternal, setOpenInternal] = useState(false);
  const isControlled = typeof isOpen === "boolean";
  const open = isControlled ? isOpen : openInternal;
  const setOpen = isControlled ? setIsOpen || (() => {}) : setOpenInternal;

  const [projects, setProjects] = useState<SearchItem[]>([]);
  const [writings, setWritings] = useState<SearchItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, setOpen]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [projRes, writRes] = await Promise.all([
          supabase.from("projects").select("id, title, platform, domain"),
          supabase.from("writings").select("id, title, category, slug, link"),
        ]);

        if (projRes.data) {
          setProjects(
            projRes.data.map((p) => ({
              id: p.id,
              title: p.title,
              subtitle: p.platform || p.domain || "Case Study",
              url: `/projects/${p.id}`,
            }))
          );
        }

        if (writRes.data) {
          setWritings(
            writRes.data.map((w) => ({
              id: w.id,
              title: w.title,
              subtitle: w.category || "Risalah Ilmiah",
              url: w.slug ? `/writings/${w.slug}` : w.link || "#",
              isExternal: !w.slug && !!w.link,
            }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch search items:", err);
      }
    }
    fetchData();
  }, []);

  const navigateTo = (url: string, isExternal?: boolean) => {
    setOpen(false);
    if (isExternal) {
      window.open(url, "_blank");
    } else if (url.startsWith("#")) {
      const el = document.querySelector(url);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      router.push(url);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Katalog Pencarian Arsip"
      className="fixed inset-0 z-[200] flex items-start justify-center pt-24 sm:pt-32 p-4 bg-[#241A15]/75"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[8px_8px_0_var(--border-ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Universal Search" className="flex flex-col w-full">
          <div className="flex items-center px-4 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)]">
            <Search className="w-5 h-5 text-[var(--terra)] shrink-0 mr-3" aria-hidden="true" />
            <Command.Input
              placeholder="Cari proyek, risalah, atau navigasi... (Esc untuk tutup)"
              className="w-full py-4 bg-transparent text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none font-mono"
              autoFocus
            />
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--ink)] bg-[var(--bg-card)] border border-[var(--border-ink)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1 bg-[var(--bg-paper)]">
            <Command.Empty className="p-6 text-center text-sm font-mono text-[var(--ink-muted)]">
              Tidak ada arsip yang cocok dengan pencarian Anda.
            </Command.Empty>

            <Command.Group
              heading="Navigasi Halaman"
              className="px-2 py-1.5 text-[11px] font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider"
            >
              <Command.Item
                onSelect={() => navigateTo("#about")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <User className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Tentang Chamdan (Profil &amp; Filosofi)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("#skills")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <Layers className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Keahlian &amp; Teknologi</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("#projects")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <FolderGit2 className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Proyek Unggulan (Studi Kasus)</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("#experience")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <Briefcase className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Pengalaman &amp; Pengabdian</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("#education")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <GraduationCap className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Pendidikan &amp; Kesarjanaan</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("#contact")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <Mail className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
                <span>Kontak &amp; Kolaborasi</span>
              </Command.Item>
              <Command.Item
                onSelect={() => navigateTo("/tools/faraidh")}
                className="flex items-center gap-3 px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
              >
                <Calculator className="w-4 h-4 text-[var(--petrol)]" aria-hidden="true" />
                <span>Kalkulator Faraidh &amp; Zakat (Utilitas Syariah)</span>
              </Command.Item>
            </Command.Group>

            {projects.length > 0 && (
              <Command.Group
                heading="Proyek & Portofolio"
                className="px-2 py-1.5 text-[11px] font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider mt-2"
              >
                {projects.map((proj) => (
                  <Command.Item
                    key={proj.id}
                    onSelect={() => navigateTo(proj.url)}
                    className="flex items-center justify-between px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FolderGit2 className="w-4 h-4 text-[var(--ochre)]" aria-hidden="true" />
                      <div>
                        <div className="font-semibold">{proj.title}</div>
                        {proj.subtitle && (
                          <div className="text-xs text-[var(--ink-muted)] font-mono">
                            {proj.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold">Detail &rarr;</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {writings.length > 0 && (
              <Command.Group
                heading="Risalah & Karya Tulis"
                className="px-2 py-1.5 text-[11px] font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider mt-2"
              >
                {writings.map((w) => (
                  <Command.Item
                    key={w.id}
                    onSelect={() => navigateTo(w.url, w.isExternal)}
                    className="flex items-center justify-between px-3 py-2 text-sm text-[var(--ink)] cursor-pointer hover:bg-[#F2D68F] hover:text-[#241A15] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-[var(--petrol)]" aria-hidden="true" />
                      <div>
                        <div className="font-semibold">{w.title}</div>
                        {w.subtitle && (
                          <div className="text-xs text-[var(--ink-muted)] font-mono">
                            {w.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold flex items-center gap-1">
                      {w.isExternal ? (
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        "Baca \u2192"
                      )}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>

          <div className="px-4 py-2.5 bg-[var(--bg-band)] border-t-2 border-[var(--border-ink)] flex items-center justify-between text-[11px] font-mono text-[var(--ink-muted)]">
            <span>Gunakan panah untuk navigasi, Enter untuk memilih</span>
            <span className="flex items-center gap-1 font-bold text-[var(--ink)]">
              <span>Katalog Arsip</span>
              <Compass className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
            </span>
          </div>
        </Command>
      </div>
    </div>
  );
}
