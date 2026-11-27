"use client";

import { useEffect, useState } from "react";
import { Share2, Printer, CheckCircle2, Clock } from "lucide-react";
import { triggerHaptic } from "@/components/providers/PWAProvider";

interface ArticleInteractionsProps {
  title: string;
  description?: string;
  text: string;
}

export default function ArticleInteractions({
  title,
  description,
  text,
}: ArticleInteractionsProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const words = text ? text.trim().split(/\s+/).length : 0;
  const readTimeMinutes = Math.max(1, Math.ceil(words / 200));

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = async () => {
    triggerHaptic(20);
    const shareData = {
      title,
      text: description || title,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // Cancelled
      }
    } else {
      await navigator.clipboard.writeText(
        `*${title}*\nOleh Ahmad Chamdan Yuwafin\n\nBaca selengkapnya di: ${window.location.href}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    triggerHaptic(15);
    window.print();
  };

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 h-1.5 bg-[var(--bg-band)] z-[999] pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[var(--terra)] transition-all duration-75 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-band)] border border-[var(--border-ink)] text-[var(--ink)] font-mono font-bold">
          <Clock className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
          <span>{readTimeMinutes} mnt baca</span>
        </span>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1 retro-btn-outline font-mono font-bold"
          title="Bagikan Risalah"
        >
          {copied ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
          ) : (
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{copied ? "Tautan Tersalin!" : "Bagikan"}</span>
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1 retro-btn-mustard font-mono font-bold print:hidden"
          title="Cetak atau Simpan PDF"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cetak / PDF</span>
        </button>
      </div>
    </>
  );
}
