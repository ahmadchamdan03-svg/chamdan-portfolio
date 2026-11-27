"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Project } from "@/types/database";
import { ArrowUpRight, AlertCircle } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import Reveal from "@/components/ui/Reveal";

interface ProjectsSectionProps {
  lang?: "ID" | "EN" | "AR";
}

function parseTechStack(techStack: unknown): string[] {
  if (!techStack) return [];
  if (Array.isArray(techStack)) {
    return techStack
      .flatMap((item) => {
        if (typeof item === "string") {
          return item.includes(",") ? item.split(",").map((s) => s.trim()) : [item.trim()];
        }
        return [String(item)];
      })
      .filter(Boolean);
  }
  if (typeof techStack === "string") {
    const cleaned = techStack.replace(/^\{|\}$/g, "");
    return cleaned
      .split(",")
      .map((item) => item.replace(/^"|"$/g, "").trim())
      .filter(Boolean);
  }
  return [];
}

export default function ProjectsSection({ lang = "ID" }: ProjectsSectionProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: true });

        if (err) {
          throw err;
        }

        if (data) {
          setProjects(data);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal memuat proyek dari Supabase";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  return (
    <section
      id="projects"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-paper)] border-b-2 border-[var(--border-ink)]"
    >
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-14 border-b-2 border-[var(--border-ink)] pb-6">
            <div>
              <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-xs uppercase tracking-widest">
                03 / REKAMAN STUDI KASUS
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight italic">
                {lang === "ID" ? "Karya" : "Works"}
              </h2>
            </div>

            <p className="mt-3 sm:mt-0 text-sm text-[var(--ink-muted)] font-medium max-w-md">
              {lang === "ID"
                ? "Implementasi nyata arsitektur full-stack, tata kelola akses pesantren, dan otomatisasi operasional."
                : "Real-world implementations of full-stack web architecture, event gate governance, and operational automation."}
            </p>
          </div>
        </Reveal>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] p-6"
              >
                <Skeleton className="w-full aspect-[16/10] mb-6" />
                <div className="flex gap-2 mb-4">
                  <Skeleton className="w-20 h-6" />
                  <Skeleton className="w-24 h-6" />
                </div>
                <Skeleton className="w-3/4 h-8 mb-3" />
                <Skeleton className="w-full h-4 mb-2" />
                <Skeleton className="w-5/6 h-4 mb-6" />
              </div>
            ))}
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

        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-16 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-[var(--ink-muted)]">
            <p className="text-sm font-mono">Belum ada data proyek di database Supabase.</p>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <Link
                  href={`/projects/${item.id}`}
                  aria-label={`Lihat studi kasus lengkap proyek: ${item.title}`}
                  className="group relative flex flex-col justify-between bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--border-ink)] transition-all duration-150 h-full"
                >
                  {/* Image Preview Container */}
                  <div className="relative w-full aspect-[16/10] bg-[var(--bg-band)] overflow-hidden border-b-2 border-[var(--border-ink)]">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={`Tangkapan layar dan antarmuka sistem studi kasus: ${item.title}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[var(--ink-muted)] font-mono font-bold text-xs">
                        [DOKUMENTASI PROYEK]
                      </div>
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-mono font-bold text-[11px] uppercase shadow-[2px_2px_0_#241A15]">
                      ARSIP 0{idx + 1}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-6 sm:p-8 flex flex-col flex-grow justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        {parseTechStack(item.tech_stack).map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <h3 className="text-xl sm:text-2xl font-serif font-bold text-[var(--ink)] mb-3 group-hover:text-[var(--terra)] transition-colors leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-sm text-[var(--ink-muted)] leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t-2 border-dashed border-[var(--border-ink)]/50 flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[var(--terra)]">
                      <span>Studi Kasus Lengkap</span>
                      <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        <span>Buka Berkas</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
