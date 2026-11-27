import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  CheckCircle2,
  TrendingUp,
  Share2,
  Layers,
  BookOpen,
} from "lucide-react";
import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const { data: projects } = await supabase.from("projects").select("id");
    return (projects || []).map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { data: project } = await supabase
    .from("projects")
    .select("title, description")
    .eq("id", id)
    .single();

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan | Ahmad Chamdan Yuwafin",
    };
  }

  return {
    title: `${project.title} | Case Study Ahmad Chamdan Yuwafin`,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
    },
  };
}

async function ProjectContent({ id }: { id: string }) {
  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !project) {
    notFound();
  }

  const shareText = encodeURIComponent(
    `Lihat studi kasus proyek "${project.title}" oleh Ahmad Chamdan Yuwafin: https://www.chamdan.site/projects/${project.id}`
  );
  const waShareUrl = `https://api.whatsapp.com/send?text=${shareText}`;
  const liShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://www.chamdan.site/projects/${project.id}`)}`;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Portofolio Proyek</span>
        </Link>
      </div>

      <header className="mb-10 pb-8 border-b-2 border-[var(--border-ink)]">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          {project.domain && (
            <span className="px-3 py-1 text-xs font-mono font-bold bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15]">
              {project.domain}
            </span>
          )}
          {project.platform && (
            <span className="px-3 py-1 text-xs font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
              {project.platform}
            </span>
          )}
          {project.role && (
            <span className="px-3 py-1 text-xs font-mono font-bold bg-[var(--bg-card)] text-[var(--terra)] border border-[var(--border-ink)]">
              Peran: {project.role}
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight mb-5">
          {project.title}
        </h1>

        <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-3xl">
          {project.description}
        </p>
      </header>

      {project.image_url && (
        <div className="relative w-full aspect-video sm:aspect-[21/9] overflow-hidden mb-12 border-2 border-[var(--border-ink)] shadow-[6px_6px_0_var(--border-ink)] bg-[var(--bg-band)] group">
          <Image
            src={project.image_url}
            alt={`Tangkapan layar resolusi tinggi dan antarmuka sistem: ${project.title}`}
            fill
            priority
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1024px) 100vw, 896px"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div className="md:col-span-2 space-y-8">
          <section className="p-7 sm:p-8 retro-card">
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
              <span>Latar Belakang &amp; Tantangan</span>
            </h2>
            <div className="text-sm sm:text-base text-[var(--ink)] leading-relaxed space-y-4">
              <p>
                {project.long_description ||
                  `${project.title} dikembangkan guna menjawab kebutuhan operasional berskala besar di lingkungan pesantren dan majelis ilmiah, dengan mengutamakan performa tanpa jeda dan keandalan data.`}
              </p>
            </div>
          </section>

          {project.features && project.features.length > 0 && (
            <section className="p-7 sm:p-8 retro-card">
              <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-6 flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--petrol)]" aria-hidden="true" />
                <span>Fitur Utama &amp; Arsitektur</span>
              </h2>
              <ul className="space-y-3.5">
                {project.features.map((feat: string, idx: number) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-[var(--ink)]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[var(--terra)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <div className="p-6 retro-card">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-4">
              Tech Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.tech_stack.map((tech: string, i: number) => (
                <span
                  key={i}
                  className="px-3 py-1 text-xs font-mono font-bold bg-[var(--bg-band)] text-[var(--ink)] border border-[var(--border-ink)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {project.impact && project.impact.length > 0 && (
            <div className="p-6 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] shadow-[4px_4px_0_#241A15]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#241A15] mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#8F2818]" aria-hidden="true" />
                <span>Dampak Nyata</span>
              </h3>
              <ul className="space-y-3">
                {project.impact.map((imp: string, i: number) => (
                  <li
                    key={i}
                    className="text-xs sm:text-sm text-[#241A15] font-medium leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-[#8F2818] font-bold">&bull;</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="p-6 retro-card">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)] mb-4 flex items-center gap-2">
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Bagikan Studi Kasus</span>
            </h3>
            <div className="flex flex-col gap-2.5">
              <a
                href={waShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 retro-btn-terra text-xs font-mono font-bold uppercase"
              >
                Bagikan ke WhatsApp
              </a>
              <a
                href={liShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 retro-btn-petrol text-xs font-mono font-bold uppercase"
              >
                Bagikan ke LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t-2 border-[var(--border-ink)] flex items-center justify-between">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 retro-btn-outline text-xs font-mono font-bold uppercase"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
        <div className="text-xs font-mono text-[var(--ink-muted)]">
          Ahmad Chamdan Yuwafin &copy; 2026
        </div>
      </div>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] py-16 sm:py-24 px-4 sm:px-6 transition-colors">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="w-32 h-6" />
            <Skeleton className="w-3/4 h-12" />
            <Skeleton className="w-full aspect-[21/9]" />
          </div>
        }
      >
        <ProjectContent id={id} />
      </Suspense>
    </div>
  );
}
