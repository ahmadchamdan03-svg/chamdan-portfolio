"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Experience } from "@/types/database";
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [organization, setOrganization] = useState("");
  const [period, setPeriod] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(1);

  useEffect(() => {
    fetchExperiences();
  }, []);

  async function fetchExperiences() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("experience")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data) {
        setExperiences(data);
      }
    } catch (err) {
      console.error("Experience fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setOrganization("");
    setPeriod("");
    setSortOrder(experiences.length + 1);
    setFormOpen(false);
  };

  const handleEdit = (item: Experience) => {
    setEditingId(item.id);
    setOrganization(item.organization);
    setPeriod(item.period);
    setSortOrder(item.sort_order ?? 1);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      organization: organization.trim(),
      period: period.trim(),
      sort_order: Number(sortOrder) || 1,
      roles: [] as string[],
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("experience").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Pengalaman berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("experience").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Pengalaman baru berhasil ditambahkan." });
      }
      resetForm();
      fetchExperiences();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan pengalaman.";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus pengalaman di "${name}"?`)) return;
    try {
      const { error } = await supabase.from("experience").delete().eq("id", id);
      if (error) throw error;
      fetchExperiences();
      setStatusMsg({ type: "success", text: "Pengalaman berhasil dihapus." });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus pengalaman.";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#F2D68F] border-2 border-[#241A15] text-[#241A15]">
              <Briefcase className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[var(--ink)]">
              Pengalaman &amp; Pengabdian
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Kelola daftar institusi, lembaga, dan periode pengabdian kepesantrenan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 retro-btn-terra text-xs sm:text-sm font-mono font-bold"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Pengalaman</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-4 flex items-center gap-3 text-xs sm:text-sm font-mono font-bold border-2 ${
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

      <div className="retro-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[var(--bg-band)] border-b-2 border-[var(--border-ink)] text-[var(--ink)] font-mono font-bold uppercase text-[11px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4 sm:px-6 w-16">Urutan</th>
                <th className="py-3.5 px-4 sm:px-6">Lembaga / Institusi</th>
                <th className="py-3.5 px-4 sm:px-6">Periode</th>
                <th className="py-3.5 px-4 sm:px-6 text-right w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-ink)]/30 text-[var(--ink)]">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="py-4 px-4 sm:px-6"><Skeleton className="w-6 h-4" /></td>
                    <td className="py-4 px-4 sm:px-6"><Skeleton className="w-48 h-4" /></td>
                    <td className="py-4 px-4 sm:px-6"><Skeleton className="w-28 h-4" /></td>
                    <td className="py-4 px-4 sm:px-6 text-right"><Skeleton className="w-16 h-8 ml-auto" /></td>
                  </tr>
                ))
              ) : experiences.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center font-mono text-[var(--ink-muted)]">
                    Belum ada data pengalaman. Klik &quot;Tambah Pengalaman&quot; untuk menambahkan.
                  </td>
                </tr>
              ) : (
                experiences.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-band)]/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-mono font-bold text-[var(--ink-muted)]">
                      {item.sort_order ?? idx + 1}
                    </td>
                    <td className="py-4 px-4 sm:px-6 font-bold text-[var(--ink)]">
                      {item.organization}
                    </td>
                    <td className="py-4 px-4 sm:px-6 font-mono text-xs font-bold text-[var(--terra)]">
                      {item.period}
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-2 retro-btn-outline"
                          title="Edit"
                          aria-label={`Edit ${item.organization}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.organization)}
                          className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                          title="Hapus"
                          aria-label={`Hapus ${item.organization}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Form Pengalaman"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#241A15]/75"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetForm();
          }}
        >
          <div className="relative w-full max-w-lg retro-card p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)]">
            <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--border-ink)] mb-6">
              <h2 className="text-lg font-serif font-bold text-[var(--ink)] flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[var(--terra)]" aria-hidden="true" />
                <span>{editingId ? "Edit Pengalaman" : "Tambah Pengalaman Baru"}</span>
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Tutup modal pengalaman"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="exp-org" className="block text-xs font-mono font-bold uppercase text-[var(--ink)] mb-1.5">
                  Lembaga / Institusi *
                </label>
                <input
                  id="exp-org"
                  type="text"
                  required
                  placeholder="Pondok Pesantren Lirboyo (P3TQ)"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-4 py-2.5 retro-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="exp-period" className="block text-xs font-mono font-bold uppercase text-[var(--ink)] mb-1.5">
                  Periode / Tahun *
                </label>
                <input
                  id="exp-period"
                  type="text"
                  required
                  placeholder="2024 - Sekarang"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full px-4 py-2.5 retro-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="exp-order" className="block text-xs font-mono font-bold uppercase text-[var(--ink)] mb-1.5">
                  Urutan Tampil (Sort Order)
                </label>
                <input
                  id="exp-order"
                  type="number"
                  min="1"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-4 py-2.5 retro-input text-sm font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t-2 border-[var(--border-ink)]/30 mt-6">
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
                  {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{editingId ? "Simpan Perubahan" : "Tambahkan"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
