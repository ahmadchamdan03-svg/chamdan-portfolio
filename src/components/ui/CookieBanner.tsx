"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, Check, X } from "lucide-react";
import { triggerHaptic } from "@/components/providers/PWAProvider";

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    triggerHaptic(15);
    localStorage.setItem("cookie_consent", "granted");
    setShow(false);
  };

  const handleDecline = () => {
    triggerHaptic(10);
    localStorage.setItem("cookie_consent", "declined");
    setShow(false);
  };

  if (!show) return null;

  return (
    <aside
      aria-label="Persetujuan Privasi & Cookie"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-[80] p-4 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[6px_6px_0_var(--border-ink)]"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 bg-[#F2D68F] border-2 border-[#241A15] text-[#241A15] shrink-0">
          <Cookie className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1 text-xs">
          <h4 className="font-bold text-[var(--ink)] font-serif text-sm">
            Privasi &amp; Preferensi Lokal
          </h4>
          <p className="text-[var(--ink-muted)] leading-relaxed">
            Website ini menggunakan penyimpanan lokal untuk preferensi tema dan audio tanpa melacak data pribadi. Pelajari di{" "}
            <Link
              href="/privacy"
              className="text-[var(--terra)] font-bold underline"
            >
              Kebijakan Privasi
            </Link>
            .
          </p>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleAccept}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 retro-btn-terra font-mono font-bold text-xs"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saya Setuju</span>
            </button>
            <button
              type="button"
              onClick={handleDecline}
              className="px-3 py-1.5 retro-btn-outline font-mono font-bold text-xs"
            >
              Tolak
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDecline}
          className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 -mr-1 -mt-1"
          aria-label="Tutup Banner Privasi"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
