"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Subscriber } from "@/types/database";
import {
  Users,
  Send,
  Trash2,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastContent, setBroadcastContent] = useState("");
  const [broadcasting, setBroadcasting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchSubscribers();
  }, []);

  async function fetchSubscribers() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("subscribers")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setSubscribers(data);
      }
    } catch (err) {
      console.error("Fetch subscribers error:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus subscriber ini dari daftar?")) return;
    try {
      const { error } = await supabase.from("subscribers").delete().eq("id", id);
      if (error) throw error;
      fetchSubscribers();
      setStatusMsg({ type: "success", text: "Pelanggan berhasil dihapus." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus pelanggan.";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastContent) return;
    if (subscribers.length === 0) {
      setStatusMsg({
        type: "error",
        text: "Belum ada pelanggan terdaftar untuk menerima siaran.",
      });
      return;
    }

    setBroadcasting(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: broadcastTitle,
          content: broadcastContent,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengirimkan siaran email.");
      }

      setStatusMsg({
        type: "success",
        text: `Siaran email berhasil diproses ke ${json.recipientsCount} pelanggan!`,
      });
      setBroadcastTitle("");
      setBroadcastContent("");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan saat memproses siaran.";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b-2 border-[var(--border-ink)]">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] flex items-center gap-2.5">
          <Users className="w-7 h-7 text-[var(--terra)]" aria-hidden="true" />
          <span>Pelanggan Buletin &amp; Siaran Email</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
          Kelola daftar email pembaca dan kirim buletin pemikiran langsung ke seluruh audiens.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-4 flex items-center gap-3 text-xs font-mono font-bold border-2 ${
            statusMsg.type === "success"
              ? "bg-[var(--petrol-tint)] border-[var(--border-ink)] text-[var(--petrol-ink)]"
              : "bg-[var(--alert-tint)] border-[var(--alert)] text-[var(--alert)]"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="p-6 sm:p-8 retro-card">
        <div className="flex items-center gap-2.5 mb-2">
          <Send className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
          <h2 className="text-lg font-serif font-bold text-[var(--ink)]">
            Kirim Siaran Email (Broadcast)
          </h2>
        </div>
        <p className="text-xs text-[var(--ink-muted)] mb-6">
          Pesan ini akan dikirimkan serentak ke {subscribers.length} alamat email pelanggan terdaftar.
        </p>

        <form onSubmit={handleSendBroadcast} className="space-y-4">
          <div>
            <label htmlFor="sub-title" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
              Subjek / Judul Email *
            </label>
            <input
              id="sub-title"
              type="text"
              required
              placeholder="Risalah Terbaru: Rekonstruksi Nalar Fikih di Era AI"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 retro-input text-xs"
            />
          </div>

          <div>
            <label htmlFor="sub-content" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
              Isi Pesan Email *
            </label>
            <textarea
              id="sub-content"
              required
              rows={5}
              placeholder="Tuliskan isi pesan kabar atau ringkasan risalah di sini..."
              value={broadcastContent}
              onChange={(e) => setBroadcastContent(e.target.value)}
              className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={broadcasting || subscribers.length === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 retro-btn-terra disabled:opacity-50 font-mono font-bold text-xs"
            >
              {broadcasting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Mengirimkan Siaran...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kirim Broadcast ke {subscribers.length} Pelanggan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="retro-card overflow-hidden">
        <div className="p-6 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)]">
          <h2 className="font-serif font-bold text-[var(--ink)] text-base">
            Daftar Pelanggan ({subscribers.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-12" />
            ))}
          </div>
        ) : subscribers.length === 0 ? (
          <div className="p-10 text-center text-sm font-mono text-[var(--ink-muted)]">
            Belum ada pelanggan buletin yang terdaftar.
          </div>
        ) : (
          <div className="divide-y-2 divide-dashed divide-[var(--border-ink)]/40">
            {subscribers.map((s) => (
              <div
                key={s.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[var(--bg-band)]/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#F2D68F] border border-[#241A15] flex items-center justify-center text-[#241A15]">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-[var(--ink)]">
                      {s.email}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] font-mono mt-0.5">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      <span>
                        Bergabung:{" "}
                        {new Date(s.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                  title="Hapus"
                  aria-label={`Hapus subscriber ${s.email}`}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
