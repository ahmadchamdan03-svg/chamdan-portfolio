"use client";

import { useState, useEffect } from "react";
import {
  X,
  Copy,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Building2,
} from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemName: string;
  itemPrice: string;
}

export default function PaymentModal({
  isOpen,
  onClose,
  itemName,
  itemPrice,
}: PaymentModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bankName = "Bank BRI";
  const accountNumber = "320701010266508";
  const accountHolder = "Ahmad Chamdan Yuwafin";

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const waMessage = `Halo Chamdan, saya ingin memesan *${itemName}* seharga *${itemPrice}*. Berikut bukti transfer pembayaran saya:`;
  const waUrl = `https://wa.me/6285899151685?text=${encodeURIComponent(waMessage)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 bg-[#241A15]/75 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)] space-y-6 text-[var(--ink)]">
        <div className="flex items-start justify-between pb-4 border-b-2 border-[var(--border-ink)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F2D68F] border border-[#241A15] text-[#241A15] text-xs font-mono font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pembayaran &amp; Konfirmasi Manual</span>
            </div>
            <h2 id="payment-modal-title" className="text-2xl font-serif font-bold text-[var(--ink)] tracking-tight">
              Konfirmasi Pembayaran
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="p-2 retro-btn-outline"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] flex items-center justify-between">
          <div>
            <div className="text-xs text-[var(--ink-muted)] font-mono font-bold">Item / Layanan:</div>
            <div className="text-base font-serif font-bold text-[var(--ink)] mt-0.5">
              {itemName}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[var(--ink-muted)] font-mono font-bold">Nominal:</div>
            <div className="text-lg font-mono font-bold text-[var(--terra)] mt-0.5">
              {itemPrice}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-mono font-bold text-[var(--ink-muted)]">
            Silakan transfer ke rekening bank resmi berikut:
          </p>

          <div className="p-5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0_var(--border-ink)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                <span className="font-bold text-sm sm:text-base text-[var(--ink)] tracking-wide">
                  {bankName}
                </span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
                ATM / Mobile Banking
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs text-[var(--ink-muted)] font-mono">Nomor Rekening:</div>
              <div className="text-xl sm:text-2xl font-mono font-bold tracking-wider text-[var(--ink)]">
                {accountNumber}
              </div>
              <div className="text-xs text-[var(--ink-muted)] font-serif">
                a.n. <span className="font-bold text-[var(--ink)]">{accountHolder}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyAccount}
              className="w-full mt-2 py-2.5 px-4 retro-btn-mustard text-xs font-mono font-bold flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#241A15]" aria-hidden="true" />
                  <span className="font-bold">Nomor Rekening Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#241A15]" aria-hidden="true" />
                  <span>Salin Nomor Rekening BRI</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3.5 retro-ticket text-xs text-[var(--ink)] space-y-1">
          <p className="font-bold font-mono uppercase">Langkah Konfirmasi:</p>
          <p className="text-[var(--ink-muted)]">
            Setelah transfer berhasil, kirimkan foto bukti transfer ke WhatsApp melalui tombol di bawah ini. Layanan Anda akan segera diaktifkan.
          </p>
        </div>

        <div className="pt-1">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 retro-btn-terra font-mono font-bold uppercase text-xs sm:text-sm"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Kirim Bukti Transfer via WA</span>
          </a>
        </div>
      </div>
    </div>
  );
}
