"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Lock, Mail, ArrowRight, AlertCircle, Loader2, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const rawIdentifier = email.trim();
      const normalizedEmail = rawIdentifier.includes("@")
        ? rawIdentifier
        : `${rawIdentifier.toLowerCase()}@chamdan.site`;

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: password.trim(),
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        router.push("/admin");
        router.refresh();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal masuk. Periksa kembali kredensial Anda.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-paper)] text-[var(--ink)]">
      <div className="relative w-full max-w-md p-8 sm:p-10 retro-card shadow-[8px_8px_0_var(--border-ink)]">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--ink-muted)] hover:text-[var(--terra)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Website</span>
          </Link>
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-[#F2D68F] border-2 border-[#241A15] text-[#241A15] mb-4 shadow-[3px_3px_0_#241A15]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[var(--ink)]">
            Portal Administrasi
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Masuk untuk mengelola portofolio, tulisan, Koneksi WA, dan data Supabase.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3.5 bg-[var(--alert-tint)] border-2 border-[var(--alert)] text-[var(--alert)] text-xs flex items-start gap-2.5 font-mono font-bold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
              ID Admin / Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="login-email"
                type="text"
                autoComplete="username"
                required
                placeholder="chamdan atau chamdan@chamdan.site"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 retro-input text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 retro-input text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 retro-btn-terra disabled:opacity-50 font-mono font-bold uppercase text-xs tracking-wider"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-5 border-t-2 border-dashed border-[var(--border-ink)]/50 text-center">
          <p className="text-[11px] font-mono text-[var(--ink-muted)]">
            Terautentikasi langsung dengan Supabase Auth &bull; Enkripsi SSL
          </p>
        </div>
      </div>
    </div>
  );
}
