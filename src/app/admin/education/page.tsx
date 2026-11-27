"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Education } from "@/types/database";
import {
  GraduationCap,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Search,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function AdminEducationPage() {
  const [educations, setEducations] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [institution, setInstitution] = useState("");
  const [period, setPeriod] = useState("");
  const [level, setLevel] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchEducations();
  }, []);

  async function fetchEducations() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("education")
        .select("*")
        .order("created_at", { ascending: true });
      if (!error && data) {
        setEducations(data);
      }
    } catch (err) {
      console.error("Education fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setInstitution("");
    setPeriod("");
    setLevel("");
    setNotes("");
    setFormOpen(false);
  };

  const handleEdit = (item: Education) => {
    setEditingId(item.id);
    setInstitution(item.institution);
    setPeriod(item.period);
    setLevel(item.level || "");
    setNotes(item.notes || "");
    setFormOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus riwayat pendidikan "${name}"?`)) return;

    try {
      const { error } = await supabase.from("education").delete().eq("id", id);
      if (error) throw error;

      setStatusMsg({
        type: "success",
        text: `Data pendidikan "${name}" berhasil dihapus.`,
      });
      fetchEducations();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus data";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim() || !period.trim()) {
      setStatusMsg({
        type: "error",
        text: "Nama institusi dan periode wajib diisi.",
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    const payload = {
      institution: institution.trim(),
      period: period.trim(),
      level: level.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("education").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Data pendidikan berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("education").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Data pendidikan baru berhasil ditambahkan." });
      }

      resetForm();
      fetchEducations();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan data";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const filtered = educations.filter(
    (e) =>
      e.institution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.level && e.level.toLowerCase().includes(searchQuery.toLowerCase())) ||
      e.period.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--terra)] font-mono mb-1">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Manajemen Riwayat Akademis</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] tracking-tight">
            Pendidikan &amp; Kesarjanaan
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Kelola rekam jejak studi formal, pesantren, dan sanad keilmuan Islam.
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
          <span>Tambah Pendidikan</span>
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
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            aria-label="Tutup pesan status"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-3 retro-input px-3.5 py-2.5">
        <Search className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
        <input
          type="text"
          aria-label="Cari data pendidikan"
          placeholder="Cari institusi, jenjang, atau periode..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent text-xs sm:text-sm text-[var(--ink)] placeholder-[var(--ink-muted)] focus:outline-none w-full"
        />
      </div>

      <div className="retro-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-[var(--ink-muted)] space-y-2">
            <GraduationCap className="w-10 h-10 mx-auto text-[var(--ink-muted)] mb-2" aria-hidden="true" />
            <p className="text-sm font-bold text-[var(--ink)]">
              Tidak ada data pendidikan ditemukan.
            </p>
            <p className="text-xs font-mono">
              Klik &quot;Tambah Pendidikan&quot; untuk menambahkan riwayat pertama Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-[var(--ink)]">
              <thead className="bg-[var(--bg-band)] font-mono font-bold uppercase text-[11px] tracking-wider border-b-2 border-[var(--border-ink)]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Institusi / Lembaga</th>
                  <th className="py-3.5 px-4">Periode</th>
                  <th className="py-3.5 px-4">Jenjang / Level</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)]/30">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-band)]/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-bold text-[var(--ink)]">
                      <div>{item.institution}</div>
                      {item.notes && (
                        <div className="text-[11px] text-[var(--ink-muted)] font-normal line-clamp-1 mt-0.5">
                          {item.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-[var(--terra)] whitespace-nowrap">
                      {item.period}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-[11px] font-mono font-bold bg-[#F2D68F] text-[#241A15] border border-[#241A15]">
                        {item.level || "-"}
                      </span>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-2 retro-btn-outline"
                          title="Edit"
                          aria-label={`Edit ${item.institution}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.institution)}
                          className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                          title="Hapus"
                          aria-label={`Hapus ${item.institution}`}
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
          aria-label="Modal Pendidikan"
          className="fixed inset-0 z-50 bg-[#241A15]/75 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetForm();
          }}
        >
          <div className="relative w-full max-w-lg retro-card p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--border-ink)]">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
                {editingId ? "Edit Riwayat Pendidikan" : "Tambah Riwayat Pendidikan"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Tutup modal pendidikan"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="edu-inst" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Institusi / Lembaga Pendidikan *
                </label>
                <input
                  id="edu-inst"
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Ma'had Aly Lirboyo"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edu-period" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Periode *
                  </label>
                  <input
                    id="edu-period"
                    type="text"
                    required
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    placeholder="2022 - Sekarang"
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="edu-level" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Level / Jenjang
                  </label>
                  <input
                    id="edu-level"
                    type="text"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    placeholder="Marhalah Ula (M1)"
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edu-notes" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Catatan / Bidang Keilmuan (Opsional)
                </label>
                <textarea
                  id="edu-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Konsentrasi Fikih & Ushul Fikih"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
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
                    <span>Simpan Perubahan</span>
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
