"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { SocialLink } from "@/types/database";
import {
  Share2,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import SocialIcon from "@/components/ui/SocialIcon";

const AVAILABLE_ICONS = [
  { value: "Github", label: "GitHub" },
  { value: "Linkedin", label: "LinkedIn" },
  { value: "Instagram", label: "Instagram" },
  { value: "Twitter", label: "Twitter / X" },
  { value: "Youtube", label: "YouTube" },
  { value: "Facebook", label: "Facebook" },
  { value: "Globe", label: "Website / Web" },
  { value: "Mail", label: "Email" },
  { value: "Link", label: "Tautan Umum" },
];

export default function AdminSocialLinksPage() {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [platform, setPlatform] = useState("");
  const [url, setUrl] = useState("");
  const [icon, setIcon] = useState("Link");
  const [sortOrder, setSortOrder] = useState<number>(1);

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  async function fetchSocialLinks() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("social_links")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data) {
        setSocialLinks(data);
      }
    } catch (err) {
      console.error("Social links fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setPlatform("");
    setUrl("");
    setIcon("Link");
    setSortOrder(socialLinks.length + 1);
    setFormOpen(false);
  };

  const handleEdit = (item: SocialLink) => {
    setEditingId(item.id);
    setPlatform(item.platform);
    setUrl(item.url);
    setIcon(item.icon);
    setSortOrder(item.sort_order ?? 1);
    setFormOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus tautan sosial "${name}"?`)) return;

    try {
      const { error } = await supabase.from("social_links").delete().eq("id", id);
      if (error) throw error;

      setStatusMsg({
        type: "success",
        text: `Tautan "${name}" berhasil dihapus.`,
      });
      fetchSocialLinks();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus tautan";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform.trim() || !url.trim()) {
      setStatusMsg({
        type: "error",
        text: "Nama platform dan URL tautan wajib diisi.",
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    const payload = {
      platform: platform.trim(),
      url: url.trim(),
      icon: icon.trim() || "Link",
      sort_order: Number(sortOrder) || 1,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("social_links").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Tautan sosial berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("social_links").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Tautan sosial baru berhasil ditambahkan." });
      }

      resetForm();
      fetchSocialLinks();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan tautan";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const getIconComponent = (iconName: string) => {
    return <SocialIcon name={iconName} className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--terra)] font-mono mb-1">
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>Manajemen Kanal Publik</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] tracking-tight">
            Akun Digital &amp; Jejaring Sosial
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Atur tautan media sosial dan kanal digital yang tampil pada bagian Footer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 retro-btn-terra text-xs sm:text-sm font-mono font-bold self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Akun Digital</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-4 flex items-center justify-between text-xs sm:text-sm font-mono font-bold border-2 ${
            statusMsg.type === "success"
              ? "bg-[var(--petrol-tint)] border-[var(--border-ink)] text-[var(--petrol-ink)]"
              : "bg-[var(--alert-tint)] border-[var(--alert)] text-[var(--alert)]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMsg.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{statusMsg.text}</span>
          </div>
          <button type="button" onClick={() => setStatusMsg(null)} aria-label="Tutup pesan status">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="retro-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : socialLinks.length === 0 ? (
          <div className="p-12 text-center text-[var(--ink-muted)] space-y-2">
            <Share2 className="w-10 h-10 mx-auto text-[var(--ink-muted)] mb-2" aria-hidden="true" />
            <p className="text-sm font-bold text-[var(--ink)]">
              Tidak ada tautan sosial ditemukan.
            </p>
            <p className="text-xs font-mono">
              Klik &quot;Tambah Akun Digital&quot; untuk menambahkan akun media sosial Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-[var(--ink)]">
              <thead className="bg-[var(--bg-band)] font-mono font-bold uppercase text-[11px] tracking-wider border-b-2 border-[var(--border-ink)]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Urutan</th>
                  <th className="py-3.5 px-4">Platform &amp; Ikon</th>
                  <th className="py-3.5 px-4">URL / Tautan</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)]/30">
                {socialLinks.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-band)]/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-mono font-bold text-[var(--terra)] w-16">
                      #{item.sort_order}
                    </td>
                    <td className="py-4 px-4 font-bold text-[var(--ink)]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#F2D68F] border border-[#241A15] flex items-center justify-center text-[#241A15] shrink-0">
                          {getIconComponent(item.icon)}
                        </div>
                        <div>
                          <span className="font-bold">{item.platform}</span>
                          <span className="text-[11px] text-[var(--ink-muted)] font-mono block">
                            Ikon: {item.icon}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono text-[var(--petrol-ink)] max-w-xs truncate">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <span className="truncate">{item.url}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-2 retro-btn-outline"
                          title="Edit"
                          aria-label={`Edit ${item.platform}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.platform)}
                          className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                          title="Hapus"
                          aria-label={`Hapus ${item.platform}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modal Akun Digital"
          className="fixed inset-0 z-50 bg-[#241A15]/75 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetForm();
          }}
        >
          <div className="relative w-full max-w-md retro-card p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--border-ink)]">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
                {editingId ? "Edit Akun Digital" : "Tambah Akun Digital"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Tutup modal akun digital"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="soc-plat" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Platform / Nama Media Sosial *
                </label>
                <input
                  id="soc-plat"
                  type="text"
                  required
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="GitHub, LinkedIn, Instagram"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="soc-url" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  URL / Tautan Profil *
                </label>
                <input
                  id="soc-url"
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="soc-icon" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Ikon
                  </label>
                  <select
                    id="soc-icon"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="soc-order" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Nomor Urut Tampil
                  </label>
                  <input
                    id="soc-order"
                    type="number"
                    min={1}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[var(--border-ink)]/30">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 retro-btn-outline text-xs font-mono font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 retro-btn-terra text-xs font-mono font-bold disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Akun</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
