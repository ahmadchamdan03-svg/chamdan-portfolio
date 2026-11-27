"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Writing } from "@/types/database";
import { Calendar, ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Skeleton from "@/components/ui/Skeleton";

interface WritingsSectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function WritingsSection({ lang = "ID" }: WritingsSectionProps) {
  const [writings, setWritings] = useState<Writing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWritings() {
      try {
        const { data, error } = await supabase
          .from("writings")
          .select("*")
          .order("date", { ascending: false });

        if (!error && data && data.length > 0) {
          setWritings(data);
        } else {
          setWritings([
            {
              id: "1",
              title: "Rekonstruksi Nalar Fikih di Era Kecerdasan Artifisial",
              category: "Risalah Fikih",
              description:
                "Telaah epistemologis metodologi ushul fikih dalam merespons otomasi penalaran dan model generatif modern.",
              date: "2026",
              slug: "rekonstruksi-nalar-fikih-era-ai",
              created_at: new Date().toISOString(),
            },
            {
              id: "2",
              title: "Metodologi Bahtsul Masail: Dialektika Nash dan Konteks Modern",
              category: "Kajian Kontemporer",
              description:
                "Mekanisme istinbath hukum komparatif mazhab dalam tradisi intelektual Ma'had Aly Lirboyo.",
              date: "2025",
              slug: "metodologi-bahtsul-masail-dialektika-nash",
              created_at: new Date().toISOString(),
            },
            {
              id: "3",
              title: "Integrasi Turats Klasik dan Rekayasa Perangkat Lunak Modern",
              category: "Opini Ilmiah",
              description:
                "Sintesis komputasi terdistribusi dengan ketelitian takhrij dan kaidah verifikasi sanad khazanah Islam.",
              date: "2024",
              slug: "integrasi-turats-klasik-rekayasa-perangkat-lunak",
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } catch (err) {
        console.error("Writings fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchWritings();
  }, []);

  return (
    <section
      id="writings"
      className="py-24 sm:py-28 bg-[var(--bg-paper)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 border-b-2 border-[var(--border-ink)] pb-6 gap-4">
            <div className="max-w-xl">
              <span className="inline-block mb-2 px-2.5 py-0.5 bg-[var(--bg-ticket)] border border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-widest text-[var(--ink)]">
                06 / RISALAH &amp; CATATAN ILMIAH
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight">
                {lang === "ID" ? "Karya Tulis & Pemikiran" : "Publications & Essays"}
              </h2>
            </div>
            <p className="text-sm text-[var(--ink-muted)] font-medium max-w-md">
              {lang === "ID"
                ? "Manuskrip risalah fikih kontemporer, bahtsul masail, dan esai arsitektur sistem."
                : "Contemporary jurisprudence manuscripts, bahtsul masail notes, and systems essays."}
            </p>
          </div>
        </Reveal>

        <div className="space-y-5">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="p-6 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-grow">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-3/4 h-6" />
                  <Skeleton className="w-5/6 h-4" />
                </div>
                <Skeleton className="w-32 h-10" />
              </div>
            ))
          ) : (
            writings.map((item, index) => {
              const articleHref = item.slug ? `/writings/${item.slug}` : item.link || "#";
              return (
                <Reveal key={item.id} delay={index * 0.08}>
                  <Link
                    href={articleHref}
                    className="group block p-6 sm:p-8 bg-[var(--bg-card)] hover:bg-[var(--bg-band)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--border-ink)] transition-all duration-150"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-3 flex-grow">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="px-2.5 py-0.5 text-[11px] font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
                            {item.category}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--ink-muted)]">
                            <Calendar className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                            {item.date}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)] group-hover:text-[var(--terra)] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed max-w-3xl">
                          {item.description}
                        </p>
                      </div>

                      <div className="shrink-0 inline-flex items-center gap-2 px-4 py-2 retro-btn-terra text-xs font-mono font-bold uppercase tracking-wider self-start md:self-center">
                        <span>{lang === "ID" ? "Baca Risalah" : "Read Treatise"}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
