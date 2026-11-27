"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { Experience } from "@/types/database";
import { Calendar, AlertCircle, Loader2 } from "lucide-react";

interface ExperienceSectionProps {
  lang?: "ID" | "EN" | "AR";
}

function TimelineCard({ item }: { item: Experience }) {
  return (
    <motion.div
      initial={{ opacity: 0.4, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.35 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative flex items-center gap-4 sm:gap-6 group"
    >
      {/* Square Archival Node */}
      <div className="relative z-10 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 bg-[#F2D68F] border-2 border-[#241A15] shadow-[2px_2px_0_#241A15] shrink-0">
        <span className="w-3 h-3 bg-[var(--terra)] border border-[#241A15]" />
      </div>

      {/* Ledger Entry Card */}
      <div className="flex-1 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] px-5 py-4 sm:px-6 sm:py-5 shadow-[4px_4px_0_var(--border-ink)] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[6px_6px_0_var(--border-ink)] transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-base sm:text-lg md:text-xl font-serif font-bold text-[var(--ink)] group-hover:text-[var(--terra)] transition-colors">
          {item.organization}
        </h3>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-ticket)] border-2 border-dashed border-[var(--border-ink)] text-[var(--ink)] text-xs font-mono font-bold self-start sm:self-auto shrink-0">
          <Calendar className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
          <span>{item.period}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function ExperienceSection({ lang = "ID" }: ExperienceSectionProps) {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 65%", "end 75%"],
  });

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 25,
    restDelta: 0.001,
  });

  useEffect(() => {
    async function fetchExperiences() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from("experience")
          .select("*")
          .order("sort_order", { ascending: true });

        if (err) {
          throw err;
        }

        if (data) {
          const sorted = [...data].sort((a, b) => {
            if (
              a.sort_order !== undefined &&
              b.sort_order !== undefined &&
              a.sort_order !== null &&
              b.sort_order !== null
            ) {
              return a.sort_order - b.sort_order;
            }
            const getYear = (p: string) => {
              if (p.includes("Sekarang") || p.includes("Present")) return 2099;
              const matches = p.match(/\d{4}/g);
              return matches ? parseInt(matches[matches.length - 1], 10) : 0;
            };
            return getYear(b.period) - getYear(a.period);
          });
          setExperiences(sorted);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Gagal memuat data pengalaman dari Supabase";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchExperiences();
  }, []);

  return (
    <section
      id="experience"
      ref={containerRef}
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-paper)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-14 border-b-2 border-[var(--border-ink)] pb-6">
          <div>
            <span className="inline-block mb-2 px-2.5 py-0.5 bg-[var(--bg-ticket)] border border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-widest text-[var(--ink)]">
              08 / KHIDMAH &amp; AMANAH
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight">
              {lang === "ID" ? (
                <>
                  Pengalaman <span className="text-[var(--terra)] italic">&amp; Pengabdian</span>
                </>
              ) : (
                <>
                  Experience <span className="text-[var(--terra)] italic">&amp; Service</span>
                </>
              )}
            </h2>
          </div>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--ink-muted)]">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--terra)] mb-3" aria-hidden="true" />
            <p className="text-sm font-mono">Menghubungkan ke database Supabase...</p>
          </div>
        )}

        {error && (
          <div className="p-6 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] flex items-start gap-3 my-8">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold font-mono text-sm">Gagal memuat data dari Supabase</p>
              <p className="text-xs mt-1">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && experiences.length === 0 && (
          <div className="text-center py-16 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-[var(--ink-muted)]">
            <p className="text-sm font-mono">Belum ada data pengalaman di database Supabase.</p>
          </div>
        )}

        {!loading && !error && experiences.length > 0 && (
          <div className="relative">
            {/* Static Sepia Timeline Track */}
            <div className="absolute left-5 sm:left-6 top-6 bottom-6 w-0.5 bg-[var(--border-ink)]/30 -translate-x-1/2" />

            {/* Terracotta Scroll Indicator */}
            <motion.div
              style={{ scaleY }}
              className="absolute left-5 sm:left-6 top-6 bottom-6 w-1 origin-top -translate-x-1/2 bg-[var(--terra)] z-0"
            />

            <div className="space-y-6">
              {experiences.map((item) => (
                <TimelineCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
