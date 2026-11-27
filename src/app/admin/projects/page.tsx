"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { Project } from "@/types/database";
import {
  FolderGit2,
  Plus,
  Trash2,
  Edit2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Wand2,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [role, setRole] = useState("");
  const [platform, setPlatform] = useState("");
  const [domain, setDomain] = useState("");
  const [techStackInput, setTechStackInput] = useState("");
  const [featuresInput, setFeaturesInput] = useState("");
  const [impactInput, setImpactInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);

  const handleAIGenerate = async () => {
    if (!title.trim()) {
      alert("Silakan ketik Judul Proyek terlebih dahulu!");
      return;
    }
    setGeneratingAI(true);
    try {
      const res = await fetch("/api/admin/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type: "project" }),
      });
      const data = await res.json();
      if (data.description) setDescription(data.description);
      if (data.long_description) setLongDescription(data.long_description);
      if (data.tech_stack)
        setTechStackInput(
          Array.isArray(data.tech_stack) ? data.tech_stack.join(", ") : data.tech_stack
        );
      setStatusMsg({
        type: "success",
        text: "Konten deskripsi dan tumpukan teknologi berhasil di-generate oleh Gemini AI!",
      });
    } catch {
      setStatusMsg({ type: "error", text: "Gagal memanggil generator AI." });
    } finally {
      setGeneratingAI(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setProjects(data);
      }
    } catch (err) {
      console.error("Fetch projects error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setLongDescription("");
    setRole("");
    setPlatform("");
    setDomain("");
    setTechStackInput("");
    setFeaturesInput("");
    setImpactInput("");
    setImageUrl("");
    setFormOpen(false);
  };

  const handleEdit = (p: Project) => {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setLongDescription(p.long_description || "");
    setRole(p.role || "");
    setPlatform(p.platform || "");
    setDomain(p.domain || "");
    setTechStackInput(Array.isArray(p.tech_stack) ? p.tech_stack.join(", ") : "");
    setFeaturesInput(Array.isArray(p.features) ? p.features.join("\n") : "");
    setImpactInput(Array.isArray(p.impact) ? p.impact.join("\n") : "");
    setImageUrl(p.image_url || "");
    setFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `projects/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-assets")
        .upload(filePath, file);

      if (uploadError) {
        console.warn("Storage upload failed:", uploadError);
      }

      const { data: publicData } = supabase.storage
        .from("portfolio-assets")
        .getPublicUrl(filePath);

      if (publicData?.publicUrl) {
        setImageUrl(publicData.publicUrl);
        setStatusMsg({ type: "success", text: "Gambar berhasil diunggah ke storage." });
      }
    } catch (err) {
      console.error("Upload error:", err);
      setStatusMsg({ type: "error", text: "Gagal mengunggah file gambar." });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const techStackArray = techStackInput.split(",").map((s) => s.trim()).filter(Boolean);
    const featuresArray = featuresInput.split("\n").map((s) => s.trim()).filter(Boolean);
    const impactArray = impactInput.split("\n").map((s) => s.trim()).filter(Boolean);

    const payload = {
      title,
      description,
      long_description: longDescription || null,
      role: role || null,
      platform: platform || null,
      domain: domain || null,
      tech_stack: techStackArray,
      features: featuresArray,
      impact: impactArray,
      image_url: imageUrl || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("projects").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Proyek berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("projects").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Proyek baru berhasil ditambahkan." });
      }
      resetForm();
      fetchProjects();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan data.";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus proyek ini?")) return;
    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
      fetchProjects();
      setStatusMsg({ type: "success", text: "Proyek telah dihapus." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus proyek.";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] flex items-center gap-2.5">
            <FolderGit2 className="w-7 h-7 text-[var(--terra)]" aria-hidden="true" />
            <span>Manajemen Portofolio Proyek</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Tambah, sunting, atau hapus studi kasus sistem digital dan portofolio Anda.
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
          <span>Tambah Proyek Baru</span>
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
              {editingId ? "Sunting Proyek" : "Tambah Proyek Baru"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Tutup form proyek"
              className="p-1.5 retro-btn-outline"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="proj-title" className="block text-xs font-mono font-bold text-[var(--ink)]">
                    Judul Proyek *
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
                  id="proj-title"
                  type="text"
                  required
                  placeholder="Nama Sistem / Aplikasi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="proj-domain" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Domain / Kategori
                </label>
                <input
                  id="proj-domain"
                  type="text"
                  placeholder="Tata Kelola Pesantren & Event"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="proj-role" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Peran / Posisi
                </label>
                <input
                  id="proj-role"
                  type="text"
                  placeholder="Lead Architect & Developer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="proj-platform" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Platform / Tipe
                </label>
                <input
                  id="proj-platform"
                  type="text"
                  placeholder="Web App & QR Scanner"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-desc" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Deskripsi Singkat *
              </label>
              <textarea
                id="proj-desc"
                required
                rows={2}
                placeholder="Ringkasan proyek untuk kartu beranda..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
              />
            </div>

            <div>
              <label htmlFor="proj-long" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Deskripsi Lengkap / Latar Belakang
              </label>
              <textarea
                id="proj-long"
                rows={3}
                placeholder="Penjelasan mendalam mengenai tantangan teknis dan arsitektur..."
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="proj-feat" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Fitur Utama (Pisahkan per baris)
                </label>
                <textarea
                  id="proj-feat"
                  rows={3}
                  placeholder="Scanner QR Realtime&#10;Supabase RLS&#10;Offline Sync"
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
                />
              </div>

              <div>
                <label htmlFor="proj-impact" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Dampak Nyata / Metrik (Pisahkan per baris)
                </label>
                <textarea
                  id="proj-impact"
                  rows={3}
                  placeholder="Melayani ribuan wali santri&#10;0 data conflict"
                  value={impactInput}
                  onChange={(e) => setImpactInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 retro-input text-xs resize-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-stack" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Tech Stack (Pisahkan dengan koma)
              </label>
              <input
                id="proj-stack"
                type="text"
                placeholder="Next.js 16, Supabase, Tailwind, TypeScript"
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
                className="w-full px-3.5 py-2.5 retro-input text-xs"
              />
            </div>

            <div>
              <label htmlFor="proj-img" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                Foto / Tangkapan Layar Proyek
              </label>
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <input
                  id="proj-img"
                  type="text"
                  placeholder="URL Gambar atau pilih file..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-grow px-3.5 py-2.5 retro-input text-xs"
                />
                <label className="inline-flex items-center gap-2 px-4 py-2.5 retro-btn-outline text-xs font-mono font-bold shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uploadingImage ? "Mengunggah..." : "Unggah File"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
              </div>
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
                <span>{editingId ? "Perbarui Proyek" : "Simpan Proyek"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="retro-card overflow-hidden">
        <div className="p-6 border-b-2 border-[var(--border-ink)] bg-[var(--bg-band)] flex items-center justify-between">
          <h2 className="font-serif font-bold text-[var(--ink)] text-base">
            Daftar Proyek Terdaftar ({projects.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-16" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="p-10 text-center text-sm font-mono text-[var(--ink-muted)]">
            Belum ada proyek yang terdaftar.
          </div>
        ) : (
          <div className="divide-y-2 divide-dashed divide-[var(--border-ink)]/40">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[var(--bg-band)]/50 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {p.image_url ? (
                    <div className="relative w-16 h-12 overflow-hidden shrink-0 bg-[var(--bg-band)] border-2 border-[var(--border-ink)]">
                      <Image
                        src={p.image_url}
                        alt={`Thumbnail proyek: ${p.title}`}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-12 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] flex items-center justify-center text-[10px] font-mono text-[var(--ink-muted)] shrink-0">
                      No Img
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-serif font-bold text-sm text-[var(--ink)] truncate">
                      {p.title}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)] truncate max-w-md">
                      {p.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {p.domain && (
                        <span className="text-[10px] font-mono font-bold text-[var(--petrol-ink)] bg-[var(--petrol-tint)] px-2 py-0.5 border border-[var(--border-ink)]">
                          {p.domain}
                        </span>
                      )}
                      <span className="text-[10px] text-[var(--ink-muted)] font-mono">
                        {p.platform}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleEdit(p)}
                    aria-label={`Sunting proyek ${p.title}`}
                    className="p-2 retro-btn-outline"
                    title="Sunting"
                  >
                    <Edit2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    aria-label={`Hapus proyek ${p.title}`}
                    className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                    title="Hapus"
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
