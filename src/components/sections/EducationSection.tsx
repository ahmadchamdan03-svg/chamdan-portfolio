"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Education } from "@/types/database";
import { GraduationCap, Calendar, AlertCircle, Loader2 } from "lucide-react";

interface EducationSectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function EducationSection({ lang = "ID" }: EducationSectionProps) {
  const [educations, setEducations] = useState<Education[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEducation() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from("education")
          .select("*")
          .order("created_at", { ascending: true });

        if (err) {
          throw err;
        }

        if (data) {
          setEducations(data);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Gagal memuat data pendidikan dari Supabase";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchEducation();
  }, []);

  return (
    <section
      id="education"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-band)] border-b-2 border-[var(--border-ink)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 border-b-2 border-[var(--border-ink)] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-xs font-bold uppercase tracking-widest text-[var(--ink)] mb-3 font-mono shadow-[2px_2px_0_var(--border-ink)]">
              <GraduationCap className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
              <span>{lang === "ID" ? "09 / Riwayat Pendidikan" : "09 / Academic Background"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight">
              {lang === "ID" ? (
                <>
                  Pendidikan <span className="text-[var(--terra)] italic">&amp; Kesarjanaan</span>
                </>
              ) : (
                <>
                  Education <span className="text-[var(--terra)] italic">&amp; Studies</span>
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

        {!loading && !error && educations.length === 0 && (
          <div className="text-center py-16 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-[var(--ink-muted)]">
            <p className="text-sm font-mono">Belum ada data pendidikan di database Supabase.</p>
          </div>
        )}

        {!loading && !error && educations.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {educations.map((item) => (
              <div
                key={item.id}
                className="group relative flex flex-col justify-between bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-6 shadow-[4px_4px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--border-ink)] transition-all duration-150"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold bg-[#F2D68F] text-[#241A15] border border-[#241A15]">
                      <Calendar className="w-3.5 h-3.5 text-[#8F2818]" aria-hidden="true" />
                      <span>{item.period}</span>
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)] group-hover:text-[var(--terra)] transition-colors leading-snug">
                    {item.institution}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
