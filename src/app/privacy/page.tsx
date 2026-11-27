import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Ahmad Chamdan Yuwafin",
  description:
    "Kebijakan privasi dan tata kelola perlindungan data pengunjung situs web resmi Ahmad Chamdan Yuwafin.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] py-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold uppercase tracking-wider mb-10"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>

        <header className="mb-10 p-6 sm:p-8 retro-card">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F2D68F] text-[#241A15] border border-[#241A15] text-xs font-mono font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-4 h-4 text-[#A63D22]" aria-hidden="true" />
            <span>Kepatuhan &amp; Transparansi Data</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight mb-4">
            Kebijakan Privasi
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] font-mono font-bold">
            Berlaku mulai: Januari 2026 &bull; Diperbarui: November 2026
          </p>
        </header>

        <div className="p-6 sm:p-10 retro-card text-sm sm:text-base leading-relaxed space-y-6">
          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              1. Pendahuluan
            </h2>
            <p className="text-[var(--ink-muted)]">
              Situs web personal ini dioperasikan oleh{" "}
              <strong className="text-[var(--ink)]">Ahmad Chamdan Yuwafin</strong> (&ldquo;saya&rdquo;) yang
              beralamat di Pondok Pesantren Lirboyo, Kota Kediri, Jawa Timur, Indonesia.
              Saya berkomitmen penuh untuk melindungi informasi pribadi yang Anda
              percayakan di domain <code className="font-mono">https://www.chamdan.site</code>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              2. Data yang Dikumpulkan
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--ink-muted)]">
              <li>
                <strong className="text-[var(--ink)]">Formulir Kontak</strong>: Nama lengkap, alamat email,
                dan isi pesan atau rencana proyek yang Anda kirimkan.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Langganan Buletin</strong>: Alamat email yang Anda
                masukkan di bagian footer untuk menerima artikel ilmiah dan pembaruan sistem.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Data Teknis Otomatis</strong>: Log peramban standar
                seperti alamat IP anonim dan metrik performa agregat oleh infrastruktur Vercel.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              3. Tujuan Penggunaan Data
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--ink-muted)]">
              <li>Merespons pertanyaan, tawaran kolaborasi, atau undangan diskusi yang Anda sampaikan.</li>
              <li>Mengirimkan buletin berkala apabila Anda mendaftar berlangganan.</li>
              <li>Memantau stabilitas teknis dan mengoptimalkan kecepatan muat situs web.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              4. Penyimpanan &amp; Pengamanan Data
            </h2>
            <p className="text-[var(--ink-muted)]">
              Data formulir dan kontak disimpan aman di{" "}
              <strong className="text-[var(--ink)]">Supabase</strong> (PostgreSQL) dengan kebijakan{" "}
              <em>Row Level Security (RLS)</em>.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              5. Hak Pengunjung
            </h2>
            <p className="text-[var(--ink-muted)]">
              Anda berhak meminta salinan data atau penghapusan data pribadi Anda melalui surel{" "}
              <a
                href="mailto:ahmadchamdan03@gmail.com"
                className="text-[var(--terra)] font-bold underline"
              >
                ahmadchamdan03@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
