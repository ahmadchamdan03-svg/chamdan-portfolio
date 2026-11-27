"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  FolderGit2,
  BookOpen,
  Image as ImageIcon,
  MessageSquareQuote,
  Briefcase,
  GraduationCap,
  Calendar,
  Share2,
  CalendarDays,
  Settings,
  Users,
  BarChart3,
  Smartphone,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/koneksi-wa", label: "Koneksi WA", icon: Smartphone },
  { href: "/admin/projects", label: "Proyek", icon: FolderGit2 },
  { href: "/admin/writings", label: "Karya Tulis", icon: BookOpen },
  { href: "/admin/gallery", label: "Galeri 3D", icon: ImageIcon },
  { href: "/admin/testimonials", label: "Testimoni", icon: MessageSquareQuote },
  { href: "/admin/experience", label: "Pengalaman", icon: Briefcase },
  { href: "/admin/education", label: "Pendidikan", icon: GraduationCap },
  { href: "/admin/schedules", label: "Jadwal Kajian", icon: Calendar },
  { href: "/admin/social-links", label: "Akun Digital", icon: Share2 },
  { href: "/admin/calendar", label: "Kalender", icon: CalendarDays },
  { href: "/admin/settings", label: "Pengaturan Situs", icon: Settings },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

function AdminLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] flex flex-col md:flex-row">
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[var(--bg-band)] border-b-2 border-[var(--border-ink)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[var(--terra)] border-2 border-[var(--border-ink)] flex items-center justify-center font-serif font-bold text-[#FFFDF8] text-sm">
            C
          </div>
          <span className="font-serif font-bold text-sm text-[var(--ink)]">
            Chamdan CMS
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Tutup Sidebar Admin" : "Buka Sidebar Admin"}
          className="p-2 retro-btn-outline"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Archival Ledger Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } md:flex flex-col justify-between w-full md:w-64 bg-[var(--bg-band)] border-b-2 md:border-b-0 md:border-r-2 border-[var(--border-ink)] p-6 shrink-0 md:min-h-screen`}
      >
        <div>
          <div className="flex items-center gap-3 mb-7 pb-4 border-b-2 border-[var(--border-ink)] px-1">
            <div className="w-10 h-10 bg-[var(--terra)] border-2 border-[var(--border-ink)] flex items-center justify-center font-bold text-[#FFFDF8] font-serif text-lg shadow-[2px_2px_0_var(--border-ink)]">
              C
            </div>
            <div>
              <div className="font-serif font-bold text-[var(--ink)] text-sm">
                Chamdan CMS
              </div>
              <div className="text-[11px] text-[var(--terra)] font-mono font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                <span>Admin Console</span>
              </div>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Menu Navigasi Admin">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold transition-all border-2 ${
                    isActive
                      ? "bg-[#F2D68F] text-[#241A15] border-[#241A15] shadow-[3px_3px_0_#241A15]"
                      : "text-[var(--ink-muted)] border-transparent hover:text-[var(--ink)] hover:bg-[var(--bg-card)] hover:border-[var(--border-ink)]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t-2 border-dashed border-[var(--border-ink)]/60 space-y-2 mt-6">
          <Link
            href="/"
            target="_blank"
            prefetch={true}
            className="flex items-center justify-between px-3.5 py-2 retro-btn-outline text-xs font-mono font-bold"
          >
            <span>Lihat Website</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] text-xs font-mono font-bold transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      <main className="flex-grow p-4 sm:p-8 md:p-10 max-w-7xl overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-paper)]" />}>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
