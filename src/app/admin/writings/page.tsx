"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Writing } from "@/types/database";
import {
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  Wand2,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminWritingsPage() {
  const [writings, setWritings] = useState<Writing[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("2026");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [link, setLink] = useState("");
  const [generatingAI, setGeneratingAI] = useState(false);

  const handleAIGenerate = async () => {
    if (!title.trim()) {
      alert("Silakan ketik Judul Risalah terlebih dahulu!");
      return;
    }
    setGeneratingAI(true);
    try {
      const res = await fetch("/api/admin/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type: "writing" }),
      });
      const data = await res.json();
      if (data.category) setCategory(data.category);
      if (data.summary) setDescription(data.summary);
      if (data.content) setContent(data.content);
      if (!slug) {
        setSlug(
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "")
        );
      }
      setStatusMsg({
        type: "success",
        text: "Draf risalah dan analisis ilmiah berhasil di-generate oleh Gemini AI!",
      });
    } catch {
      setStatusMsg({ type: "error", text: "Gagal memanggil generator AI." });
    } finally {
      setGeneratingAI(false);
    }
  };

  useEffect(() => {
    fetchWritings();
  }, []);

  async function fetchWritings() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("writings")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setWritings(data);
      }
    } catch (err) {
      console.error("Fetch writings error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("");
    setDate("2026");
    setDescription("");
    setContent("");
    setLink("");
    setFormOpen(false);
  };

  const handleEdit = (w: Writing) => {
    setEditingId(w.id);
    setTitle(w.title);
    setSlug(w.slug || "");
    setCategory(w.category);
    setDate(w.date);
    setDescription(w.description);
    setContent(w.content || "");
    setLink(w.link || "");
    setFormOpen(true);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!editingId) {
      setSlug(generateSlug(val));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      title,
      slug: slug || generateSlug(title),
      category,
      date,
      description,
      content,
      link: link || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("writings").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Risalah berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("writings").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Risalah baru berhasil ditambahkan." });
      }
      resetForm();
      fetchWritings();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan risalah.";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus risalah karya tulis ini?")) return;
    try {
      const { error } = await supabase.from("writings").delete().eq("id", id);
      if (error) throw error;
      fetchWritings();
      setStatusMsg({ type: "success", text: "Risalah berhasil dihapus." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus risalah.";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-[var(--terra)]" aria-hidden="true" />
            <span>Karya Tulis &amp; Risalah Digital</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Kelola publikasi naskah fikih, pemikiran ilmiah, dan kajian turats kontemporer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 retro-btn-terra font-mono font-bold text-xs"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tulis Risalah Baru</span>
        </button>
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

      {formOpen && (
        <div className="p-6 sm:p-8 retro-card shadow-[6px_6px_0_var(--border-ink)]">
          <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-[var(--border-ink)]">
            <h2 className="text-lg font-serif font-bold text-[var(--ink)]">
              {editingId ? "Sunting Risalah" : "Tambah Risalah Baru"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Tutup form risalah"
              className="p-1.5 retro-btn-outline"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="writ-title" className="block text-xs font-mono font-bold text-[var(--ink)]">
                    Judul Risalah *
                  </label>
                  <button
                    type="button"
                    onClick={handleAIGenerate}
                    disabled={generatingAI || !title.trim()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 retro-btn-mustard text-[11px] font-mono font-bold disabled:opacity-40"
                  >
                    {generatingAI ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3 h-3" aria-hidden="true" />
                        <span>Auto-Fill AI</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  id="writ-title"
                  type="text"
                  required
                  placeholder="Judul karya tulis ilmiah..."
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="writ-slug" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Slug URL *
                </label>
                <input
                  id="writ-slug"
                  type="text"
                  required
                  placeholder="slug-artikel"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs font-mono"
                />
              </div>

              <div>
                <label htmlFor="writ-cat" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Kategori *
                </label>
                <input
                  id="writ-cat"
                  type="text"
                  required
                  placeholder="Risalah Fikih, Opini Ilmiah"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="writ-date" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Tahun / Tanggal *
                </label>
                <input
                  id="writ-date"
                  type="text"
                  required
                  placeholder="2026"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="writ-link" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Link Dokumen PDF (Opsional)
                </label>
                <input
                  id="writ-link"
                  type="text"
                  placeholder="URL link PDF eksternal..."
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="writ-desc" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Deskripsi Singkat (Abstrak) *
              </label>
              <textarea
                id="writ-desc"
                required
                rows={2}
                placeholder="Ringkasan isi pembahasan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
              />
            </div>

            <div>
              <label htmlFor="writ-content" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Isi Naskah / Konten Markdown
              </label>
              <textarea
                id="writ-content"
                rows={8}
                placeholder="# Bab 1: Pendahuluan..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3.5 py-2.5 retro-input text-xs font-mono resize-y"
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t-2 border-[var(--border-ink)]/30">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 retro-btn-outline text-xs font-mono font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 retro-btn-terra font-mono font-bold text-xs disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>{editingId ? "Perbarui Risalah" : "Simpan Risalah"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="retro-card overflow-hidden">
        <div className="p-6 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)]">
          <h2 className="font-serif font-bold text-[var(--ink)] text-base">
            Daftar Risalah Ilmiah ({writings.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-16" />
            ))}
          </div>
        ) : writings.length === 0 ? (
          <div className="p-10 text-center text-sm font-mono text-[var(--ink-muted)]">
            Belum ada karya tulis yang terdaftar.
          </div>
        ) : (
          <div className="divide-y-2 divide-dashed divide-[var(--border-ink)]/40">
            {writings.map((w) => (
              <div
                key={w.id}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[var(--bg-band)]/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold bg-[#F2D68F] text-[#241A15] px-2 py-0.5 border border-[#241A15]">
                      {w.category}
                    </span>
                    <span className="text-[10px] text-[var(--ink-muted)] font-mono font-bold">
                      {w.date}
                    </span>
                    {w.slug && (
                      <span className="text-[10px] text-[var(--ink-muted)] font-mono">
                        /writings/{w.slug}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif font-bold text-sm text-[var(--ink)] truncate">
                    {w.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] truncate max-w-xl">
                    {w.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {w.slug && (
                    <a
                      href={`/writings/${w.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 retro-btn-outline"
                      title="Lihat di Web"
                      aria-label={`Buka risalah ${w.title} di web`}
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleEdit(w)}
                    className="p-2 retro-btn-outline"
                    title="Sunting"
                    aria-label={`Sunting risalah ${w.title}`}
                  >
                    <Edit2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(w.id)}
                    className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                    title="Hapus"
                    aria-label={`Hapus risalah ${w.title}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
