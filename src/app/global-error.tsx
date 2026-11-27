"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global critical error:", error);
  }, [error]);

  return (
    <html lang="id">
      <body className="min-h-screen flex items-center justify-center p-6 bg-[#F4EBDC] text-[#241A15] font-sans">
        <div className="relative max-w-lg w-full p-8 sm:p-10 bg-[#FBF5EA] border-2 border-[#241A15] shadow-[6px_6px_0_#241A15] text-center">
          <div className="mb-4 text-[#A63D22] font-serif font-bold text-2xl">
            لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
          </div>
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#F2D68F] border-2 border-[#241A15] text-[#8F2818] mb-6">
            <AlertTriangle className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#241A15] mb-3">
            Kesalahan Global Sistem
          </h1>
          <p className="text-sm text-[#574337] mb-8">
            Terjadi kendala kritis pada antarmuka aplikasi. Silakan muat ulang.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#A63D22] text-[#FFFDF8] border-2 border-[#241A15] shadow-[3px_3px_0_#241A15] font-mono font-bold text-xs uppercase cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Muat Ulang Halaman</span>
          </button>
        </div>
      </body>
    </html>
  );
}
