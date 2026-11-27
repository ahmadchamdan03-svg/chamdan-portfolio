"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { Testimonial } from "@/types/database";
import { Quote, Code2 } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Skeleton from "@/components/ui/Skeleton";

interface TestimonialsSectionProps {
  lang?: "ID" | "EN" | "AR";
}

const FALLBACK_SKILLS = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "Supabase & PostgreSQL",
  "Fikih & Ushul Fikih",
  "Turats Syafi'iyyah",
  "Khadimul Ilmi",
  "Baileys & WhatsApp Gateway",
  "AI Engineering & LLM Integration",
  "Vercel Deployment",
  "Git & CI/CD",
  "Desain Grafis & Kaligrafi Arab",
];

export default function TestimonialsSection({
  lang = "ID",
}: TestimonialsSectionProps) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [skillsList, setSkillsList] = useState<string[]>(FALLBACK_SKILLS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSkills() {
      try {
        const { data } = await supabase
          .from("skills")
          .select("items")
          .order("created_at", { ascending: true });

        if (data && data.length > 0) {
          const flattened = data.flatMap(
            (cat: { items?: string[] }) => cat.items || []
          );
          if (flattened.length > 0) {
            setSkillsList(flattened);
          }
        }
      } catch (err) {
        console.error("Skills marquee fetch error:", err);
      }
    }

    async function fetchTestimonials() {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("*")
          .order("created_at", { ascending: true });

        if (!error && data && data.length > 0) {
          setTestimonials(data);
        } else {
          setTestimonials([
            {
              id: "1",
              name: "KH. Abdul Qodir",
              role: "Dewan Pengasuh & Pimpinan Majelis",
              organization: "Pondok Pesantren Lirboyo",
              quote:
                "Kang Chamdan adalah potret santri yang tawadhu sekaligus cerdas menjembatani nilai turats dengan kebutuhan zaman. Sistem presensi digital Haflah yang ia bangun terbukti mengamankan tata kelola ribuan tamu tanpa cela.",
              avatar_url: "/images/hero/blueshirt.png",
              created_at: new Date().toISOString(),
            },
            {
              id: "2",
              name: "Ust. M. Ridwan Hakim",
              role: "Ketua Panitia Haflah Akhirussanah",
              organization: "Kepanitiaan Haflah P3TQ",
              quote:
                "Arsitektur web yang dirancang sangat tangguh. Live scanner gerbang tetap responsif meskipun diakses secara simultan di jam-jam puncak kedatangan wali santri. Kerja yang sangat teliti dan bertanggung jawab.",
              avatar_url: "/images/hero/jacket.png",
              created_at: new Date().toISOString(),
            },
            {
              id: "3",
              name: "Ahmad Zarkasyi, S.Kom.",
              role: "Lead Engineering Colleague",
              organization: "Komunitas Developer Santri",
              quote:
                "Jarang sekali menemukan developer yang menguasai Next.js 16, Supabase RLS, dan otomasi AI sedalam ini, sembari tetap memegang teguh kaidah ushul fikih dan adab keilmuan pesantren.",
              avatar_url: "/images/hero/jacket.png",
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } catch (err) {
        console.error("Testimonial fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchSkills();
    fetchTestimonials();
  }, []);

  return (
    <section
      id="testimonials"
      className="py-24 sm:py-28 bg-[var(--bg-band)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] relative overflow-hidden"
    >
      {/* Archival Ticker Strip */}
      <div className="mb-16 border-y-2 border-[var(--border-ink)] bg-[var(--bg-ticket)] py-3.5 overflow-hidden">
        <div className="flex items-center gap-8 whitespace-nowrap animate-marquee">
          {[...skillsList, ...skillsList].map((skill, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold tracking-wider text-[var(--ink)] uppercase font-mono"
            >
              <Code2 className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
              <span>{skill}</span>
              <span className="text-[var(--ink-muted)] mx-3">&bull;</span>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block mb-3 px-3 py-1 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-mono font-bold text-xs uppercase tracking-widest shadow-[2px_2px_0_#241A15]">
              07 / REKOMENDASI &amp; TESTIMONI
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-[var(--ink)]">
              {lang === "ID" ? "Kata Mereka" : "What They Say"}
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="p-8 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] flex flex-col justify-between"
              >
                <div>
                  <Skeleton className="w-10 h-10 mb-6" />
                  <Skeleton className="w-full h-4 mb-3" />
                  <Skeleton className="w-5/6 h-4 mb-3" />
                  <Skeleton className="w-3/4 h-4 mb-6" />
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-ink)]/30">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="space-y-2 flex-grow">
                    <Skeleton className="w-24 h-4" />
                    <Skeleton className="w-32 h-3" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            testimonials.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.1}>
                <div className="h-full flex flex-col justify-between p-7 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--border-ink)] transition-all duration-150 group">
                  <div>
                    <div className="w-10 h-10 bg-[#F2D68F] border-2 border-[#241A15] flex items-center justify-center text-[#241A15] mb-6">
                      <Quote className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm sm:text-base text-[var(--ink)] leading-relaxed italic mb-8">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 pt-5 border-t-2 border-dashed border-[var(--border-ink)]/50">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[var(--border-ink)] shrink-0 bg-[var(--bg-band)]">
                      <Image
                        src={item.avatar_url || "/images/hero/jacket.png"}
                        alt={`Foto profil rekomendasi: ${item.name}, ${item.role}`}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif font-bold text-sm sm:text-base text-[var(--ink)] truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[var(--terra)] font-bold truncate">
                        {item.role}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--ink-muted)] truncate">
                        {item.organization}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
