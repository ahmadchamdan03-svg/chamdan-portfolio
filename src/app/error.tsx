"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error captured:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-paper)] text-[var(--ink)]">
      <div className="relative max-w-lg w-full p-8 sm:p-10 retro-card text-center">
        <div className="mb-4 text-[var(--terra)] font-arabic font-bold text-2xl tracking-wide">
          لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
        </div>

        <div className="inline-flex items-center justify-center w-14 h-14 bg-[#F2D68F] border-2 border-[#241A15] text-[#8F2818] mb-6">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] mb-3">
          Terjadi Kesalahan pada Sistem
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] mb-8 leading-relaxed">
          Maaf atas ketidaknyamanan ini. Sistem mengalami kendala tak terduga saat memproses permintaan Anda.
        </p>

        {error.digest && (
          <div className="mb-6 px-3 py-1.5 bg-[var(--bg-band)] border border-[var(--border-ink)] font-mono text-xs text-[var(--ink)] inline-block">
            Digest Code: {error.digest}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 retro-btn-terra font-mono font-bold text-xs uppercase"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Muat Ulang Halaman</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 retro-btn-outline font-mono font-bold text-xs uppercase"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
