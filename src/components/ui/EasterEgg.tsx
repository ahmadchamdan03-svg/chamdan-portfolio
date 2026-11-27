"use client";

import { useEffect, useState } from "react";
import { X, Award, CheckCircle } from "lucide-react";

const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export default function EasterEgg() {
  const [inputSequence, setInputSequence] = useState<string[]>([]);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && unlocked) {
        setUnlocked(false);
        return;
      }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const expectedKey = KONAMI_CODE[inputSequence.length];

      if (key === expectedKey || (expectedKey && key.toLowerCase() === expectedKey.toLowerCase())) {
        const nextSeq = [...inputSequence, key];
        setInputSequence(nextSeq);

        if (nextSeq.length === KONAMI_CODE.length) {
          setUnlocked(true);
          setInputSequence([]);
        }
      } else {
        setInputSequence([]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputSequence, unlocked]);

  if (!unlocked) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-[#241A15]/75"
      onClick={() => setUnlocked(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Easter Egg Santri Terbuka"
    >
      <div
        className="relative max-w-md w-full p-8 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[8px_8px_0_var(--border-ink)] text-center text-[var(--ink)] space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          aria-label="Tutup pesan rahasia"
          className="absolute top-4 right-4 p-2 retro-btn-outline"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="w-16 h-16 mx-auto bg-[#F2D68F] border-2 border-[#241A15] shadow-[3px_3px_0_#241A15] flex items-center justify-center text-[#241A15]">
          <Award className="w-8 h-8" aria-hidden="true" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F2D68F] text-[#241A15] border border-[#241A15] text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <span>Konami Code Diaktifkan</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-[var(--ink)] tracking-tight">
            Barakallahu Fik!
          </h2>
          <p className="font-arabic text-xl text-[var(--terra)] font-bold mt-2 leading-loose">
            طَلَبُ الْعِلْمِ فَرِيْضَةٌ عَلَى كُلِّ مُسْلِمٍ
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-2 italic leading-relaxed">
            &ldquo;Menuntut ilmu adalah kewajiban bagi setiap muslim.&rdquo;
          </p>
        </div>

        <div className="p-4 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] text-left text-xs space-y-2">
          <div className="flex items-center gap-2 text-[var(--terra)] font-bold font-mono">
            <CheckCircle className="w-4 h-4" aria-hidden="true" />
            <span>Catatan Arsip Rahasia Terbuka</span>
          </div>
          <p className="text-[var(--ink)] leading-relaxed">
            Situs ini dibangun memadukan tradisi keilmuan Turats Pondok Pesantren Lirboyo dengan rekayasa Next.js 16 dan Supabase dalam estetika Arsip Editorial Klasik.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="w-full py-3 retro-btn-terra font-mono font-bold uppercase text-xs"
        >
          Lanjutkan Eksplorasi Portofolio
        </button>
      </div>
    </div>
  );
}
