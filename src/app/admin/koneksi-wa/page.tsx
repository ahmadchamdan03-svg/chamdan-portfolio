"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Smartphone,
  Plus,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  RefreshCw,
  Database,
  KeyRound,
  Lock,
  Terminal,
  X,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useWaEngine } from "@/components/providers/WaEngineProvider";
import Skeleton from "@/components/ui/Skeleton";

const WA_MIGRATION_SQL = `-- Jalankan di Supabase Dashboard -> SQL Editor
CREATE TABLE IF NOT EXISTS public.wa_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  device_name TEXT NOT NULL,
  phone_number TEXT,
  status TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'scanning')),
  api_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_sessions (
  id TEXT PRIMARY KEY,
  creds JSONB NOT NULL DEFAULT '{}'::jsonb,
  keys JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES public.wa_devices(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_log TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wa_locks (
  device_id TEXT PRIMARY KEY,
  locked_by TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.wa_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_locks ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.wa_devices, public.wa_sessions, public.wa_outbox, public.wa_locks FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wa_devices, public.wa_sessions, public.wa_outbox, public.wa_locks TO authenticated, service_role;

CREATE POLICY "Authenticated users manage wa_devices" ON public.wa_devices FOR ALL TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Authenticated users manage wa_sessions" ON public.wa_sessions FOR ALL TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Authenticated users manage wa_outbox" ON public.wa_outbox FOR ALL TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Authenticated users manage wa_locks" ON public.wa_locks FOR ALL TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);

ALTER TABLE public.wa_devices REPLICA IDENTITY FULL;
ALTER TABLE public.wa_outbox REPLICA IDENTITY FULL;
ALTER TABLE public.wa_locks REPLICA IDENTITY FULL;

ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_outbox;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_locks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.wa_devices;`;

export default function AdminKoneksiWaPage() {
  const {
    tabId,
    devices,
    locks,
    runtimeMap,
    migrationRequired,
    loading,
    errorMessage,
    refreshDevices,
    forgetLocalDeviceCache,
  } = useWaEngine();

  const [modalOpen, setModalOpen] = useState(false);
  const [deviceName, setDeviceName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  async function getAccessToken(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  }

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = deviceName.trim();
    if (!trimmed) {
      return;
    }

    setSubmitting(true);
    setBannerMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Sesi login berakhir. Silakan login kembali.");
      }

      const res = await fetch("/api/wa/devices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ device_name: trimmed }),
      });

      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Gagal menambahkan perangkat WA.");
      }

      setDeviceName("");
      setModalOpen(false);
      await refreshDevices();
      setBannerMsg({
        type: "success",
        text: `Perangkat "${trimmed}" berhasil didaftarkan beserta API Key baru.`,
      });
    } catch (err: unknown) {
      setBannerMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal membuat perangkat.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDevice = async (id: string, name: string) => {
    if (
      !window.confirm(
        `Hapus perangkat "${name}" beserta sesi dan antrean pesannya?`
      )
    ) {
      return;
    }

    setDeletingId(id);
    setBannerMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Sesi login tidak ditemukan.");
      }

      const res = await fetch(`/api/wa/devices?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus perangkat.");
      }

      await forgetLocalDeviceCache(id);
      await refreshDevices();
      setBannerMsg({
        type: "success",
        text: `Perangkat "${name}" telah dihapus.`,
      });
    } catch (err: unknown) {
      setBannerMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus perangkat.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyApiKey = async (id: string, apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setBannerMsg({
        type: "error",
        text: "Gagal menyalin API Key ke clipboard.",
      });
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(WA_MIGRATION_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setBannerMsg({
        type: "error",
        text: "Gagal menyalin skrip SQL migrasi.",
      });
    }
  };

  function renderStatusBadge(status: string) {
    if (status === "connected") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#1E5266] text-[#FFFDF8] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
          <span className="w-2 h-2 rounded-full bg-[#F2D68F]" aria-hidden="true" />
          Connected
        </span>
      );
    }
    if (status === "scanning") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
          <span className="w-2 h-2 rounded-full bg-[#A63D22]" aria-hidden="true" />
          Scanning QR
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[var(--bg-band)] text-[var(--ink)] border border-[var(--border-ink)] font-mono font-bold text-[11px] uppercase">
        Disconnected
      </span>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b-2 border-[var(--border-ink)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
            MULTI-DEVICE & API GATEWAY
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] flex items-center gap-2.5">
            <Smartphone className="w-7 h-7 text-[var(--terra)]" aria-hidden="true" />
            <span>Koneksi WhatsApp</span>
          </h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-2xl">
            Kelola sesi WhatsApp Multi-Device, kunci anti-tabrakan antar-tab, dan API Key publik untuk pengiriman pesan eksternal otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshDevices()}
            className="retro-btn-outline px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={migrationRequired}
            className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Perangkat</span>
          </button>
        </div>
      </div>

      {/* Status / Feedback Banner */}
      {(bannerMsg || errorMessage) && (
        <div
          role="status"
          className={`p-4 border-2 border-[var(--border-ink)] flex items-start gap-3 ${
            bannerMsg?.type === "success"
              ? "bg-[#F2D68F] text-[#241A15]"
              : "bg-[var(--bg-card)] text-[var(--ink)]"
          }`}
        >
          <AlertCircle
            className="w-5 h-5 shrink-0 text-[var(--terra)] mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm font-medium">
            {bannerMsg?.text || errorMessage}
          </div>
        </div>
      )}

      {/* Database Migration Notice if tables do not exist yet */}
      {migrationRequired && (
        <div className="retro-card p-6 border-2 border-[var(--border-ink)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-[var(--border-ink)]">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
              <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
                Inisialisasi Tabel Supabase Diperlukan
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="retro-btn-mustard px-3.5 py-1.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
            >
              {copiedSql ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>SQL Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Salin SQL Migrasi</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            Tabel <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_devices</code>,{" "}
            <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_sessions</code>,{" "}
            <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_outbox</code>, dan{" "}
            <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_locks</code>{" "}
            belum ditemukan di proyek Supabase Anda. Salin SQL migrasi dari tombol di atas (atau dari file{" "}
            <code className="font-mono text-xs">supabase/migrations/20261127170000_create_wa_gateway.sql</code>), jalankan di Supabase SQL Editor, lalu klik <strong>Muat Ulang</strong>.
          </p>
        </div>
      )}

      {/* Devices Table */}
      <div className="retro-card overflow-hidden">
        <div className="p-5 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
              Daftar Perangkat Terdaftar
            </h2>
            <p className="text-xs text-[var(--ink-muted)] font-mono">
              ID Tab Browser Aktif: {tabId}
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[var(--bg-card)] border border-[var(--border-ink)] font-mono font-bold text-xs text-[var(--ink)]">
            {devices.length} Perangkat
          </span>
        </div>

        {loading && devices.length === 0 ? (
          <div className="p-6 space-y-3">
            <Skeleton className="w-full h-12" />
            <Skeleton className="w-full h-12" />
          </div>
        ) : devices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Smartphone
              className="w-10 h-10 mx-auto text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <h3 className="font-serif font-bold text-lg text-[var(--ink)]">
              Belum Ada Perangkat WhatsApp
            </h3>
            <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
              Tambahkan perangkat baru untuk mendapatkan API Key unik dan memindai QR Code WhatsApp Multi-Device.
            </p>
            {!migrationRequired && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 mt-2"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Perangkat Pertama</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[var(--border-ink)] bg-[var(--bg-paper)] font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  <th className="py-3 px-4">Nama Perangkat</th>
                  <th className="py-3 px-4">Nomor WA</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Lock Sesi</th>
                  <th className="py-3 px-4">API Key</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)] text-sm">
                {devices.map((device) => {
                  const liveStatus =
                    runtimeMap[device.id]?.status || device.status;
                  const livePhone =
                    runtimeMap[device.id]?.phoneNumber || device.phone_number;
                  const lock = locks[device.id];
                  const lockActive =
                    lock && new Date(lock.expires_at).getTime() > Date.now();
                  const isMine = lockActive && lock.locked_by === tabId;

                  return (
                    <tr
                      key={device.id}
                      className="hover:bg-[var(--bg-band)] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-serif font-bold text-[var(--ink)]">
                        <Link
                          href={`/admin/koneksi-wa/${device.id}`}
                          className="hover:text-[var(--terra)] underline decoration-1 underline-offset-4"
                        >
                          {device.device_name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[var(--ink)]">
                        {livePhone ? `+${livePhone}` : "Belum tertaut"}
                      </td>
                      <td className="py-3.5 px-4">
                        {renderStatusBadge(liveStatus)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs">
                        {lockActive ? (
                          <span className="inline-flex items-center gap-1 text-[var(--ink)]">
                            <Lock className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                            {isMine ? "Tab Ini" : "Tab Lain"}
                          </span>
                        ) : (
                          <span className="text-[var(--ink-muted)]">Siaga</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <code className="px-2 py-1 bg-[var(--bg-paper)] border border-[var(--border-ink)] font-mono text-xs text-[var(--ink)]">
                            {device.api_key.slice(0, 8)}...{device.api_key.slice(-4)}
                          </code>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopyApiKey(device.id, device.api_key)
                            }
                            aria-label={`Salin API Key ${device.device_name}`}
                            className="retro-btn-outline px-2.5 py-1 text-[11px] font-mono font-bold inline-flex items-center gap-1"
                          >
                            {copiedId === device.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy API Key</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/koneksi-wa/${device.id}`}
                            className="retro-btn-petrol px-3 py-1.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Kelola</span>
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === device.id}
                            onClick={() =>
                              void handleDeleteDevice(
                                device.id,
                                device.device_name
                              )
                            }
                            aria-label={`Hapus perangkat ${device.device_name}`}
                            className="retro-btn-outline px-2.5 py-1.5 text-xs font-mono font-bold text-[var(--terra)] inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* External API Endpoint Reference */}
      <div className="retro-card p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b-2 border-[var(--border-ink)]">
          <Terminal className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
          <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
            Spesifikasi Endpoint API Gateway Eksternal
          </h2>
        </div>
        <p className="text-sm text-[var(--ink-muted)]">
          Gunakan header <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">Authorization: Bearer &lt;api_key&gt;</code> untuk mengantrekan pesan ke{" "}
          <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_outbox</code> secara terprogram:
        </p>
        <pre className="p-4 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] overflow-x-auto font-mono text-xs text-[var(--ink)] leading-relaxed">
{`curl -X POST https://www.chamdan.site/api/v1/send-message \\
  -H "Authorization: Bearer cw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "recipient": "6281234567890",
    "message": "Assalamualaikum, pesan otomatis dari Chamdan WA Gateway."
  }'`}
        </pre>
      </div>

      {/* Add Device Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-wa-device-title"
            className="retro-card w-full max-w-md p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-ink)]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                <h2
                  id="add-wa-device-title"
                  className="font-serif font-bold text-lg text-[var(--ink)]"
                >
                  Tambah Perangkat WhatsApp
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal tambah perangkat"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="space-y-4">
              <div>
                <label
                  htmlFor="wa-device-name"
                  className="block font-mono text-xs font-bold uppercase text-[var(--ink)] mb-1.5"
                >
                  Nama Identitas Perangkat
                </label>
                <input
                  id="wa-device-name"
                  type="text"
                  required
                  autoFocus
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="Contoh: Bot Notifikasi Dzaween"
                  className="retro-input w-full px-3.5 py-2.5 text-sm"
                />
                <p className="text-xs text-[var(--ink-muted)] mt-1.5">
                  API Key berbasis UUID akan dibuat otomatis setelah perangkat disimpan.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="retro-btn-outline px-4 py-2 text-xs font-mono font-bold uppercase"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || !deviceName.trim()}
                  className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase disabled:opacity-50"
                >
                  {submitting ? "Menyimpan..." : "Simpan Perangkat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
