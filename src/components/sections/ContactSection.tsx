"use client";

import { useState } from "react";
import { Mail, Send, CheckCircle2, AlertCircle, Loader2, MessageCircle } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

interface ContactSectionProps {
  lang?: "ID" | "EN" | "AR";
}

export default function ContactSection({ lang = "ID" }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const results = await Promise.allSettled([
        fetch("/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }),
        fetch("/api/send-wa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }),
      ]);

      const emailResult = results[0];
      if (emailResult.status === "rejected") {
        throw new Error("Gagal mengirimkan pesan ke server.");
      }

      const emailRes = emailResult.value;
      const emailJson = await emailRes.json().catch(() => null);

      if (!emailRes.ok) {
        throw new Error(emailJson?.error || "Gagal mengirim pesan.");
      }

      setSuccess(true);
      setFormData({ name: "", email: "", message: "", website: "" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim pesan.";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative w-full py-24 px-4 sm:px-8 bg-[var(--bg-band)] text-[var(--ink)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        <Reveal>
          <div className="relative bg-[var(--bg-card)] border-2 border-[var(--border-ink)] p-6 sm:p-12 md:p-14 shadow-[8px_8px_0_var(--border-ink)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Column: Headline & Direct Contact */}
              <div className="lg:col-span-6 space-y-6">
                <span className="inline-block px-3 py-1 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] font-mono font-bold text-xs uppercase tracking-widest">
                  11 / KORESPONDENSI &amp; KOLABORASI
                </span>

                <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold tracking-tight text-[var(--ink)] leading-tight">
                  {lang === "ID" ? (
                    <>
                      Ada rencana proyek? <br />
                      <span className="text-[var(--terra)] italic font-serif">Mari bermusyawarah.</span>
                    </>
                  ) : (
                    <>
                      Have a project in mind? <br />
                      <span className="text-[var(--terra)] italic font-serif">Let&apos;s collaborate.</span>
                    </>
                  )}
                </h2>

                <p className="text-[var(--ink-muted)] text-sm sm:text-base leading-relaxed max-w-lg font-medium">
                  {lang === "ID"
                    ? "Terbuka untuk kolaborasi digitalisasi pesantren, arsitektur web modern, integrasi AI, maupun riset ilmiah seputar kitab turats."
                    : "Available for institutional pesantren digitalization, full-stack web applications, AI automation, or academic research."}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href="mailto:ahmadchamdan03@gmail.com"
                    aria-label="Kirim email langsung ke ahmadchamdan03@gmail.com"
                    className="inline-flex items-center gap-2.5 px-5 py-3 retro-btn-mustard font-mono font-bold text-xs sm:text-sm"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>ahmadchamdan03@gmail.com</span>
                  </a>

                  <a
                    href="https://wa.me/6285899151685?text=Halo%20Chamdan,%20saya%20melihat%20portofolio%20Anda%20dan%20ingin%20berdiskusi."
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hubungi via WhatsApp"
                    className="inline-flex items-center gap-2 px-5 py-3 retro-btn-petrol font-mono font-bold text-xs sm:text-sm"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp: 0858-9915-1685</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Interactive Correspondence Form */}
              <div className="lg:col-span-6">
                <form
                  onSubmit={handleSubmit}
                  className="p-6 sm:p-8 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] space-y-4"
                >
                  <input
                    type="text"
                    name="website"
                    id="contact-website-bot"
                    aria-hidden="true"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  {success && (
                    <div className="p-4 bg-[var(--petrol-tint)] border-2 border-[var(--border-ink)] text-[var(--petrol-ink)] text-sm flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="font-bold font-serif">
                          {lang === "ID" ? "Jazakallahu Khairan!" : "Thank You!"}
                        </div>
                        <div className="text-xs mt-0.5">
                          {lang === "ID"
                            ? "Pesan Anda telah berhasil disimpan. Saya akan merespons melalui email secepatnya."
                            : "Your message has been received. I will reply to your email shortly."}
                        </div>
                      </div>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="p-4 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] text-sm flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>{errorMessage}</div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5"
                    >
                      {lang === "ID" ? "Nama Lengkap" : "Full Name"}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Nama Lengkap Anda"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 retro-input text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5"
                    >
                      {lang === "ID" ? "Alamat Email" : "Email Address"}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="email@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 retro-input text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5"
                    >
                      {lang === "ID" ? "Pesan / Rencana Proyek" : "Message / Project Inquiry"}
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={4}
                      placeholder="Tuliskan deskripsi kebutuhan atau topik diskusi..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 retro-input text-sm resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    aria-label={
                      submitting
                        ? "Sedang mengirimkan pesan..."
                        : lang === "ID"
                        ? "Kirim pesan sekarang"
                        : "Send message now"
                    }
                    className="w-full flex items-center justify-center gap-2 px-6 py-3.5 retro-btn-terra disabled:opacity-50 font-mono font-bold uppercase tracking-wider text-xs sm:text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Mengirim Pesan...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>{lang === "ID" ? "Kirim Pesan Sekarang" : "Send Message"}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Social Media Link Bar */}
            <div className="mt-14 pt-8 border-t-2 border-dashed border-[var(--border-ink)]/60 flex flex-wrap items-center justify-between gap-6">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                {lang === "ID" ? "Terhubung di Jejaring Digital:" : "Connect on Social Channels:"}
              </span>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/ahmadchamdan03-svg"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kunjungi profil GitHub Ahmad Chamdan Yuwafin"
                  className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold"
                >
                  <svg className="w-4 h-4 fill-current text-[var(--terra)]" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                  <span>GitHub</span>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kunjungi profil LinkedIn Ahmad Chamdan Yuwafin"
                  className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold"
                >
                  <svg className="w-4 h-4 fill-current text-[var(--petrol)]" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>LinkedIn</span>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Kunjungi profil Instagram Ahmad Chamdan Yuwafin"
                  className="inline-flex items-center gap-2 px-4 py-2 retro-btn-outline text-xs font-mono font-bold"
                >
                  <svg className="w-4 h-4 fill-current text-[var(--terra)]" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
