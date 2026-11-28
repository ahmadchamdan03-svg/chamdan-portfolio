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
  QrCode,
  CheckCircle2,
  ArrowRight,
  LogIn,
  BookOpen,
  ShieldAlert,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useWaEngine } from "@/components/providers/WaEngineProvider";
import type { WaDevice } from "@/types/database";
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

type WizardStep = "name" | "scan" | "apikey";
type TutorialTab = "nextjs" | "php" | "curl";

const TUTORIAL_SNIPPETS: Record<TutorialTab, string> = {
  nextjs: `// Panggil dari API Route / Server Action web lain (sisi server)
const res = await fetch("https://www.chamdan.site/api/v1/send-message", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.WA_GATEWAY_TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    recipient: "081234567890",
    message: "Assalamualaikum, pesan otomatis dari web eksternal.",
  }),
});

const data = await res.json();
// HTTP 201 -> { success: true, outbox: { id, status: "pending", ... } }`,
  php: `<?php
// Panggil dari backend PHP / Laravel (controller / job)
$ch = curl_init("https://www.chamdan.site/api/v1/send-message");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer " . env("WA_GATEWAY_TOKEN"),
        "Content-Type: application/json",
    ],
    CURLOPT_POSTFIELDS => json_encode([
        "recipient" => "6281234567890",
        "message" => "Assalamualaikum, notifikasi pembayaran berhasil.",
    ]),
]);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE); // 201 jika berhasil masuk antrean`,
  curl: `curl -X POST https://www.chamdan.site/api/v1/send-message \\
  -H "Authorization: Bearer cw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "recipient": "6281234567890",
    "message": "Halo, uji pengiriman pesan dari terminal."
  }'`,
};

export default function AdminKoneksiWaPage() {
  const {
    tabId,
    authChecked,
    authenticated,
    devices,
    locks,
    runtimeMap,
    qrDataUrls,
    migrationRequired,
    loading,
    errorMessage,
    refreshDevices,
    startSession,
    forgetLocalDeviceCache,
  } = useWaEngine();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<WizardStep>("name");
  const [deviceName, setDeviceName] = useState("");
  const [createdDevice, setCreatedDevice] = useState<WaDevice | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [needsRelogin, setNeedsRelogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [startingQr, setStartingQr] = useState(false);
  const [isRemoteHost, setIsRemoteHost] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedWizardKey, setCopiedWizardKey] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialTab, setTutorialTab] = useState<TutorialTab>("nextjs");
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      setIsRemoteHost(host !== "localhost" && host !== "127.0.0.1");
    }
  }, []);

  useEffect(() => {
    if (!modalOpen && !tutorialOpen) {
      return;
    }

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.dataset.modalOpen = "true";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
        setTutorialOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      delete document.body.dataset.modalOpen;
    };
  }, [modalOpen, tutorialOpen]);

  // Auto-advance from Step 2 (Scan Tautan WA) to Step 3 (API Key) once connected.
  useEffect(() => {
    if (!modalOpen || modalStep !== "scan" || !createdDevice) {
      return;
    }
    const liveStatus =
      runtimeMap[createdDevice.id]?.status ||
      devices.find((d) => d.id === createdDevice.id)?.status ||
      createdDevice.status;

    if (liveStatus === "connected") {
      setModalStep("apikey");
      setBannerMsg({
        type: "success",
        text: `Perangkat "${createdDevice.device_name}" berhasil terhubung ke WhatsApp dan API Key siap dipakai.`,
      });
    }
  }, [createdDevice, devices, modalOpen, modalStep, runtimeMap]);

  async function getFreshAccessToken(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return data.session.access_token;
    }
    const { data: refreshed } = await supabase.auth.refreshSession();
    return refreshed.session?.access_token || null;
  }

  function openAddWizard() {
    setModalStep("name");
    setDeviceName("");
    setCreatedDevice(null);
    setModalError(null);
    setNeedsRelogin(false);
    setCopiedWizardKey(false);
    setModalOpen(true);
  }

  async function triggerQrInWizard(deviceId: string) {
    setStartingQr(true);
    setModalError(null);
    try {
      const result = await startSession(deviceId);
      if (!result.ok) {
        setModalError(
          result.error || "Gagal memulai sesi QR Baileys pada server."
        );
      }
    } catch (err: unknown) {
      setModalError(
        err instanceof Error ? err.message : "Gagal memuat QR Code WhatsApp."
      );
    } finally {
      setStartingQr(false);
    }
  }

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = deviceName.trim();
    if (!trimmed) {
      setModalError("Nama identitas perangkat wajib diisi.");
      return;
    }

    setSubmitting(true);
    setModalError(null);
    setNeedsRelogin(false);
    setBannerMsg(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);

    try {
      const token = await getFreshAccessToken();
      if (!token) {
        setNeedsRelogin(true);
        throw new Error(
          "Sesi login admin tidak aktif. Silakan masuk terlebih dahulu melalui /login agar perangkat dapat disimpan ke database."
        );
      }

      const postDevice = (bearer: string) =>
        fetch("/api/wa/devices", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${bearer}`,
          },
          body: JSON.stringify({ device_name: trimmed }),
        });

      let res = await postDevice(token);
      if (res.status === 401) {
        const { data: refreshed } = await supabase.auth.refreshSession();
        const retryToken = refreshed.session?.access_token;
        if (retryToken) {
          res = await postDevice(retryToken);
        }
      }

      const rawText = await res.text();
      let json: { device?: WaDevice; error?: string } = {};
      try {
        json = JSON.parse(rawText) as { device?: WaDevice; error?: string };
      } catch {
        json = {
          error: rawText || `Server merespons status HTTP ${res.status}.`,
        };
      }

      if (res.status === 401) {
        setNeedsRelogin(true);
        throw new Error(
          "Token sesi admin ditolak atau kedaluwarsa (401). Silakan login ulang di /login."
        );
      }

      if (!res.ok || !json.device) {
        throw new Error(
          json.error || `Gagal menyimpan perangkat (HTTP ${res.status}).`
        );
      }

      const newDevice = json.device;
      setCreatedDevice(newDevice);
      setModalStep("scan");
      void refreshDevices();
      void triggerQrInWizard(newDevice.id);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setModalError(
          "Permintaan ke server melebihi batas waktu 20 detik. Periksa koneksi jaringan lalu coba lagi."
        );
      } else {
        setModalError(
          err instanceof Error ? err.message : "Gagal menyimpan perangkat."
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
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
      const token = await getFreshAccessToken();
      if (!token) {
        throw new Error("Sesi login admin belum aktif. Silakan masuk via /login.");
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

  const handleCopyWizardKey = async () => {
    if (!createdDevice?.api_key) {
      return;
    }
    try {
      await navigator.clipboard.writeText(createdDevice.api_key);
      setCopiedWizardKey(true);
      window.setTimeout(() => setCopiedWizardKey(false), 2000);
    } catch {
      setModalError("Gagal menyalin API Key ke clipboard.");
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

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(TUTORIAL_SNIPPETS[tutorialTab]);
      setCopiedSnippet(true);
      window.setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {
      setBannerMsg({
        type: "error",
        text: "Gagal menyalin contoh kode integrasi.",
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

  const wizardLiveStatus = createdDevice
    ? runtimeMap[createdDevice.id]?.status ||
      devices.find((d) => d.id === createdDevice.id)?.status ||
      createdDevice.status
    : "disconnected";
  const wizardPhone = createdDevice
    ? runtimeMap[createdDevice.id]?.phoneNumber ||
      devices.find((d) => d.id === createdDevice.id)?.phone_number ||
      createdDevice.phone_number
    : null;
  const wizardQrUrl = createdDevice ? qrDataUrls[createdDevice.id] || null : null;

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
            onClick={() => setTutorialOpen(true)}
            className="retro-btn-mustard px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Tutorial / Tata Cara</span>
          </button>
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
            onClick={openAddWizard}
            disabled={migrationRequired}
            className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Perangkat</span>
          </button>
        </div>
      </div>

      {/* Explicit Admin Auth Required Banner */}
      {authChecked && !authenticated && (
        <div
          role="alert"
          className="retro-card p-5 border-2 border-[#241A15] bg-[#F2D68F] text-[#241A15] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <LogIn className="w-5 h-5 shrink-0 mt-0.5 text-[#A63D22]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-serif font-bold text-base text-[#241A15]">
                Sesi Login Admin Belum Aktif
              </p>
              <p className="text-xs text-[#241A15] leading-relaxed">
                Untuk menyimpan perangkat baru, menautkan QR WhatsApp, dan melihat API Key dari Supabase, silakan masuk terlebih dahulu menggunakan akun Admin.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 shrink-0"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Masuk ke /login</span>
          </Link>
        </div>
      )}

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
              Tambahkan perangkat baru, pindai QR Code WhatsApp Multi-Device, lalu dapatkan API Key unik Anda.
            </p>
            {!migrationRequired && (
              <button
                type="button"
                onClick={openAddWizard}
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
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[var(--border-ink)]">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
            <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
              Spesifikasi Endpoint API Gateway Eksternal
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setTutorialOpen(true)}
            className="retro-btn-mustard px-3 py-1.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lihat Panduan Lengkap</span>
          </button>
        </div>
        <p className="text-sm text-[var(--ink-muted)]">
          Gunakan header <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">Authorization: Bearer &lt;api_key&gt;</code> untuk mengantrekan pesan ke{" "}
          <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">wa_outbox</code> secara terprogram. Setiap pesan yang dikirim melalui token API otomatis diakhiri teks{" "}
          <code className="font-mono text-xs bg-[var(--bg-band)] px-1.5 py-0.5 border border-[var(--border-ink)]">Sent by Usth. Halwaa via chamdan.site</code>:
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

      {/* 3-Step Wizard Modal: 1. Nama -> 2. Scan Tautan WA -> 3. API Key */}
      {modalOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-wa-device-title"
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            className="retro-card w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-ink)]">
              <div className="flex items-center gap-2">
                {modalStep === "name" ? (
                  <Smartphone className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                ) : modalStep === "scan" ? (
                  <QrCode className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                ) : (
                  <KeyRound className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                )}
                <h2
                  id="add-wa-device-title"
                  className="font-serif font-bold text-lg text-[var(--ink)]"
                >
                  {modalStep === "name"
                    ? "Tambah Perangkat WhatsApp"
                    : modalStep === "scan"
                    ? `Scan Tautan WA: ${createdDevice?.device_name || ""}`
                    : `API Key: ${createdDevice?.device_name || ""}`}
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

            {/* 3-Step Indicator */}
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] font-bold uppercase">
              <div
                className={`px-2.5 py-1.5 border border-[#241A15] text-center ${
                  modalStep === "name"
                    ? "bg-[#F2D68F] text-[#241A15]"
                    : "bg-[#1E5266] text-[#FFFDF8]"
                }`}
              >
                1. Nama
              </div>
              <div
                className={`px-2.5 py-1.5 border border-[#241A15] text-center ${
                  modalStep === "scan"
                    ? "bg-[#F2D68F] text-[#241A15]"
                    : modalStep === "apikey"
                    ? "bg-[#1E5266] text-[#FFFDF8]"
                    : "bg-[var(--bg-band)] text-[var(--ink-muted)]"
                }`}
              >
                2. Scan WA
              </div>
              <div
                className={`px-2.5 py-1.5 border border-[#241A15] text-center ${
                  modalStep === "apikey"
                    ? "bg-[#F2D68F] text-[#241A15]"
                    : "bg-[var(--bg-band)] text-[var(--ink-muted)]"
                }`}
              >
                3. API Key
              </div>
            </div>

            {/* Inline Error Box Inside Modal */}
            {modalError && (
              <div
                role="alert"
                className="p-3.5 border-2 border-[var(--alert)] bg-[var(--alert-tint)] text-[var(--alert)] text-xs space-y-2.5"
              >
                <div className="flex items-start gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{modalError}</span>
                </div>
                {needsRelogin && (
                  <div>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#241A15] text-[#FFFDF8] font-mono font-bold text-[11px] uppercase"
                    >
                      <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Masuk di Halaman Login</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Input Nama */}
            {modalStep === "name" && (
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
                    Setelah disimpan, QR Code tautan WhatsApp akan langsung dimunculkan agar bisa langsung Anda pindai.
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
                    className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <span>
                      {submitting ? "Menyimpan..." : "Simpan & Scan Tautan WA"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Scan Tautan WA */}
            {modalStep === "scan" && createdDevice && (
              <div className="space-y-4">
                <div className="p-5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] flex flex-col items-center text-center space-y-3">
                  {wizardQrUrl ? (
                    <>
                      <div className="p-3 bg-[#FBF5EA] border-2 border-[#241A15] shadow-[4px_4px_0_#241A15]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={wizardQrUrl}
                          alt={`QR Code WhatsApp untuk ${createdDevice.device_name}`}
                          width={240}
                          height={240}
                          className="w-56 h-56 object-contain"
                        />
                      </div>
                      <p className="text-xs text-[var(--ink)] max-w-sm leading-relaxed">
                        Buka <strong>WhatsApp &gt; Perangkat Tertaut &gt; Tautkan Perangkat</strong> di ponsel Anda lalu pindai QR di atas. API Key akan otomatis tampil setelah tertaut.
                      </p>
                    </>
                  ) : (
                    <div className="py-8 space-y-2.5">
                      <RefreshCw
                        className={`w-8 h-8 mx-auto text-[var(--terra)] ${
                          startingQr || wizardLiveStatus === "scanning"
                            ? "animate-spin"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                      <p className="font-mono text-xs text-[var(--ink)]">
                        {startingQr
                          ? "Menghubungi server WhatsApp dan membuat QR Code..."
                          : "Menunggu QR Code dari socket Baileys..."}
                      </p>
                    </div>
                  )}
                </div>

                {isRemoteHost && (
                  <div className="p-3 border border-[var(--border-ink)] bg-[var(--bg-band)] text-xs text-[var(--ink)] leading-relaxed">
                    <strong>Catatan Vercel Serverless:</strong> Jika pemindaian QR berhenti sebelum pairing selesai karena lambda serverless tidur, lanjutkan langkah ke API Key lalu buka halaman perangkat ini melalui server Node persisten (<code className="font-mono">npm run start</code>).
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={startingQr}
                    onClick={() => void triggerQrInWizard(createdDevice.id)}
                    className="retro-btn-outline px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Muat Ulang QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalStep("apikey")}
                    className="retro-btn-mustard px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
                  >
                    <span>
                      {wizardLiveStatus === "connected"
                        ? "Lihat API Key"
                        : "Lanjut & Tampilkan API Key"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: API Key Ready */}
            {modalStep === "apikey" && createdDevice && (
              <div className="space-y-4">
                <div className="p-4 border-2 border-[#241A15] bg-[#F2D68F] text-[#241A15] space-y-1">
                  <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase">
                    <CheckCircle2 className="w-4 h-4 text-[#1E5266]" aria-hidden="true" />
                    <span>
                      {wizardLiveStatus === "connected"
                        ? `Terhubung ke WhatsApp ${wizardPhone ? `+${wizardPhone}` : ""}`
                        : "Perangkat Tersimpan & API Key Dibuat"}
                    </span>
                  </div>
                  <p className="text-xs text-[#241A15]">
                    Simpan atau salin API Key berikut untuk integrasi endpoint <code className="font-mono font-bold">/api/v1/send-message</code>.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block font-mono text-xs font-bold uppercase text-[var(--ink)]">
                    API Key Perangkat
                  </label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2.5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] font-mono text-xs text-[var(--ink)] break-all">
                      {createdDevice.api_key}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopyWizardKey()}
                      className="retro-btn-terra px-3.5 py-2.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 shrink-0"
                    >
                      {copiedWizardKey ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="retro-btn-outline px-4 py-2 text-xs font-mono font-bold uppercase"
                  >
                    Tutup
                  </button>
                  <Link
                    href={`/admin/koneksi-wa/${createdDevice.id}`}
                    className="retro-btn-petrol px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Buka Detail & Log Outbox</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pop-Up Tutorial / Tata Cara Integrasi API & Multi-Device */}
      {tutorialOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setTutorialOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tutorial-wa-title"
            data-lenis-prevent
            className="retro-card w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 p-5 sm:p-6 pb-4 border-b-2 border-[var(--border-ink)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[var(--terra)] shrink-0" aria-hidden="true" />
                <div>
                  <h2
                    id="tutorial-wa-title"
                    className="font-serif font-bold text-lg sm:text-xl text-[var(--ink)]"
                  >
                    Tutorial & Tata Cara Pakai API Key WA Gateway
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] font-mono">
                    Panduan integrasi endpoint antar-website untuk Haflah, A&apos;lawna, Dzaween, atau sistem lain
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTutorialOpen(false)}
                aria-label="Tutup pop-up tutorial"
                className="p-1.5 retro-btn-outline shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5"
            >
              {/* Step 1: Alur Perangkat */}
            <div className="p-4 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] space-y-2">
              <h3 className="font-mono font-bold text-xs uppercase text-[var(--terra)]">
                1. Hubungkan Perangkat & Ambil API Key
              </h3>
              <ol className="text-xs sm:text-sm text-[var(--ink)] space-y-1.5 list-decimal list-inside leading-relaxed">
                <li>
                  Klik <strong>Tambah Perangkat</strong>, isi nama identitas bot/perangkat, lalu pindai QR Code lewat menu <strong>WhatsApp &gt; Perangkat Tertaut</strong>.
                </li>
                <li>
                  Setelah tertaut atau masuk ke tahap API Key, klik <strong>Salin / Copy API Key</strong> (format <code className="font-mono text-xs bg-[var(--bg-band)] px-1 border border-[var(--border-ink)]">cw_...</code>).
                </li>
              </ol>
            </div>

            {/* Step 2: Pengaturan Endpoint */}
            <div className="p-4 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] space-y-3">
              <h3 className="font-mono font-bold text-xs uppercase text-[var(--terra)]">
                2. Pengaturan Request Endpoint di Web Lain
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-ink)]">
                  <span className="block font-mono font-bold uppercase text-[10px] text-[var(--ink-muted)]">
                    Method & URL Endpoint
                  </span>
                  <code className="font-mono font-bold text-[var(--ink)] break-all">
                    POST https://www.chamdan.site/api/v1/send-message
                  </code>
                </div>
                <div className="p-2.5 bg-[var(--bg-card)] border border-[var(--border-ink)]">
                  <span className="block font-mono font-bold uppercase text-[10px] text-[var(--ink-muted)]">
                    Header Wajib
                  </span>
                  <code className="font-mono font-bold text-[var(--ink)] break-all">
                    Authorization: Bearer &lt;API_KEY&gt;
                  </code>
                </div>
              </div>

              <ul className="text-xs text-[var(--ink)] space-y-1.5 list-disc list-inside leading-relaxed">
                <li>
                  <strong>Body JSON:</strong> <code className="font-mono bg-[var(--bg-band)] px-1 border border-[var(--border-ink)]">recipient</code> (mendukung alias <code className="font-mono">to</code> / <code className="font-mono">phone</code> / <code className="font-mono">number</code> dengan format <code className="font-mono">08...</code>, <code className="font-mono">628...</code>, atau ID grup <code className="font-mono">...@g.us</code>) dan <code className="font-mono bg-[var(--bg-band)] px-1 border border-[var(--border-ink)]">message</code> (atau <code className="font-mono">text</code>).
                </li>
                <li>
                  <strong>Akhiran Otomatis:</strong> Setiap pesan yang dikirim melalui token API otomatis diakhiri baris <code className="font-mono bg-[var(--bg-band)] px-1 border border-[var(--border-ink)]">Sent by Usth. Halwaa via chamdan.site</code>.
                </li>
              </ul>

              <div className="p-3 bg-[#F2D68F] text-[#241A15] border border-[#241A15] flex items-start gap-2 text-xs">
                <ShieldAlert className="w-4 h-4 shrink-0 text-[#A63D22] mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Keamanan & CORS:</strong> Panggil endpoint ini dari <strong>backend / server</strong> web lain (Next.js API Route, PHP/Laravel, Node/Python), bukan langsung dari JavaScript frontend browser, agar API Key tidak bocor dan bebas CORS.
                </span>
              </div>
            </div>

            {/* Step 3: Code Snippets Tabs */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "nextjs", label: "Next.js / Node.js" },
                      { id: "php", label: "PHP / Laravel" },
                      { id: "curl", label: "cURL" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setTutorialTab(tab.id);
                        setCopiedSnippet(false);
                      }}
                      className={`px-3 py-1.5 text-xs font-mono font-bold uppercase border-2 border-[#241A15] transition-colors ${
                        tutorialTab === tab.id
                          ? "bg-[#F2D68F] text-[#241A15]"
                          : "bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopySnippet()}
                  className="retro-btn-outline px-3 py-1.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
                >
                  {copiedSnippet ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kode Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin Kode</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-3.5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] overflow-x-auto font-mono text-xs text-[var(--ink)] leading-relaxed">
                {TUTORIAL_SNIPPETS[tutorialTab]}
              </pre>
            </div>

            {/* Step 4: Respons & Operasional Pengiriman */}
            <div className="p-4 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] space-y-1.5 text-xs text-[var(--ink)] leading-relaxed">
              <p className="font-mono font-bold uppercase text-[11px] text-[var(--terra)]">
                3. Status Respons & Pengiriman Nyata
              </p>
              <p>
                <strong>201 Created:</strong> Token valid dan pesan masuk antrean <code className="font-mono">wa_outbox</code> (<code className="font-mono">pending</code>). <strong>401 Unauthorized:</strong> Token kosong atau tidak cocok. <strong>400 Bad Request:</strong> Payload tidak lengkap.
              </p>
              <p>
                Agar antrean <code className="font-mono">pending</code> otomatis terkirim ke WhatsApp penerima secara real-time, pastikan ada 1 server Node persisten (<code className="font-mono">npm run start</code> atau VPS) yang membuka halaman Admin ini dalam status login dan perangkat berstatus <strong>Connected</strong>.
              </p>
            </div>
            </div>

            <div className="shrink-0 px-5 sm:px-6 py-4 border-t-2 border-[var(--border-ink)] bg-[var(--bg-band)] flex justify-end">
              <button
                type="button"
                onClick={() => setTutorialOpen(false)}
                className="retro-btn-terra px-5 py-2 text-xs font-mono font-bold uppercase"
              >
                Mengerti & Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
