"use client";

import React, { useEffect, useState } from "react";
import { WifiOff, Download, X } from "lucide-react";

export function triggerHaptic(pattern: number | number[] = 15) {
  if (typeof window !== "undefined" && "navigator" in window && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Haptics optional
    }
  }
}

export default function PWAProvider({ children }: { children: React.ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPill, setShowInstallPill] = useState(false);

  useEffect(() => {
    // 1. Register Service Worker in production
    if (typeof window !== "undefined" && "serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => {
          // SW registered successfully
        })
        .catch((err) => {
          console.warn("ServiceWorker registration failed:", err);
        });
    }

    // 2. Online / Offline listeners
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      // 3. BeforeInstallPrompt for PWA install ticket
      const handleBeforeInstall = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowInstallPill(true);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstall);

      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    triggerHaptic([20, 40, 20]);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowInstallPill(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <>
      {children}

      {/* Offline Alert Banner */}
      {isOffline && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] shadow-[4px_4px_0_#241A15] text-xs font-mono font-bold"
        >
          <WifiOff className="w-4 h-4 shrink-0 text-[#8F2818]" aria-hidden="true" />
          <span>Mode Luring Aktif: Membaca dari arsip cache lokal.</span>
        </aside>
      )}

      {/* Install PWA Prompt Ticket */}
      {showInstallPill && (
        <aside
          aria-label="Pasang Aplikasi Web"
          className="fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-3 px-4 py-2.5 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] text-[var(--ink)] text-xs font-mono shadow-[4px_4px_0_var(--border-ink)]"
        >
          <Download className="w-4 h-4 text-[var(--terra)]" aria-hidden="true" />
          <span>Pasang Web Portofolio di Layar Utama?</span>
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-1.5 retro-btn-terra font-sans font-bold text-xs"
          >
            Pasang
          </button>
          <button
            type="button"
            onClick={() => setShowInstallPill(false)}
            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            aria-label="Tutup banner pemasangan aplikasi"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      )}
    </>
  );
}
