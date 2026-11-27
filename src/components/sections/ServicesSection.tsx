"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Calendar,
  ArrowRight,
  MessageSquare,
  ShieldCheck,
  CalendarPlus,
  X,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { triggerHaptic } from "@/components/providers/PWAProvider";
import PaymentModal from "@/components/ui/PaymentModal";

interface ServicesSectionProps {
  lang?: "ID" | "EN" | "AR";
}

interface ServicePackage {
  id: string;
  titleID: string;
  titleEN: string;
  badge: string;
  badgeStyle: string;
  priceRangeID: string;
  priceRangeEN: string;
  periodID: string;
  periodEN: string;
  descID: string;
  descEN: string;
  featuresID: string[];
  featuresEN: string[];
  highlight?: boolean;
}

export default function ServicesSection({ lang = "ID" }: ServicesSectionProps) {
  const [selectedService] = useState<ServicePackage | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentItem, setPaymentItem] = useState({ name: "", price: "" });
  const [bookingTopic, setBookingTopic] = useState("");
  const [consultName, setConsultName] = useState("");
  const [consultEmail, setConsultEmail] = useState("");
  const [consultNotes, setConsultNotes] = useState("");
  const [consultDate, setConsultDate] = useState("");
  const [consultTimeSlot, setConsultTimeSlot] = useState("Pagi (09:00 - 10:30 WIB)");
  const [consultSuccess, setConsultSuccess] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && bookingModalOpen) setBookingModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bookingModalOpen]);

  const packages: ServicePackage[] = [
    {
      id: "taaruf-dasar",
      titleID: "Ta'aruf Dasar",
      titleEN: "Ta'aruf Foundation",
      badge: "Pengenalan & Audit Awal",
      badgeStyle: "bg-[var(--bg-band)] text-[var(--ink)] border-[var(--border-ink)]",
      priceRangeID: "Rp 250.000",
      priceRangeEN: "$20",
      periodID: "45 Menit",
      periodEN: "45 Minutes",
      descID:
        "Sesi pengenalan dan evaluasi awal untuk memetakan alur kerja sistem atau lembaga Anda.",
      descEN:
        "Introductory session and initial evaluation mapping workflow for your institution or system.",
      featuresID: [
        "Audit awal alur data & persuratan",
        "Rekomendasi dasar tech stack",
        "Dokumen ringkasan rekomendasi",
      ],
      featuresEN: [
        "Audit awal alur data & persuratan",
        "Rekomendasi dasar tech stack",
        "Dokumen ringkasan rekomendasi",
      ],
    },
    {
      id: "tafaqquh-madya",
      titleID: "Tafaqquh Madya",
      titleEN: "Tafaqquh Intermediate",
      badge: "Pendalaman Alur & Otomasi",
      badgeStyle: "bg-[var(--bg-band)] text-[var(--ink)] border-[var(--border-ink)]",
      priceRangeID: "Rp 1.000.000",
      priceRangeEN: "$70",
      periodID: "90 Menit",
      periodEN: "90 Minutes",
      descID:
        "Analisis mendalam untuk merancang roadmap otomasi dan efisiensi anggaran server.",
      descEN:
        "In-depth analysis designing automation roadmaps and server cost efficiency.",
      featuresID: [
        "Semua di Ta'aruf Dasar",
        "Analisis & desain roadmap otomasi",
        "Desain alur integrasi (WhatsApp/AI)",
      ],
      featuresEN: [
        "Semua di Ta'aruf Dasar",
        "Analisis & desain roadmap otomasi",
        "Desain alur integrasi (WhatsApp/AI)",
      ],
    },
    {
      id: "itqan-arsitektur",
      titleID: "Itqan Arsitektur",
      titleEN: "Itqan Architecture",
      badge: "Desain Sistem Presisi",
      badgeStyle: "bg-[#F2D68F] text-[#241A15] border-[#241A15]",
      highlight: true,
      priceRangeID: "Rp 2.500.000",
      priceRangeEN: "$175",
      periodID: "2 Sesi (2x90 Menit)",
      periodEN: "2 Sessions (2x90 Min)",
      descID:
        "Desain arsitektur sistem yang presisi, lengkap dengan blueprint database dan panduan implementasi.",
      descEN:
        "Precision system architecture design with database blueprint and implementation roadmap.",
      featuresID: [
        "Semua di Tafaqquh Madya",
        "Desain arsitektur database (ERD)",
        "Panduan setup server & deployment",
        "Review kode (Code Review)",
      ],
      featuresEN: [
        "Semua di Tafaqquh Madya",
        "Desain arsitektur database (ERD)",
        "Panduan setup server & deployment",
        "Review kode (Code Review)",
      ],
    },
    {
      id: "tatbiq-intensif",
      titleID: "Tatbiq Intensif",
      titleEN: "Tatbiq Intensive",
      badge: "Implementasi & Pendampingan",
      badgeStyle: "bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border-[var(--border-ink)]",
      priceRangeID: "Rp 5.000.000",
      priceRangeEN: "$350",
      periodID: "Kustom (Bulanan)",
      periodEN: "Custom (Monthly)",
      descID:
        "Pendampingan teknis intensif untuk implementasi sistem end-to-end beserta garansi pemeliharaan.",
      descEN:
        "Intensive end-to-end technical assistance with maintenance warranty.",
      featuresID: [
        "Semua di Itqan Arsitektur",
        "Implementasi setup server production",
        "Akses prioritas via WhatsApp",
        "Garansi maintenance 1 bulan",
      ],
      featuresEN: [
        "Semua di Itqan Arsitektur",
        "Implementasi setup server production",
        "Akses prioritas via WhatsApp",
        "Garansi maintenance 1 bulan",
      ],
    },
    {
      id: "syamil-enterprise",
      titleID: "Syamil Enterprise",
      titleEN: "Syamil Enterprise",
      badge: "Solusi Menyeluruh & Retainer",
      badgeStyle: "bg-[#F9E4DC] text-[#8F2818] border-[#8F2818]",
      priceRangeID: "Rp 10.000.000",
      priceRangeEN: "$700",
      periodID: "Kemitraan Kustom",
      periodEN: "Custom Retainer",
      descID:
        "Kemitraan strategis jangka panjang untuk membangun dan memelihara ekosistem digital enterprise dari nol.",
      descEN:
        "Strategic long-term partnership building and maintaining digital enterprise ecosystems from scratch.",
      featuresID: [
        "Semua di Tatbiq Intensif",
        "Konsultasi intensif 1 bulan penuh",
        "Akses prioritas penuh",
        "Maintenance & Support jangka panjang",
      ],
      featuresEN: [
        "Semua di Tatbiq Intensif",
        "Konsultasi intensif 1 bulan penuh",
        "Full priority access",
        "Maintenance & Support jangka panjang",
      ],
    },
  ];

  const handleOpenBooking = (pkg?: ServicePackage) => {
    if (pkg) {
      setPaymentItem({
        name: `Paket ${pkg.titleID}`,
        price: pkg.priceRangeID,
      });
      setPaymentModalOpen(true);
    } else {
      setBookingTopic(
        lang === "ID" ? "Konsultasi Umum Digitalisasi" : "General Tech Consultation"
      );
      setBookingModalOpen(true);
      setConsultSuccess(false);
    }
  };

  const handleSendBooking = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic([25, 45, 25]);
    const phone = "6285899151685";
    const greeting =
      lang === "ID"
        ? `Halo Mas Chamdan, saya tertarik untuk mendiskusikan *${bookingTopic}*.\n\nNama: ${consultName}\nEmail: ${consultEmail}\nRencana Tanggal: ${consultDate || "Fleksibel"}\nPilihan Waktu: ${consultTimeSlot}\nCatatan: ${consultNotes || "-"}`
        : `Hello Chamdan, I would like to schedule a session regarding *${bookingTopic}*.\n\nName: ${consultName}\nEmail: ${consultEmail}\nTarget Date: ${consultDate || "Flexible"}\nTime Slot: ${consultTimeSlot}\nNotes: ${consultNotes || "-"}`;

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(greeting)}`;
    window.open(url, "_blank");
    setConsultSuccess(true);
  };

  return (
    <section
      id="services"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-band)] text-[var(--ink)] border-b-2 border-[var(--border-ink)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Reveal delay={100}>
            <span className="inline-block mb-3 px-3 py-1 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] font-mono font-bold text-xs uppercase tracking-widest text-[var(--terra)] shadow-[2px_2px_0_var(--border-ink)]">
              04 / DAFTAR TARIF &amp; LAYANAN
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[var(--ink)] tracking-tight">
              {lang === "ID"
                ? "Solusi Digital Berkelanjutan untuk Lembaga & Bisnis"
                : "Sustainable Digital Solutions for Institutions & Business"}
            </h2>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-4 text-[var(--ink-muted)] text-sm sm:text-base font-medium leading-relaxed">
              {lang === "ID"
                ? "Estimasi harga transparan tanpa biaya tersembunyi. Dari konsultasi arsitektur, portal web madrasah, hingga otomatisasi kehadiran berbasis WhatsApp."
                : "Transparent pricing without hidden surprises. From architecture advisory and institutional portals to automated WhatsApp attendance platforms."}
            </p>
          </Reveal>
        </div>

        {/* Pricing Ledger Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 items-stretch">
          {packages.map((pkg, idx) => (
            <Reveal key={pkg.id} delay={idx * 0.08}>
              <div
                className={`relative p-6 flex flex-col justify-between transition-all duration-150 h-full bg-[var(--bg-card)] border-2 border-[var(--border-ink)] ${
                  pkg.highlight
                    ? "shadow-[6px_6px_0_var(--terra)]"
                    : "shadow-[4px_4px_0_var(--border-ink)]"
                }`}
              >
                {pkg.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] text-[11px] font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0_#241A15] whitespace-nowrap">
                    Rekomendasi Utama
                  </div>
                )}

                <div>
                  <span
                    className={`inline-block px-2.5 py-1 text-[11px] font-mono font-bold border ${pkg.badgeStyle} mb-4`}
                  >
                    {pkg.badge}
                  </span>

                  <h3 className="text-xl font-serif font-bold text-[var(--ink)] mb-2 leading-snug">
                    {lang === "ID" ? pkg.titleID : pkg.titleEN}
                  </h3>

                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed mb-6">
                    {lang === "ID" ? pkg.descID : pkg.descEN}
                  </p>

                  <div className="mb-6 pt-4 border-t-2 border-dashed border-[var(--border-ink)]/50">
                    <div className="text-2xl font-bold font-serif text-[var(--ink)] tracking-tight">
                      {lang === "ID" ? pkg.priceRangeID : pkg.priceRangeEN}
                    </div>
                    <div className="text-xs font-mono font-bold text-[var(--terra)] mt-0.5">
                      {lang === "ID" ? pkg.periodID : pkg.periodEN}
                    </div>
                  </div>

                  <div className="space-y-2.5 mb-8">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)] block mb-2">
                      {lang === "ID" ? "Termasuk dalam paket:" : "Included features:"}
                    </span>
                    {(lang === "ID" ? pkg.featuresID : pkg.featuresEN).map(
                      (feat, fIdx) => (
                        <div
                          key={fIdx}
                          className="flex items-start gap-2 text-xs text-[var(--ink)]"
                        >
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[var(--terra)] mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenBooking(pkg)}
                  className={`w-full py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                    pkg.highlight ? "retro-btn-terra" : "retro-btn-petrol"
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Jadwalkan</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-auto" aria-hidden="true" />
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Bottom Trust Guarantee Strip */}
        <Reveal delay={300}>
          <div className="mt-12 p-5 retro-ticket flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ink)]">
            <div className="flex items-center gap-3 font-medium">
              <ShieldCheck className="w-5 h-5 text-[var(--terra)] shrink-0" aria-hidden="true" />
              <span>
                {lang === "ID"
                  ? "Garansi bug-free & pendampingan teknis gratis 30 hari pasca serah terima proyek."
                  : "30-day bug-free warranty and complimentary post-launch technical assistance."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleOpenBooking()}
              className="px-4 py-2 retro-btn-mustard text-xs font-mono font-bold uppercase tracking-wider shrink-0"
            >
              Diskusi Kustom
            </button>
          </div>
        </Reveal>
      </div>

      {/* Booking Appointment Modal */}
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241A15]/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBookingModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)] text-[var(--ink)]">
            <button
              type="button"
              onClick={() => setBookingModalOpen(false)}
              className="absolute top-4 right-4 text-[var(--ink)] p-2 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] hover:bg-[#F2D68F] transition-colors"
              aria-label="Tutup Modal Konsultasi"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="mb-6">
              <span className="inline-block px-2.5 py-1 text-[11px] font-mono font-bold bg-[#F2D68F] text-[#241A15] border border-[#241A15] mb-2">
                PEMESANAN &amp; KONSULTASI
              </span>
              <h3 id="booking-modal-title" className="text-xl font-serif font-bold text-[var(--ink)]">
                {selectedService
                  ? lang === "ID"
                    ? selectedService.titleID
                    : selectedService.titleEN
                  : "Jadwalkan Diskusi Teknis"}
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                Kirimkan detail kebutuhan Anda. Saya akan menghubungi kembali via WhatsApp untuk konfirmasi waktu.
              </p>
            </div>

            {consultSuccess ? (
              <div className="p-6 bg-[var(--petrol-tint)] border-2 border-[var(--border-ink)] text-[var(--petrol-ink)] text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 mx-auto" aria-hidden="true" />
                <h4 className="font-bold font-serif text-base">WhatsApp Terbuka!</h4>
                <p className="text-xs">
                  Pesan pemesanan Anda telah disiapkan di WhatsApp. Silakan tekan kirim untuk memulai diskusi.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                  <a
                    href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Konsultasi: ${bookingTopic}`)}&details=${encodeURIComponent(`Sesi diskusi teknis bersama Ahmad Chamdan Yuwafin (${bookingTopic})\nSlot: ${consultTimeSlot}\nCatatan: ${consultNotes || "-"}`)}&location=${encodeURIComponent("Google Meet / WhatsApp Call")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 retro-btn-terra text-xs font-mono font-bold"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Simpan ke Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(false)}
                    className="px-4 py-2 retro-btn-outline text-xs font-mono font-bold"
                  >
                    Tutup Jendela
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendBooking} className="space-y-4">
                <div>
                  <label htmlFor="consult-name" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Nama Lengkap / Instansi *
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    required
                    value={consultName}
                    onChange={(e) => setConsultName(e.target.value)}
                    placeholder="Nama Lengkap Anda / Nama Pesantren"
                    className="w-full px-4 py-2.5 retro-input text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="consult-email" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Alamat Email Kontak *
                  </label>
                  <input
                    id="consult-email"
                    type="email"
                    required
                    value={consultEmail}
                    onChange={(e) => setConsultEmail(e.target.value)}
                    placeholder="email@instansi.id"
                    className="w-full px-4 py-2.5 retro-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="consult-date" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                      Rencana Tanggal Sesi
                    </label>
                    <input
                      id="consult-date"
                      type="date"
                      value={consultDate}
                      onChange={(e) => setConsultDate(e.target.value)}
                      className="w-full px-4 py-2.5 retro-input text-xs"
                    />
                  </div>
                  <div>
                    <label htmlFor="consult-slot" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                      Pilihan Slot Waktu
                    </label>
                    <select
                      id="consult-slot"
                      value={consultTimeSlot}
                      onChange={(e) => setConsultTimeSlot(e.target.value)}
                      className="w-full px-3 py-2.5 retro-input text-xs"
                    >
                      <option value="Pagi (09:00 - 10:30 WIB)">Pagi (09:00 - 10:30 WIB)</option>
                      <option value="Siang (13:30 - 15:00 WIB)">Siang (13:30 - 15:00 WIB)</option>
                      <option value="Malam (20:00 - 21:30 WIB)">Malam (20:00 - 21:30 WIB)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="consult-notes" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Ringkasan Kebutuhan / Permasalahan Sistem
                  </label>
                  <textarea
                    id="consult-notes"
                    rows={3}
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    placeholder="Ceritakan kendala sistem manual atau fitur yang ingin dibuat..."
                    className="w-full px-4 py-2.5 retro-input text-xs resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 retro-btn-terra font-mono font-bold uppercase text-xs flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Lanjutkan ke WhatsApp</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        itemName={paymentItem.name}
        itemPrice={paymentItem.price}
      />
    </section>
  );
}
