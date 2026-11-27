"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Skill } from "@/types/database";
import { Wrench, BookOpen, Cpu, ShieldCheck, Zap, Users, Loader2 } from "lucide-react";

interface SkillsSectionProps {
  lang?: "ID" | "EN" | "AR";
}

const getCategoryIcon = (category: string) => {
  const cat = category.toLowerCase();
  if (cat.includes("turats") || cat.includes("pesantren")) {
    return <BookOpen className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />;
  }
  if (cat.includes("web") || cat.includes("frontend")) {
    return <Cpu className="w-5 h-5 text-[var(--petrol)]" aria-hidden="true" />;
  }
  if (cat.includes("backend") || cat.includes("database") || cat.includes("security")) {
    return <ShieldCheck className="w-5 h-5 text-[var(--ink)]" aria-hidden="true" />;
  }
  if (cat.includes("ai") || cat.includes("automation")) {
    return <Zap className="w-5 h-5 text-[var(--ochre)]" aria-hidden="true" />;
  }
  if (cat.includes("kepemimpinan") || cat.includes("manajemen")) {
    return <Users className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />;
  }
  return <Wrench className="w-5 h-5 text-[var(--ink)]" aria-hidden="true" />;
};

export default function SkillsSection({ lang = "ID" }: SkillsSectionProps) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSkills() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from("skills")
          .select("*")
          .order("created_at", { ascending: true });

        if (err) {
          throw err;
        }

        if (data && data.length > 0) {
          setSkills(data);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal memuat skills";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchSkills();
  }, []);

  return (
    <section
      id="skills"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-paper)] border-b-2 border-[var(--border-ink)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-14 border-b-2 border-[var(--border-ink)] pb-6">
          <div>
            <span className="inline-block mb-2 px-2.5 py-0.5 bg-[var(--bg-ticket)] border border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-widest text-[var(--ink)]">
              02 / INDEKS KOMPETENSI
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight italic">
              Skills
            </h2>
          </div>

          <p className="mt-3 sm:mt-0 text-sm text-[var(--ink-muted)] font-medium max-w-md">
            {lang === "ID"
              ? "Dari tradisi kajian kitab kuning klasik (Turats) hingga rekayasa perangkat lunak modern."
              : "From classical Islamic scholarship (Turats) to modern software engineering."}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--ink-muted)]">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--terra)] mb-3" aria-hidden="true" />
            <p className="text-sm font-mono">Memuat data keahlian dari Supabase...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-4 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] text-xs font-mono my-4">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && skills.length === 0 && (
          <div className="p-8 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-center text-sm text-[var(--ink-muted)]">
            Belum ada catatan keahlian di database.
          </div>
        )}

        {/* Archive Dossier Grid */}
        {!loading && skills.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[minmax(190px,auto)]">
            {skills.map((skill, index) => {
              let spanClass = "md:col-span-4 bg-[var(--bg-card)]";
              if (index === 0) {
                spanClass = "md:col-span-7 bg-[#FBF5EA] dark:bg-[#231A15]";
              } else if (index === 1) {
                spanClass = "md:col-span-5 bg-[var(--bg-band)]";
              }

              return (
                <div
                  key={skill.id}
                  className={`group relative p-6 sm:p-8 flex flex-col justify-between border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--border-ink)] transition-all duration-150 ${spanClass}`}
                >
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] flex items-center justify-center">
                        {getCategoryIcon(skill.category)}
                      </div>
                      <span className="px-2 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] text-xs font-mono font-bold tracking-wider">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)] group-hover:text-[var(--terra)] transition-colors">
                      {skill.category}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {skill.items?.map((item, itemIdx) => (
                      <span
                        key={itemIdx}
                        className="px-3 py-1 bg-[var(--bg-paper)] text-[var(--ink)] text-xs font-mono font-bold border border-[var(--border-ink)] shadow-[1px_1px_0_var(--border-ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
