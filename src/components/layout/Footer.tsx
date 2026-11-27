"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { SocialLink, SiteConfig } from "@/types/database";
import PaymentModal from "@/components/ui/PaymentModal";
import SocialIcon from "@/components/ui/SocialIcon";
import { Mail, ArrowRight, Loader2, Share2 } from "lucide-react";

interface FooterProps {
  lang?: "ID" | "EN" | "AR";
}

export default function Footer({ lang = "ID" }: FooterProps) {
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({
    id: "default",
    logo_url: "/images/logo.png",
    affiliation_arabic: "ذوو العلى",
    affiliation_text: "Lirboyo",
    full_name: "Ahmad Chamdan Yuwafin (Chamdan)",
    address: "Pondok Pesantren Lirboyo, Kota Kediri, Jawa Timur, Indonesia.",
    email: "ahmadchamdan03@gmail.com",
    phone: "085899151685",
  });

  useEffect(() => {
    async function loadFooterData() {
      try {
        const { data: socialData } = await supabase
          .from("social_links")
          .select("*")
          .order("sort_order", { ascending: true });

        if (socialData && socialData.length > 0) {
          setSocialLinks(socialData);
        }

        const { data: configData } = await supabase
          .from("site_config")
          .select("*")
          .limit(1)
          .single();

        if (configData) {
          setSiteConfig(configData);
        }
      } catch (err) {
        console.error("Footer data fetch error:", err);
      }
    }

    loadFooterData();
  }, []);

  const handleOpenNewsletterPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentModalOpen(true);
  };

  const getDynamicIcon = (iconName: string) => {
    return <SocialIcon name={iconName} className="w-5 h-5" />;
  };

  const cleanPhone = siteConfig.phone?.replace(/[^0-9]/g, "") || "6285899151685";
  const waPhone = cleanPhone.startsWith("0")
    ? "62" + cleanPhone.slice(1)
    : cleanPhone;

  return (
    <footer className="relative w-full bg-[var(--bg-ticket)] text-[var(--ink)] pt-16 pb-8 px-4 sm:px-8 border-t-2 border-[var(--border-ink)] overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Newsletter Subscription Ledger Strip */}
        <div className="mb-14 p-6 sm:p-8 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[6px_6px_0_var(--border-ink)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-md">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--terra)] mb-1">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === "ID" ? "Buletin Ilmiah & Riset Digital" : "Scientific Newsletter"}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
              {lang === "ID" ? "Berlangganan (Rp 300.000/Bulan)" : "Subscribe (IDR 300,000/Month)"}
            </h3>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              {lang === "ID"
                ? "Dapatkan risalah ilmiah eksklusif, analisis kode, dan konsultasi tertutup langsung ke inbox email Anda setiap pekan."
                : "Exclusive scholarly treatises, code analysis, and closed consultations delivered weekly to your inbox."}
            </p>
          </div>

          <form
            onSubmit={handleOpenNewsletterPayment}
            className="w-full md:w-auto flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              {lang === "ID" ? "Alamat Email Berlangganan" : "Subscription Email Address"}
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="email@domain.com"
              className="px-4 py-2.5 retro-input text-xs w-full sm:w-64"
            />
            <button
              type="submit"
              aria-label={lang === "ID" ? "Kirim pendaftaran buletin" : "Subscribe to newsletter"}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 retro-btn-terra text-xs font-mono font-bold uppercase tracking-wider shrink-0"
            >
              <span>{lang === "ID" ? "Langganan" : "Subscribe"}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pb-14 border-b-2 border-dashed border-[var(--border-ink)] text-sm">
          {/* Column 1: Akun Digital & Jejaring Sosial */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--terra)] mb-6 font-mono">
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === "ID" ? "01 / Jejaring Sosial" : "01 / Digital Channels"}</span>
            </div>

            {socialLinks.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] py-2 font-mono">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Memuat kanal media sosial...</span>
              </div>
            ) : (
              <ul className="space-y-3.5">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.platform}
                      className="inline-flex items-center gap-3.5 group text-[var(--ink)] hover:text-[var(--terra)] transition-colors"
                    >
                      <span className="w-10 h-10 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] group-hover:bg-[#F2D68F] group-hover:text-[#241A15] flex items-center justify-center text-[var(--ink)] transition-colors shadow-[2px_2px_0_var(--border-ink)] shrink-0">
                        {getDynamicIcon(link.icon)}
                      </span>
                      <span className="font-semibold text-sm">{link.platform}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Column 2: Afiliasi & Domisili */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-card)] shadow-[2px_2px_0_var(--border-ink)] shrink-0">
                <Image
                  src={siteConfig.logo_url || "/images/logo.png"}
                  width={48}
                  height={48}
                  alt={siteConfig.full_name || "Logo Chamdan"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-bold text-xs tracking-wider uppercase text-[var(--terra)] font-mono">
                  {lang === "ID" ? "02 / Afiliasi & Domisili" : "02 / Contact & Location"}
                </h4>
                <span className="text-xs font-serif font-bold text-[var(--ink-muted)]">
                  {siteConfig.affiliation_arabic || "ذوو العلى"} &bull; {siteConfig.affiliation_text || "Lirboyo"}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-[var(--ink)]">
              <p className="font-serif font-bold text-base">
                {siteConfig.full_name || "Ahmad Chamdan Yuwafin (Chamdan)"}
              </p>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)] max-w-md">
                {siteConfig.address || "Pondok Pesantren Lirboyo, Kota Kediri, Jawa Timur, Indonesia."}
              </p>

              <div className="pt-2 space-y-1.5 text-xs font-mono">
                <p>
                  <span className="text-[var(--ink-muted)] uppercase mr-2 font-bold">Email:</span>
                  <a
                    href={`mailto:${siteConfig.email || "ahmadchamdan03@gmail.com"}`}
                    className="font-bold text-[var(--petrol-ink)] hover:underline"
                  >
                    {siteConfig.email || "ahmadchamdan03@gmail.com"}
                  </a>
                </p>
                <p>
                  <span className="text-[var(--ink-muted)] uppercase mr-2 font-bold">WhatsApp:</span>
                  <a
                    href={`https://wa.me/${waPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[var(--petrol-ink)] hover:underline"
                  >
                    {siteConfig.phone || "085899151685"}
                  </a>
                </p>
              </div>

              <div className="pt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 retro-btn-outline text-xs font-mono font-bold"
                >
                  <span>Portal Admin</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--ink-muted)] gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="font-medium text-[var(--ink)]">
              © 2026 Ahmad Chamdan Yuwafin. All rights reserved.
            </p>
            <div className="flex items-center gap-3 font-mono font-bold">
              <Link href="/privacy" className="hover:text-[var(--terra)] underline-offset-4 hover:underline">
                {lang === "ID" ? "Kebijakan Privasi" : "Privacy Policy"}
              </Link>
              <span>&bull;</span>
              <Link href="/terms" className="hover:text-[var(--terra)] underline-offset-4 hover:underline">
                {lang === "ID" ? "Syarat & Ketentuan" : "Terms of Service"}
              </Link>
              <span>&bull;</span>
              <Link href="/tools/faraidh" className="hover:text-[var(--terra)] underline-offset-4 hover:underline">
                {lang === "ID" ? "Kalkulator Faraidh & Zakat" : "Faraidh Calculator"}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono font-bold text-[var(--ink)]">
            <span>Next.js 16 &bull; Supabase &bull; Vercel</span>
          </div>
        </div>

        {/* Giant Colophon Typography */}
        <div className="mt-10 sm:mt-14 text-center select-none overflow-hidden">
          <div className="font-serif font-bold text-[14vw] leading-[0.8] tracking-tight uppercase text-[var(--ink)] opacity-15">
            CHAMDAN
          </div>
        </div>
      </div>

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        itemName="Langganan Bulanan Buletin Ilmiah"
        itemPrice="Rp 300.000"
      />
    </footer>
  );
}
