"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  FolderGit2,
  BookOpen,
  Image as ImageIcon,
  Users,
  Mail,
  ArrowRight,
  Smartphone,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    projects: 0,
    writings: 0,
    gallery: 0,
    testimonials: 0,
    subscribers: 0,
    messages: 0,
    waDevices: 0,
  });
  const [recentMessages, setRecentMessages] = useState<
    { id: string; name: string; email: string; message: string; created_at: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [
          projCount,
          writCount,
          gallCount,
          testCount,
          subCount,
          msgCount,
          waCount,
          latestMsgs,
        ] = await Promise.all([
          supabase.from("projects").select("*", { count: "exact", head: true }),
          supabase.from("writings").select("*", { count: "exact", head: true }),
          supabase.from("gallery").select("*", { count: "exact", head: true }),
          supabase.from("testimonials").select("*", { count: "exact", head: true }),
          supabase.from("subscribers").select("*", { count: "exact", head: true }),
          supabase.from("messages").select("*", { count: "exact", head: true }),
          supabase.from("wa_devices").select("*", { count: "exact", head: true }),
          supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(5),
        ]);

        setStats({
          projects: projCount.count || 0,
          writings: writCount.count || 0,
          gallery: gallCount.count || 0,
          testimonials: testCount.count || 0,
          subscribers: subCount.count || 0,
          messages: msgCount.count || 0,
          waDevices: waCount.count || 0,
        });

        if (latestMsgs.data) {
          setRecentMessages(latestMsgs.data);
        }
      } catch (err) {
        console.error("Failed to load admin stats:", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const statCards = [
    { label: "Total Proyek", count: stats.projects, href: "/admin/projects", icon: FolderGit2 },
    { label: "Karya Tulis", count: stats.writings, href: "/admin/writings", icon: BookOpen },
    { label: "Foto Galeri 3D", count: stats.gallery, href: "/admin/gallery", icon: ImageIcon },
    { label: "Perangkat WA", count: stats.waDevices, href: "/admin/koneksi-wa", icon: Smartphone },
    { label: "Pelanggan Buletin", count: stats.subscribers, href: "/admin/subscribers", icon: Users },
    { label: "Pesan Masuk", count: stats.messages, href: "#messages", icon: Mail },
  ];

  return (
    <div className="space-y-8">
      <div className="pb-6 border-b-2 border-[var(--border-ink)]">
        <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] font-mono font-bold text-[11px] uppercase">
          IKHTISAR KONSOL
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)]">
          Ringkasan Portofolio
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Selamat datang di konsol admin Ahmad Chamdan Yuwafin. Pantau dan kelola seluruh konten website dan gateway WhatsApp.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-5 retro-card">
                <Skeleton className="w-8 h-8 mb-3" />
                <Skeleton className="w-16 h-8 mb-1" />
                <Skeleton className="w-24 h-4" />
              </div>
            ))
          : statCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <Link
                  key={idx}
                  href={card.href}
                  className="p-5 retro-card hover:bg-[var(--bg-band)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--border-ink)] transition-all group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-[var(--ink-muted)] font-mono font-bold uppercase">
                      {card.label}
                    </span>
                    <Icon className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-bold font-serif text-[var(--ink)]">
                      {card.count}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--terra)] group-hover:translate-x-1 transition-all" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
      </div>

      {/* Recent Messages Section */}
      <div id="messages" className="retro-card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-[var(--border-ink)]">
          <div>
            <h2 className="text-lg font-serif font-bold text-[var(--ink)] flex items-center gap-2">
              <Mail className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
              <span>Pesan Masuk Terbaru</span>
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Pesan yang dikirimkan oleh pengunjung melalui formulir kontak.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[var(--bg-band)] border border-[var(--border-ink)] text-xs text-[var(--ink)] font-mono font-bold">
            Total {stats.messages} Pesan
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-16" />
            ))}
          </div>
        ) : recentMessages.length === 0 ? (
          <div className="p-8 text-center text-sm font-mono text-[var(--ink-muted)]">
            Belum ada pesan masuk yang tersimpan di database.
          </div>
        ) : (
          <div className="divide-y-2 divide-dashed divide-[var(--border-ink)]/40">
            {recentMessages.map((msg) => {
              let sentimentLabel = "SILATURAHMI";
              let badgeColor = "bg-[var(--bg-band)] text-[var(--ink)] border-[var(--border-ink)]";
              let cleanMessage = msg.message;

              if (msg.message.startsWith("[HOT_LEAD]")) {
                sentimentLabel = "PROSPEK (HOT LEAD)";
                badgeColor = "bg-[#F2D68F] text-[#241A15] border-[#241A15]";
                cleanMessage = msg.message.replace("[HOT_LEAD]", "").trim();
              } else if (msg.message.startsWith("[INQUIRY]")) {
                sentimentLabel = "PERTANYAAN (INQUIRY)";
                badgeColor = "bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border-[var(--border-ink)]";
                cleanMessage = msg.message.replace("[INQUIRY]", "").trim();
              } else if (msg.message.startsWith("[SPAM]")) {
                sentimentLabel = "TERINDIKASI SPAM";
                badgeColor = "bg-[var(--alert-tint)] text-[var(--alert)] border-[var(--alert)]";
                cleanMessage = msg.message.replace("[SPAM]", "").trim();
              } else if (msg.message.startsWith("[GENERAL]")) {
                sentimentLabel = "SILATURAHMI";
                cleanMessage = msg.message.replace("[GENERAL]", "").trim();
              }

              return (
                <div key={msg.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[var(--ink)]">
                        {msg.name}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)] font-mono">
                        (&lt;{msg.email}&gt;)
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 border ${badgeColor}`}
                      >
                        {sentimentLabel}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--ink-muted)] font-mono">
                      {new Date(msg.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {cleanMessage}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
