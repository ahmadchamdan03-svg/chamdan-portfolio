"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Schedule } from "@/types/database";
import {
  Calendar,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Search,
  Clock,
  MapPin,
  User,
} from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

const CATEGORIES = [
  { value: "Turats", label: "Turats" },
  { value: "Fikih", label: "Kajian Fikih" },
  { value: "Tahfidz", label: "Tahfidz & Tajwid" },
  { value: "Ma'had Aly", label: "Ma'had Aly" },
  { value: "Santri Tech Lab", label: "Santri Tech Lab" },
  { value: "Umum", label: "Kajian Umum" },
];

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Turats");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [speaker, setSpeaker] = useState("Ahmad Chamdan Yuwafin");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetchSchedules();
  }, []);

  async function fetchSchedules() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("schedules")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setSchedules(data);
      }
    } catch (err) {
      console.error("Schedules fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Turats");
    setDate("");
    setTime("");
    setLocation("");
    setSpeaker("Ahmad Chamdan Yuwafin");
    setDescription("");
    setFormOpen(false);
  };

  const handleEdit = (item: Schedule) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category || "Turats");
    setDate(item.date);
    setTime(item.time);
    setLocation(item.location);
    setSpeaker(item.speaker || "");
    setDescription(item.description || "");
    setFormOpen(true);
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Hapus jadwal kajian "${itemTitle}"?`)) return;

    try {
      const { error } = await supabase.from("schedules").delete().eq("id", id);
      if (error) throw error;

      setStatusMsg({
        type: "success",
        text: `Jadwal "${itemTitle}" berhasil dihapus.`,
      });
      fetchSchedules();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus jadwal";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date.trim() || !time.trim() || !location.trim()) {
      setStatusMsg({
        type: "error",
        text: "Judul, tanggal/hari, waktu, dan lokasi wajib diisi.",
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    const payload = {
      title: title.trim(),
      category: category.trim(),
      date: date.trim(),
      time: time.trim(),
      location: location.trim(),
      speaker: speaker.trim() || null,
      description: description.trim() || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from("schedules").update(payload).eq("id", editingId);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Jadwal kajian berhasil diperbarui." });
      } else {
        const { error } = await supabase.from("schedules").insert([payload]);
        if (error) throw error;
        setStatusMsg({ type: "success", text: "Jadwal kajian baru berhasil ditambahkan." });
      }

      resetForm();
      fetchSchedules();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan jadwal";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const filtered = schedules.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.date.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--terra)] font-mono mb-1">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Agenda &amp; Halaqah</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] tracking-tight">
            Jadwal Kajian
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Atur agenda kajian kitab turats, halaqah santri, dan sesi mentoring developer.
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
          <span>Tambah Jadwal</span>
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

      <div className="flex items-center gap-3 retro-input px-3.5 py-2.5">
        <Search className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
        <input
          type="text"
          aria-label="Cari jadwal kajian"
          placeholder="Cari judul kajian, kategori, waktu, atau lokasi..."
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
            <Calendar className="w-10 h-10 mx-auto text-[var(--ink-muted)] mb-2" aria-hidden="true" />
            <p className="text-sm font-bold text-[var(--ink)]">
              Tidak ada jadwal kajian ditemukan.
            </p>
            <p className="text-xs font-mono">
              Klik &quot;Tambah Jadwal&quot; untuk menambahkan agenda pertama Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-[var(--ink)]">
              <thead className="bg-[var(--bg-band)] font-mono font-bold uppercase text-[11px] tracking-wider border-b-2 border-[var(--border-ink)]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Kajian &amp; Kitab</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Hari &amp; Waktu</th>
                  <th className="py-3.5 px-4">Lokasi &amp; Pengampu</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)]/30">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--bg-band)]/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-medium max-w-xs">
                      <div className="font-serif font-bold text-sm sm:text-base text-[var(--ink)]">
                        {item.title}
                      </div>
                      {item.description && (
                        <div className="text-[11px] text-[var(--ink-muted)] line-clamp-1 mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-[11px] font-mono font-bold bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border border-[var(--border-ink)]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-[var(--terra)] text-xs">
                        {item.date}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>{item.time}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-[var(--ink)]">
                      <div className="flex items-center gap-1 line-clamp-1">
                        <MapPin className="w-3 h-3 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                        <span>{item.location}</span>
                      </div>
                      {item.speaker && (
                        <div className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)] mt-0.5">
                          <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{item.speaker}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-2 retro-btn-outline"
                          title="Edit"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-2 bg-[var(--alert-tint)] hover:bg-[var(--alert)] text-[var(--alert)] hover:text-[#FFFDF8] border-2 border-[var(--alert)] transition-colors"
                          title="Hapus"
                          aria-label={`Hapus ${item.title}`}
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
          aria-label="Modal Jadwal Kajian"
          className="fixed inset-0 z-50 bg-[#241A15]/75 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) resetForm();
          }}
        >
          <div className="relative w-full max-w-lg retro-card p-6 sm:p-8 shadow-[8px_8px_0_var(--border-ink)] space-y-6">
            <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--border-ink)]">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
                {editingId ? "Edit Jadwal Kajian" : "Tambah Jadwal Kajian"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Tutup modal jadwal"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="sch-title" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Judul Kajian *
                </label>
                <input
                  id="sch-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Kajian Kitab Al-Asybah wan Nadza'ir"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sch-cat" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Kategori *
                  </label>
                  <select
                    id="sch-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sch-date" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Hari / Tanggal *
                  </label>
                  <input
                    id="sch-date"
                    type="text"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="Setiap Sabtu Malam Ahad"
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sch-time" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Waktu / Jam *
                  </label>
                  <input
                    id="sch-time"
                    type="text"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="19:45 - 21:30 WIB"
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="sch-speaker" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                    Pengampu / Narasumber
                  </label>
                  <input
                    id="sch-speaker"
                    type="text"
                    value={speaker}
                    onChange={(e) => setSpeaker(e.target.value)}
                    placeholder="Ahmad Chamdan Yuwafin"
                    className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sch-loc" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Lokasi / Majelis *
                </label>
                <input
                  id="sch-loc"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Gedung Ma'had Aly Lirboyo, Lt. 2"
                  className="w-full px-3.5 py-2.5 retro-input text-xs sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="sch-desc" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1.5">
                  Deskripsi / Kitab Rujukan (Opsional)
                </label>
                <textarea
                  id="sch-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Membahas kaidah fikih kontemporer."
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
