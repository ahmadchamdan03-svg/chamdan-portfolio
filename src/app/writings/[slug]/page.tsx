import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { Suspense } from "react";
import Skeleton from "@/components/ui/Skeleton";
import VoiceReader from "@/components/ui/VoiceReader";
import ArticleInteractions from "@/components/ui/ArticleInteractions";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const { data: writings } = await supabase.from("writings").select("slug");
    return (writings || [])
      .filter((w) => w.slug)
      .map((w) => ({ slug: w.slug as string }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: writing } = await supabase
    .from("writings")
    .select("title, description, category")
    .eq("slug", slug)
    .single();

  if (!writing) {
    return {
      title: "Risalah Tidak Ditemukan | Ahmad Chamdan Yuwafin",
    };
  }

  return {
    title: `${writing.title} | Risalah Ahmad Chamdan Yuwafin`,
    description: writing.description,
    openGraph: {
      title: writing.title,
      description: writing.description,
      type: "article",
    },
  };
}

async function WritingContent({ slug }: { slug: string }) {
  const [writingRes, relatedRes] = await Promise.all([
    supabase.from("writings").select("*").eq("slug", slug).single(),
    supabase
      .from("writings")
      .select("title, slug, category, date, description")
      .neq("slug", slug)
      .limit(2),
  ]);

  const writing = writingRes.data;
  if (writingRes.error || !writing) {
    notFound();
  }
  const relatedWritings = relatedRes.data || [];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-10">
        <Link
          href="/#writings"
          className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Risalah Digital</span>
        </Link>
      </div>

      <header className="mb-10 p-6 sm:p-8 retro-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold bg-[#F2D68F] text-[#241A15] border border-[#241A15]">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              {writing.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--ink-muted)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
              {writing.date}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ArticleInteractions
              title={writing.title}
              description={writing.description}
              text={writing.content}
            />
            <VoiceReader text={writing.content} title={writing.title} />
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight leading-tight mb-5">
          {writing.title}
        </h1>

        <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed italic">
          {writing.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)] pt-4 border-t-2 border-dashed border-[var(--border-ink)]/50">
          <div className="flex items-center gap-2 font-mono">
            <span className="font-bold text-[var(--ink)]">
              Oleh Ahmad Chamdan Yuwafin
            </span>
            <span>&bull;</span>
            <span>Ma&apos;had Aly Lirboyo</span>
          </div>
          <div className="font-arabic text-base font-bold text-[var(--terra)]" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>
        </div>
      </header>

      <div className="p-6 sm:p-10 retro-card prose prose-stone dark:prose-invert max-w-none prose-headings:font-serif prose-headings:font-bold prose-headings:text-[var(--ink)] prose-p:text-[var(--ink)] prose-a:text-[var(--terra)] prose-h1:text-2xl prose-h2:text-xl prose-p:leading-relaxed prose-li:leading-relaxed">
        <ReactMarkdown>
          {writing.content || "Konten risalah sedang disempurnakan."}
        </ReactMarkdown>
      </div>

      {relatedWritings.length > 0 && (
        <section className="mt-14 pt-10 border-t-2 border-[var(--border-ink)]">
          <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-6">
            Risalah Ilmiah Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {relatedWritings.map((rel) => (
              <Link
                key={rel.slug}
                href={`/writings/${rel.slug}`}
                className="group p-5 retro-card hover:bg-[var(--bg-band)] transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2 py-0.5 bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)] text-[11px] font-mono font-bold">
                    {rel.category}
                  </span>
                  <h3 className="text-base font-serif font-bold text-[var(--ink)] group-hover:text-[var(--terra)] transition-colors mt-2">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-1.5 line-clamp-2">
                    {rel.description}
                  </p>
                </div>
                <span className="mt-4 text-[11px] font-mono font-bold text-[var(--terra)] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Baca Risalah &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-14 pt-8 border-t-2 border-[var(--border-ink)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          href="/#writings"
          className="inline-flex items-center gap-2 px-5 py-2.5 retro-btn-outline text-xs font-mono font-bold uppercase"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="text-xs text-[var(--ink-muted)] font-serif italic font-semibold">
          Wallahu a&apos;lam bish-shawab
        </div>
      </footer>
    </div>
  );
}

export default async function WritingDetailPage({ params }: Props) {
  const { slug } = await params;
  return (
    <article className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] py-16 sm:py-24 px-4 sm:px-6 transition-colors">
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto space-y-6">
            <Skeleton className="w-32 h-6" />
            <Skeleton className="w-3/4 h-12" />
            <Skeleton className="w-full h-32" />
          </div>
        }
      >
        <WritingContent slug={slug} />
      </Suspense>
    </article>
  );
}
