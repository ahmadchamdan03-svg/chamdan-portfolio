"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/types/database";

interface AboutSectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function AboutSection({ lang = "ID" }: AboutSectionProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: err } = await supabase
          .from("profile")
          .select("*")
          .limit(1)
          .single();

        if (err) {
          throw err;
        }

        if (data) {
          setProfile(data);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal memuat profil";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  return (
    <section
      id="about"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-band)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="h-10 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] w-3/4" />
              <div className="h-6 bg-[var(--bg-card)] border border-[var(--border-ink)] w-full" />
              <div className="h-6 bg-[var(--bg-card)] border border-[var(--border-ink)] w-5/6" />
            </div>
            <div className="lg:col-span-5 h-72 bg-[var(--bg-card)] border-2 border-[var(--border-ink)]" />
          </div>
        )}

        {error && !loading && (
          <div className="p-5 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] my-6">
            <p className="text-sm font-bold font-mono uppercase">
              Catatan: Menggunakan data profil lokal.
            </p>
            <p className="text-xs mt-1">{error}</p>
          </div>
        )}

        {(!loading || error) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Editorial Statement */}
            <div className="lg:col-span-7">
              <div className="inline-block mb-4 px-3 py-1 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-mono font-bold text-xs uppercase tracking-widest shadow-[2px_2px_0_#241A15]">
                01 / PROFIL &amp; FILOSOFI
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight leading-[1.18] mb-6">
                I am Chamdan,{" "}
                <span className="italic text-[var(--terra)] font-serif">
                  {profile?.tagline ||
                    "Seorang Santri, Khadimul Ilmi yang merajut khazanah dari turats hingga rekayasa AI-Driven Web."}
                </span>
              </h2>

              <p className="text-base sm:text-lg text-[var(--ink)] font-normal leading-relaxed mb-5">
                {profile?.about ||
                  "Membawa tradisi keilmuan pesantren ke dalam teknologi modern. Berpengalaman dalam kepemimpinan organisasi, kesekretariatan, pengajaran kitab salaf, dan perancangan aplikasi web full-stack terintegrasi AI."}
              </p>

              <div className="p-4 bg-[var(--bg-card)] border-2 border-dashed border-[var(--border-ink)] text-sm text-[var(--ink-muted)] leading-relaxed max-w-xl">
                {lang === "ID"
                  ? "Menghadirkan solusi digital yang tidak hanya mutakhir secara teknis, namun berakar pada integritas, adab, dan standar pesantren."
                  : "Delivering digital solutions that are technically cutting-edge, yet firmly grounded in ethics, integrity, and pesantren tradition."}
              </div>
            </div>

            {/* Right Column: Vintage Archival Dossier Card */}
            <div className="lg:col-span-5">
              <div className="relative p-6 sm:p-8 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[6px_6px_0_var(--border-ink)]">
                <div
                  aria-hidden="true"
                  className="tape-strip w-32 h-6 absolute -top-3.5 right-8 rotate-2"
                />

                <div className="flex items-center justify-between pb-4 mb-6 border-b-2 border-[var(--border-ink)]">
                  <span className="text-xs font-mono uppercase tracking-widest text-[var(--ink)] font-bold">
                    KARTU IDENTITAS RINGKAS
                  </span>
                  <span className="px-2 py-0.5 border-2 border-double border-[var(--terra)] text-[var(--terra)] font-mono font-bold text-[10px] uppercase tracking-wider -rotate-2">
                    AKTIF
                  </span>
                </div>

                <dl className="space-y-5 text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 pb-4 border-b border-dashed border-[var(--border-ink)]/50">
                    <dt className="font-mono font-bold text-xs text-[var(--ink-muted)] uppercase tracking-wider">
                      ROLE
                    </dt>
                    <dd className="font-semibold text-[var(--ink)] sm:text-right sm:max-w-[65%]">
                      Seorang Santri &amp; AI-Driven Web Developer
                    </dd>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 pb-4 border-b border-dashed border-[var(--border-ink)]/50">
                    <dt className="font-mono font-bold text-xs text-[var(--ink-muted)] uppercase tracking-wider">
                      LOCATION
                    </dt>
                    <dd className="font-semibold text-[var(--ink)] sm:text-right">
                      Kediri, Indonesia
                    </dd>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 pb-4 border-b border-dashed border-[var(--border-ink)]/50">
                    <dt className="font-mono font-bold text-xs text-[var(--ink-muted)] uppercase tracking-wider">
                      STATUS
                    </dt>
                    <dd className="inline-flex items-center sm:justify-end">
                      <span className="px-2.5 py-0.5 bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-wider">
                        Open for Projects
                      </span>
                    </dd>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                    <dt className="font-mono font-bold text-xs text-[var(--ink-muted)] uppercase tracking-wider">
                      FOCUS
                    </dt>
                    <dd className="font-bold text-[var(--ochre)] sm:text-right">
                      Kitab Salaf &amp; Web AI Automation
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
