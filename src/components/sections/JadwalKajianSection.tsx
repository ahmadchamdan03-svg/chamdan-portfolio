"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Schedule } from "@/types/database";
import {
  CalendarDays,
  Clock,
  MapPin,
  BookOpen,
  User,
  Copy,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";

interface JadwalKajianSectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function JadwalKajianSection({
  lang = "ID",
}: JadwalKajianSectionProps) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSchedules() {
      try {
        setLoading(true);
        setError(null);
        const { data, error: err } = await supabase
          .from("schedules")
          .select("*")
          .order("created_at", { ascending: false });

        if (err) throw err;
        if (data) setSchedules(data);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal memuat jadwal kajian dari Supabase";
        setError(msg);
      } finally {
        setLoading(false);
      }
    }

    fetchSchedules();
  }, []);

  const categories = [
    { id: "all", label: lang === "ID" ? "Semua Jadwal" : "All Schedules" },
    ...Array.from(new Set(schedules.map((s) => s.category).filter(Boolean))).map(
      (cat) => ({ id: cat, label: cat })
    ),
  ];

  const filteredJadwal =
    filterCategory === "all"
      ? schedules
      : schedules.filter(
          (item) => item.category?.toLowerCase() === filterCategory.toLowerCase()
        );

  const handleCopySchedule = (item: Schedule) => {
    const text = `${item.title}\nKategori: ${item.category}\nWaktu: ${item.date}, ${item.time}\nTempat: ${item.location}\nPengampu: ${item.speaker || "Ahmad Chamdan Yuwafin"}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <section
      id="schedule"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-paper)] text-[var(--ink)] overflow-hidden border-b-2 border-[var(--border-ink)]"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[var(--petrol)] text-[#FFFDF8] border-2 border-[var(--border-ink)] shadow-[2px_2px_0_var(--border-ink)] text-xs font-mono font-bold tracking-wider uppercase mb-4">
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === "ID" ? "10 / Agenda & Jadwal Kajian" : "10 / Teaching & Study Schedule"}
              </span>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[var(--ink)] tracking-tight">
              {lang === "ID"
                ? "Jadwal Kajian Turats & Mentoring Santri"
                : "Weekly Teaching & Mentorship Schedule"}
            </h2>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-3 text-[var(--ink-muted)] text-xs sm:text-sm leading-relaxed">
              {lang === "ID"
                ? "Halaqah keilmuan berkala yang diampu oleh Ahmad Chamdan Yuwafin di lingkungan Ma'had Aly Lirboyo, P3TQ, serta sesi coding Santri Developer."
                : "Regular teaching sessions and knowledge circles hosted by Ahmad Chamdan Yuwafin across Ma'had Aly Lirboyo and developer bootcamps."}
            </p>
          </Reveal>
        </div>

        {/* Index Filter Tabs */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setFilterCategory(tab.id)}
                className={`px-4 py-2 text-xs font-mono font-bold border-2 border-[var(--border-ink)] transition-all ${
                  filterCategory === tab.id
                    ? "bg-[#F2D68F] text-[#241A15] shadow-[3px_3px_0_var(--border-ink)]"
                    : "bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-band)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 text-[var(--ink-muted)]">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--terra)] mb-3" aria-hidden="true" />
            <p className="text-xs font-mono">Memuat agenda kajian dari database...</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] text-xs max-w-md mx-auto flex items-center gap-2.5 my-8 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && filteredJadwal.length === 0 && (
          <div className="text-center py-16 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-[var(--ink-muted)]">
            <p className="text-xs font-mono">
              Belum ada agenda kajian yang terdaftar untuk kategori ini.
            </p>
          </div>
        )}

        {!loading && !error && filteredJadwal.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredJadwal.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <div className="p-6 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-[var(--terra)] font-bold">
                      <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.date}</span>
                    </div>

                    <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
                      {item.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-serif font-bold text-[var(--ink)] mb-1">
                      {item.title}
                    </h3>
                    {item.description && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--ochre)] italic font-serif font-semibold">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.description}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 pt-3 border-t-2 border-dashed border-[var(--border-ink)]/40 text-xs text-[var(--ink-muted)] font-medium">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" aria-hidden="true" />
                      <span>{item.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" aria-hidden="true" />
                      <span>{item.location}</span>
                    </div>
                    {item.speaker && (
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" aria-hidden="true" />
                        <span>{item.speaker}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleCopySchedule(item)}
                      className="w-full py-2.5 px-3 retro-btn-outline text-xs font-mono font-bold flex items-center justify-center gap-1.5"
                    >
                      {copiedId === item.id ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                          <span className="text-[var(--terra)]">Jadwal Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin Detail Jadwal</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
