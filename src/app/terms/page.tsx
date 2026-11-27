import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | Ahmad Chamdan Yuwafin",
  description:
    "Syarat dan ketentuan penggunaan situs web portofolio resmi Ahmad Chamdan Yuwafin.",
};

export default function TermsPage() {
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
            <BookOpen className="w-4 h-4 text-[#A63D22]" aria-hidden="true" />
            <span>Ketentuan Layanan &amp; Etika Penggunaan</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight mb-4">
            Syarat &amp; Ketentuan
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] font-mono font-bold">
            Berlaku mulai: Januari 2026 &bull; Diperbarui: November 2026
          </p>
        </header>

        <div className="p-6 sm:p-10 retro-card text-sm sm:text-base leading-relaxed space-y-6">
          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              1. Ketentuan Umum
            </h2>
            <p className="text-[var(--ink-muted)]">
              Dengan mengakses <code className="font-mono">https://www.chamdan.site</code>, Anda
              setuju terikat oleh Syarat dan Ketentuan ini, hukum Republik Indonesia yang berlaku,
              serta etika keilmuan pesantren.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              2. Hak Kekayaan Intelektual
            </h2>
            <ul className="list-disc pl-6 space-y-2 text-[var(--ink-muted)]">
              <li>
                <strong className="text-[var(--ink)]">Karya Tulis &amp; Pemikiran</strong>: Anda diperkenankan
                mengutip sebagian isi risalah untuk keperluan ilmiah dengan mencantumkan atribusi penulis.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Kode Sumber Terbuka</strong>: Kode publik di GitHub tunduk
                pada lisensi terbuka masing-masing repositori.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              3. Penggunaan Asisten Usth. Halwaa
            </h2>
            <p className="text-[var(--ink-muted)]">
              Tanggapan dari asisten percakapan AI bersifat informatif dan tidak dapat dijadikan
              fatwa hukum syariah mengikat atau kontrak hukum formal tanpa konfirmasi langsung.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif font-bold text-[var(--ink)] mb-2">
              4. Kontak &amp; Narahubung
            </h2>
            <p className="text-[var(--ink-muted)]">
              <strong className="text-[var(--ink)]">Ahmad Chamdan Yuwafin</strong>
              <br />
              Pondok Pesantren Lirboyo, Kota Kediri, Jawa Timur, Indonesia
              <br />
              Surel:{" "}
              <a
                href="mailto:ahmadchamdan03@gmail.com"
                className="text-[var(--terra)] font-bold underline"
              >
                ahmadchamdan03@gmail.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
