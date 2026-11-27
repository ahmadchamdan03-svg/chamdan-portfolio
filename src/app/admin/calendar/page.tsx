"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CalendarNote, PingHistory, Schedule } from "@/types/database";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Activity,
  X,
  Clock,
  BookOpen,
} from "lucide-react";

export default function AdminCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const [notes, setNotes] = useState<CalendarNote[]>([]);
  const [, setSchedules] = useState<Schedule[]>([]);
  const [pingHistory, setPingHistory] = useState<PingHistory[]>([]);
  const [nextPingDate, setNextPingDate] = useState<string | null>(null);
  const [, setLoading] = useState(true);

  const [pinging, setPinging] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setFormModalOpen] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDesc, setNoteDesc] = useState("");

  useEffect(() => {
    fetchAllCalendarData();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalOpen) setFormModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  async function fetchAllCalendarData() {
    setLoading(true);
    try {
      const { data: notesData } = await supabase
        .from("calendar_notes")
        .select("*")
        .order("created_at", { ascending: false });
      if (notesData) setNotes(notesData);

      const { data: schedData } = await supabase.from("schedules").select("*");
      if (schedData) setSchedules(schedData);

      const { data: pingData } = await supabase
        .from("ping_history")
        .select("*")
        .order("pinged_at", { ascending: false })
        .limit(10);
      if (pingData) setPingHistory(pingData);

      const { data: cfg } = await supabase
        .from("site_config")
        .select("next_ping_date")
        .limit(1)
        .single();
      if (cfg?.next_ping_date) setNextPingDate(cfg.next_ping_date);
    } catch (err) {
      console.error("Calendar data fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleManualPing = async () => {
    setPinging(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/ping-manual", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal melakukan ping manual");

      setStatusMsg({
        type: "success",
        text: `Ping Supabase berhasil! Jadwal ping berikutnya di-reset ke: ${data.next_ping_date} (+6 hari).`,
      });
      setNextPingDate(data.next_ping_date);
      fetchAllCalendarData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal ping";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setPinging(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    setSavingNote(true);
    try {
      const { error } = await supabase.from("calendar_notes").insert([
        {
          title: noteTitle.trim(),
          description: noteDesc.trim() || null,
          date: selectedDate,
        },
      ]);
      if (error) throw error;

      setStatusMsg({
        type: "success",
        text: `Catatan "${noteTitle}" berhasil disimpan untuk tanggal ${selectedDate}.`,
      });
      setNoteTitle("");
      setNoteDesc("");
      setFormModalOpen(false);
      fetchAllCalendarData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menambah catatan";
      setStatusMsg({ type: "error", text: msg });
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id: string, title: string) => {
    if (!confirm(`Hapus catatan "${title}"?`)) return;
    try {
      const { error } = await supabase.from("calendar_notes").delete().eq("id", id);
      if (error) throw error;
      fetchAllCalendarData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus";
      setStatusMsg({ type: "error", text: msg });
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNamesID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const resetToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today.toISOString().split("T")[0]);
  };

  const getHijriDate = (d: Date) => {
    try {
      const formatter = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
        day: "numeric",
        month: "short",
      });
      return formatter.format(d);
    } catch {
      return "";
    }
  };

  const getFullHijriMonth = (d: Date) => {
    try {
      const formatter = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", {
        month: "long",
        year: "numeric",
      });
      return formatter.format(d);
    } catch {
      return "";
    }
  };

  const calendarCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const cellDate = new Date(year, month, d);
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    calendarCells.push({ dayNumber: d, dateStr, dateObj: cellDate });
  }

  const selectedNotes = notes.filter((n) => n.date === selectedDate);
  const selectedPings = pingHistory.filter(
    (p) => p.pinged_at?.split("T")[0] === selectedDate
  );
  const isSelectedNextPing = nextPingDate === selectedDate;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[var(--border-ink)]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--terra)] font-mono mb-1">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Kalender Masehi &amp; Hijriah</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] tracking-tight">
            Kalender &amp; Auto-Ping Supabase
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Agenda jadwal santri, catatan harian, dan sistem pemantauan ping otomatis 6 harian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleManualPing}
            disabled={pinging}
            className="inline-flex items-center gap-2 px-4 py-2.5 retro-btn-mustard font-mono font-bold text-xs sm:text-sm disabled:opacity-50"
            title="Kirim query ringan SELECT 1 ke Supabase dan reset jadwal berikutnya +6 hari"
          >
            {pinging ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Mem-ping Supabase...</span>
              </>
            ) : (
              <>
                <Activity className="w-4 h-4" aria-hidden="true" />
                <span>Ping Supabase Sekarang</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setFormModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 retro-btn-terra text-xs sm:text-sm font-mono font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Tambah Catatan</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 flex items-center justify-between text-xs sm:text-sm border-2 font-mono font-bold ${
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
            aria-label="Tutup pemberitahuan"
            className="p-1"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Auto-Ping Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 retro-card flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--petrol-tint)] border-2 border-[var(--border-ink)] flex items-center justify-center text-[var(--petrol-ink)] shrink-0">
            <Activity className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-[var(--ink-muted)]">Jadwal Ping Berikutnya</div>
            <div className="text-sm font-bold font-mono text-[var(--terra)]">
              {nextPingDate || "Belum diset"}
            </div>
          </div>
        </div>

        <div className="p-4 retro-card flex items-center gap-3">
          <div className="w-10 h-10 bg-[#F2D68F] border-2 border-[#241A15] flex items-center justify-center text-[#241A15] shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-[var(--ink-muted)]">Interval Rutin Vercel Cron</div>
            <div className="text-sm font-bold font-mono text-[var(--ink)]">
              Setiap 6 Hari (00:00 UTC)
            </div>
          </div>
        </div>

        <div className="p-4 retro-card flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] flex items-center justify-center text-[var(--terra)] shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-[var(--ink-muted)]">Bulan Hijriah Saat Ini</div>
            <div className="text-sm font-serif font-bold text-[var(--ink)]">
              {getFullHijriMonth(currentDate)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 retro-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[var(--border-ink)]">
            <div className="flex items-center gap-3">
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
                {monthNamesID[month]} {year}
              </h2>
              <span className="text-xs font-serif font-bold text-[#241A15] px-2.5 py-1 bg-[#F2D68F] border border-[#241A15]">
                {getFullHijriMonth(currentDate)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetToToday}
                className="px-3 py-1.5 retro-btn-outline text-xs font-mono font-bold"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Bulan sebelumnya"
                className="p-1.5 retro-btn-outline"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Bulan berikutnya"
                className="p-1.5 retro-btn-outline"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-[11px] font-mono font-bold text-[var(--ink-muted)] uppercase tracking-wider pb-1">
            {["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"].map((w, i) => (
              <div key={w} className={i === 0 ? "text-[var(--alert)]" : ""}>
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[70px] sm:min-h-[85px] bg-[var(--bg-band)]/40 border border-[var(--border-ink)]/20 opacity-40"
                  />
                );
              }

              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === new Date().toISOString().split("T")[0];
              const isNextPing = cell.dateStr === nextPingDate;
              const dayNotes = notes.filter((n) => n.date === cell.dateStr);
              const dayPings = pingHistory.filter(
                (p) => p.pinged_at?.split("T")[0] === cell.dateStr
              );

              return (
                <button
                  type="button"
                  key={cell.dateStr}
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`min-h-[70px] sm:min-h-[85px] p-2 border-2 text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#F2D68F] text-[#241A15] border-[#241A15] shadow-[3px_3px_0_#241A15]"
                      : isToday
                      ? "bg-[var(--petrol-tint)] text-[var(--petrol-ink)] border-[var(--petrol)]"
                      : "bg-[var(--bg-paper)] text-[var(--ink)] border-[var(--border-ink)]/40 hover:border-[var(--border-ink)]"
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <span
                      className={`text-xs sm:text-sm font-bold font-mono ${
                        isToday && !isSelected ? "text-[var(--terra)]" : ""
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    <span className="text-[10px] font-serif opacity-75 leading-none">
                      {getHijriDate(cell.dateObj).split(" ")[0]}
                    </span>
                  </div>

                  <div className="space-y-1 mt-1 w-full">
                    {isNextPing && (
                      <div className="inline-flex items-center gap-1 px-1 py-0.5 text-[9px] font-mono bg-[var(--terra)] text-[#FFFDF8] font-bold">
                        <Activity className="w-2.5 h-2.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Next Ping</span>
                      </div>
                    )}

                    {dayPings.length > 0 && (
                      <div
                        className="w-2 h-2 bg-[var(--petrol)] inline-block mr-1 border border-[var(--border-ink)]"
                        title="Pernah di-ping"
                      />
                    )}

                    {dayNotes.length > 0 && (
                      <div className="px-1.5 py-0.5 text-[9px] bg-[var(--bg-card)] border border-[var(--border-ink)] text-[var(--ink)] truncate max-w-full font-mono">
                        {dayNotes[0].title}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="retro-card p-6 space-y-5">
            <div>
              <div className="text-xs font-mono font-bold text-[var(--terra)] uppercase tracking-wider mb-1">
                Agenda Tanggal Terpilih
              </div>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-[var(--ink)]">
                {selectedDate}
              </h3>
              <p className="text-xs font-serif text-[var(--ink-muted)]">
                {getHijriDate(new Date(selectedDate))}
              </p>
            </div>

            {isSelectedNextPing && (
              <div className="p-3.5 bg-[#F2D68F] text-[#241A15] border-2 border-[#241A15] text-xs flex items-center gap-2.5 font-mono">
                <Activity className="w-4 h-4 shrink-0 text-[#A63D22]" aria-hidden="true" />
                <span>
                  <strong>Jadwal Ping Otomatis Supabase</strong> via Vercel Cron.
                </span>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[var(--ink-muted)] border-b-2 border-[var(--border-ink)]/40 pb-2">
                <span>Catatan &amp; Agenda ({selectedNotes.length})</span>
                <button
                  type="button"
                  onClick={() => setFormModalOpen(true)}
                  className="text-[var(--terra)] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tambah</span>
                </button>
              </div>

              {selectedNotes.length === 0 ? (
                <div className="text-center py-6 text-[var(--ink-muted)] text-xs font-mono">
                  Tidak ada catatan agenda untuk tanggal ini.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 bg-[var(--bg-band)] border-2 border-[var(--border-ink)] flex items-start justify-between gap-2"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-[var(--ink)]">
                          {note.title}
                        </h4>
                        {note.description && (
                          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                            {note.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(note.id, note.title)}
                        className="text-[var(--alert)] hover:bg-[var(--alert-tint)] p-1"
                        title="Hapus Catatan"
                        aria-label={`Hapus catatan ${note.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedPings.length > 0 && (
              <div className="space-y-2 pt-2 border-t-2 border-dashed border-[var(--border-ink)]/40">
                <div className="text-xs font-mono font-bold text-[var(--ink-muted)]">
                  Aktivitas Ping pada Tanggal Ini:
                </div>
                {selectedPings.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 bg-[var(--bg-paper)] border border-[var(--border-ink)] text-xs flex items-center justify-between font-mono"
                  >
                    <span className="capitalize font-bold text-[var(--ink)]">
                      Ping {p.type}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--terra)]">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tambah Catatan Agenda"
          className="fixed inset-0 z-50 bg-[#241A15]/75 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-md retro-card p-6 shadow-[8px_8px_0_var(--border-ink)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-ink)]">
              <h3 className="text-base font-serif font-bold text-[var(--ink)]">
                Tambah Catatan Agenda
              </h3>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                aria-label="Tutup modal catatan"
                className="p-1.5 retro-btn-outline"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <div>
                <label htmlFor="cal-date" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Tanggal Agenda
                </label>
                <input
                  id="cal-date"
                  type="date"
                  required
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3.5 py-2 retro-input text-xs font-mono"
                />
              </div>

              <div>
                <label htmlFor="cal-title" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Judul Catatan / Agenda *
                </label>
                <input
                  id="cal-title"
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Kajian Kitab atau Jadwal Meeting"
                  className="w-full px-3.5 py-2 retro-input text-xs"
                />
              </div>

              <div>
                <label htmlFor="cal-desc" className="block text-xs font-mono font-bold text-[var(--ink)] mb-1">
                  Deskripsi / Keterangan Tambahan
                </label>
                <textarea
                  id="cal-desc"
                  rows={3}
                  value={noteDesc}
                  onChange={(e) => setNoteDesc(e.target.value)}
                  placeholder="Detail lokasi, kitab yang dibawa, atau audiens..."
                  className="w-full px-3.5 py-2 retro-input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-[var(--border-ink)]/30">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="px-3.5 py-2 retro-btn-outline text-xs font-mono font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="px-4 py-2 retro-btn-terra text-xs font-mono font-bold"
                >
                  {savingNote ? "Menyimpan..." : "Simpan Catatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
