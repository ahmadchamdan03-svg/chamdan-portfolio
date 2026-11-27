"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  QrCode,
  Smartphone,
  Power,
  LogOut,
  Send,
  RefreshCw,
  Copy,
  Check,
  Lock,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useWaEngine } from "@/components/providers/WaEngineProvider";
import type { WaDevice, WaOutbox } from "@/types/database";
import Skeleton from "@/components/ui/Skeleton";
import AdminLoadingSkeleton from "@/components/admin/AdminLoadingSkeleton";

function AdminKoneksiWaDetailContent() {
  const params = useParams<{ id: string }>();
  const deviceId = params?.id || "";

  const {
    tabId,
    devices,
    locks,
    runtimeMap,
    qrDataUrls,
    startSession,
    stopSession,
    logoutSession,
    processOutboxItem,
    sendTestMessage,
  } = useWaEngine();

  const [device, setDevice] = useState<WaDevice | null>(null);
  const [outboxLogs, setOutboxLogs] = useState<WaOutbox[]>([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const [testRecipient, setTestRecipient] = useState("");
  const [testMessage, setTestMessage] = useState(
    "Assalamualaikum, pengujian koneksi WhatsApp Gateway Chamdan CMS berhasil."
  );
  const [sendingTest, setSendingTest] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadDetailAndLogs = useCallback(async () => {
    if (!deviceId) {
      return;
    }
    setLoadingPage(true);
    try {
      const [{ data: devRow }, { data: logsData }] = await Promise.all([
        supabase
          .from("wa_devices")
          .select("*")
          .eq("id", deviceId)
          .maybeSingle(),
        supabase
          .from("wa_outbox")
          .select("*")
          .eq("device_id", deviceId)
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      if (devRow) {
        setDevice(devRow as WaDevice);
      }
      if (logsData) {
        setOutboxLogs(logsData as WaOutbox[]);
      }
    } finally {
      setLoadingPage(false);
    }
  }, [deviceId]);

  useEffect(() => {
    void loadDetailAndLogs();
  }, [loadDetailAndLogs]);

  // Keep local device record synced when global context updates
  useEffect(() => {
    const matched = devices.find((d) => d.id === deviceId);
    if (matched) {
      setDevice(matched);
    }
  }, [deviceId, devices]);

  // Subscribe to Realtime changes on wa_outbox for this specific device
  useEffect(() => {
    if (!deviceId) {
      return;
    }

    const channel = supabase
      .channel(`wa-outbox-detail-${deviceId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "wa_outbox",
          filter: `device_id=eq.${deviceId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const added = payload.new as WaOutbox;
            setOutboxLogs((prev) => {
              if (prev.some((x) => x.id === added.id)) {
                return prev;
              }
              return [added, ...prev].slice(0, 30);
            });
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const updated = payload.new as WaOutbox;
            setOutboxLogs((prev) =>
              prev.map((row) => (row.id === updated.id ? updated : row))
            );
          } else if (payload.eventType === "DELETE" && payload.old) {
            const removed = payload.old as { id?: string };
            if (removed.id) {
              setOutboxLogs((prev) => prev.filter((r) => r.id !== removed.id));
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [deviceId]);

  const runtime = runtimeMap[deviceId];
  const effectiveStatus = runtime?.status || device?.status || "disconnected";
  const effectivePhone = runtime?.phoneNumber || device?.phone_number || null;
  const qrDataUrl = qrDataUrls[deviceId] || null;

  const lock = locks[deviceId];
  const lockActive =
    lock && new Date(lock.expires_at).getTime() > Date.now();
  const lockedByOther = Boolean(lockActive && lock.locked_by !== tabId);

  const handleStartScan = async () => {
    setActionBusy(true);
    setNotice(null);
    try {
      const res = await startSession(deviceId);
      if (!res.ok) {
        setNotice({ type: "error", text: res.error || "Gagal memulai scan QR." });
      } else {
        setNotice({
          type: "success",
          text: "Sesi Baileys dimulai. Tunggu QR Code muncul lalu pindai dari aplikasi WhatsApp di ponsel Anda.",
        });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setActionBusy(true);
    setNotice(null);
    try {
      const res = await stopSession(deviceId);
      if (!res.ok) {
        setNotice({ type: "error", text: res.error || "Gagal memutus koneksi." });
      } else {
        setNotice({ type: "success", text: "Socket perangkat berhasil diputus." });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleLogoutWa = async () => {
    if (
      !window.confirm(
        "Logout akan menghapus kredensial sesi WhatsApp perangkat ini sehingga perlu scan QR ulang. Lanjutkan?"
      )
    ) {
      return;
    }
    setActionBusy(true);
    setNotice(null);
    try {
      const res = await logoutSession(deviceId);
      if (!res.ok) {
        setNotice({ type: "error", text: res.error || "Gagal logout perangkat." });
      } else {
        setNotice({
          type: "success",
          text: "Kredensial WhatsApp berhasil dihapus dari server dan IndexedDB browser.",
        });
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testRecipient.trim() || !testMessage.trim()) {
      return;
    }

    setSendingTest(true);
    setNotice(null);
    try {
      const res = await sendTestMessage(
        deviceId,
        testRecipient.trim(),
        testMessage.trim()
      );
      if (!res.ok) {
        setNotice({
          type: "error",
          text: res.error || "Pengiriman pesan uji gagal.",
        });
      } else {
        setNotice({
          type: "success",
          text: "Pesan uji berhasil dikirim dan tercatat di wa_outbox.",
        });
      }
      await loadDetailAndLogs();
    } finally {
      setSendingTest(false);
    }
  };

  const handleRetryOutbox = async (outboxId: string) => {
    setRetryingId(outboxId);
    setNotice(null);
    try {
      await supabase
        .from("wa_outbox")
        .update({ status: "pending", error_log: null })
        .eq("id", outboxId);

      const res = await processOutboxItem(deviceId, outboxId);
      if (!res.ok) {
        setNotice({
          type: "error",
          text: res.error || "Gagal memproses ulang pesan.",
        });
      } else {
        setNotice({
          type: "success",
          text: "Pesan berhasil diproses ulang.",
        });
      }
      await loadDetailAndLogs();
    } finally {
      setRetryingId(null);
    }
  };

  const handleCopyKey = async () => {
    if (!device?.api_key) {
      return;
    }
    await navigator.clipboard.writeText(device.api_key);
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 2000);
  };

  if (loadingPage && !device) {
    return (
      <div className="space-y-6">
        <Skeleton className="w-48 h-8" />
        <Skeleton className="w-full h-64" />
        <Skeleton className="w-full h-64" />
      </div>
    );
  }

  if (!device) {
    return (
      <div className="retro-card p-8 space-y-4">
        <h1 className="font-serif font-bold text-xl text-[var(--ink)]">
          Perangkat Tidak Ditemukan
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">
          ID perangkat tidak terdaftar di tabel <code className="font-mono">wa_devices</code> atau telah dihapus.
        </p>
        <Link
          href="/admin/koneksi-wa"
          className="retro-btn-outline px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Daftar Perangkat</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Header */}
      <div className="pb-6 border-b-2 border-[var(--border-ink)] space-y-3">
        <Link
          href="/admin/koneksi-wa"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[var(--ink-muted)] hover:text-[var(--terra)]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Daftar Koneksi WA</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)]">
              {device.device_name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-2 font-mono text-xs text-[var(--ink-muted)]">
              <span>Device ID: {device.id}</span>
              <span>|</span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[var(--terra)]" aria-hidden="true" />
                {lockActive
                  ? lockedByOther
                    ? `Dikunci Tab Lain (${lock.locked_by.slice(0, 12)})`
                    : "Dikendalikan Tab Ini (Heartbeat 15d)"
                  : "Lock Bebas"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyKey()}
              className="retro-btn-mustard px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
            >
              {copiedKey ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>API Key Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Salin API Key</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void loadDetailAndLogs()}
              className="retro-btn-outline px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Segarkan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Notice */}
      {(notice || runtime?.lastError) && (
        <div
          role="status"
          className={`p-4 border-2 border-[var(--border-ink)] flex items-start gap-3 ${
            notice?.type === "success"
              ? "bg-[#F2D68F] text-[#241A15]"
              : "bg-[var(--bg-card)] text-[var(--ink)]"
          }`}
        >
          <AlertTriangle
            className="w-5 h-5 shrink-0 text-[var(--terra)] mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm">
            {notice?.text || runtime?.lastError}
          </div>
        </div>
      )}

      {/* Top Grid: Connection Status / QR + Test Sender */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Connection & QR Panel */}
        <div className="retro-card p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-ink)]">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
                  Status Koneksi & Pemindaian QR
                </h2>
              </div>
              <span
                className={`px-2.5 py-0.5 border border-[#241A15] font-mono font-bold text-[11px] uppercase ${
                  effectiveStatus === "connected"
                    ? "bg-[#1E5266] text-[#FFFDF8]"
                    : effectiveStatus === "scanning"
                    ? "bg-[#F2D68F] text-[#241A15]"
                    : "bg-[var(--bg-band)] text-[var(--ink)]"
                }`}
              >
                {effectiveStatus}
              </span>
            </div>

            {effectiveStatus === "connected" ? (
              <div className="p-5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] space-y-2">
                <div className="flex items-center gap-2 text-[#1E5266] font-mono font-bold text-xs uppercase">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Perangkat Terhubung Aktif</span>
                </div>
                <p className="font-serif font-bold text-2xl text-[var(--ink)]">
                  {effectivePhone ? `+${effectivePhone}` : "Nomor Terverifikasi"}
                </p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Kredensial Baileys tersimpan di tabel <code className="font-mono">wa_sessions</code> dan disinkronkan ke IndexedDB browser. Antrean pesan baru di <code className="font-mono">wa_outbox</code> akan dikirim otomatis melalui Supabase Realtime.
                </p>
              </div>
            ) : effectiveStatus === "scanning" ? (
              <div className="p-5 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] flex flex-col items-center text-center space-y-3">
                {qrDataUrl ? (
                  <>
                    <div className="p-3 bg-[#FBF5EA] border-2 border-[#241A15] shadow-[4px_4px_0_#241A15]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={qrDataUrl}
                        alt={`QR Code WhatsApp untuk ${device.device_name}`}
                        width={240}
                        height={240}
                        className="w-56 h-56 object-contain"
                      />
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] max-w-sm">
                      Buka <strong>WhatsApp &gt; Perangkat Tertaut &gt; Tautkan Perangkat</strong> di ponsel Anda, lalu arahkan kamera ke QR Code di atas.
                    </p>
                  </>
                ) : (
                  <div className="py-10 space-y-2">
                    <RefreshCw
                      className="w-8 h-8 mx-auto animate-spin text-[var(--terra)]"
                      aria-hidden="true"
                    />
                    <p className="font-mono text-xs text-[var(--ink)]">
                      Menyiapkan handshake & menunggu string QR dari server WhatsApp...
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] text-center space-y-2">
                <Smartphone
                  className="w-9 h-9 mx-auto text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <p className="font-serif font-bold text-base text-[var(--ink)]">
                  Sesi Belum Aktif
                </p>
                <p className="text-xs text-[var(--ink-muted)] max-w-sm mx-auto">
                  Klik tombol <strong>Hubungkan / Scan QR</strong> di bawah untuk mengakuisisi lock pada tab ini dan membuka koneksi WhatsApp Multi-Device.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[var(--border-ink)]">
            <button
              type="button"
              disabled={actionBusy || lockedByOther}
              onClick={() => void handleStartScan()}
              className="retro-btn-terra px-4 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              <span>
                {effectiveStatus === "connected"
                  ? "Sinkronkan Sesi"
                  : "Hubungkan / Scan QR"}
              </span>
            </button>

            {effectiveStatus !== "disconnected" && (
              <button
                type="button"
                disabled={actionBusy || lockedByOther}
                onClick={() => void handleDisconnect()}
                className="retro-btn-outline px-3.5 py-2 text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <span>Putuskan Socket</span>
              </button>
            )}

            <button
              type="button"
              disabled={actionBusy || lockedByOther}
              onClick={() => void handleLogoutWa()}
              className="retro-btn-outline px-3.5 py-2 text-xs font-mono font-bold uppercase text-[var(--terra)] inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Reset & Logout WA</span>
            </button>
          </div>
        </div>

        {/* Test Outbound Message Card */}
        <div className="retro-card p-6 space-y-5">
          <div className="pb-3 border-b-2 border-[var(--border-ink)]">
            <h2 className="font-serif font-bold text-lg text-[var(--ink)] flex items-center gap-2">
              <Send className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
              <span>Uji Kirim Pesan Langsung</span>
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Menguji pipeline <code className="font-mono">wa_outbox</code> hingga pengiriman via socket Baileys aktif.
            </p>
          </div>

          <form onSubmit={handleSendTest} className="space-y-4">
            <div>
              <label
                htmlFor="test-wa-recipient"
                className="block font-mono text-xs font-bold uppercase text-[var(--ink)] mb-1.5"
              >
                Nomor Tujuan WhatsApp
              </label>
              <input
                id="test-wa-recipient"
                type="text"
                required
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="6281234567890 atau 081234567890"
                className="retro-input w-full px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="test-wa-message"
                className="block font-mono text-xs font-bold uppercase text-[var(--ink)] mb-1.5"
              >
                Isi Pesan Uji
              </label>
              <textarea
                id="test-wa-message"
                rows={4}
                required
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                className="retro-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={sendingTest || lockedByOther}
              className="retro-btn-petrol px-4 py-2.5 text-xs font-mono font-bold uppercase inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>
                {sendingTest ? "Mengirim..." : "Kirim & Catat ke Outbox"}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Outbox Logs Table */}
      <div className="retro-card overflow-hidden">
        <div className="p-5 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)] flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
              Log Antrean Pesan Terakhir (wa_outbox)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              30 aktivitas pengiriman terakhir diperbarui secara langsung via Supabase Realtime.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[var(--bg-card)] border border-[var(--border-ink)] font-mono font-bold text-xs text-[var(--ink)]">
            {outboxLogs.length} Baris
          </span>
        </div>

        {outboxLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
            Belum ada riwayat pesan di <code className="font-mono">wa_outbox</code> untuk perangkat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[var(--border-ink)] bg-[var(--bg-paper)] font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  <th className="py-3 px-4">Waktu</th>
                  <th className="py-3 px-4">Tujuan</th>
                  <th className="py-3 px-4">Pesan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Catatan Error</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)] text-sm">
                {outboxLogs.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-band)]">
                    <td className="py-3 px-4 font-mono text-xs text-[var(--ink-muted)] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-bold text-[var(--ink)]">
                      {item.recipient}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-[var(--ink)]">
                      {item.message}
                    </td>
                    <td className="py-3 px-4">
                      {item.status === "sent" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#1E5266] text-[#FFFDF8] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Sent
                        </span>
                      ) : item.status === "failed" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#A63D22] text-[#FFFDF8] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                          Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--terra)] max-w-xs truncate">
                      {item.error_log || "-"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.status !== "sent" && (
                        <button
                          type="button"
                          disabled={retryingId === item.id || lockedByOther}
                          onClick={() => void handleRetryOutbox(item.id)}
                          className="retro-btn-outline px-2.5 py-1 text-[11px] font-mono font-bold uppercase disabled:opacity-50"
                        >
                          {retryingId === item.id ? "Memproses..." : "Kirim Ulang"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminKoneksiWaDetailPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminKoneksiWaDetailContent />
    </Suspense>
  );
}
