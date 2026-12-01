import React, { useState, useEffect, useMemo } from 'react';
import { Book } from '../types/index.ts';
import { Bookmark, X, Check, Calendar, AlertCircle, Search, Sparkles, BookOpen, Clock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  book?: Book | null;
  allBooks: Book[];
  onConfirmReservation: (book: Book, pickupDate: string, notes?: string) => void;
  studentName: string;
  studentCode?: string;
}

export const StudentReservationModal: React.FC<Props> = ({
  isOpen,
  onClose,
  book,
  allBooks,
  onConfirmReservation,
  studentName,
  studentCode
}) => {
  // Default pickup date to 2 days from today
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 2);
  const formattedDefault = defaultDate.toISOString().split('T')[0];

  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [pickupDate, setPickupDate] = useState(formattedDefault);
  const [notes, setNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync selected book when opened or book prop changes
  useEffect(() => {
    if (book) {
      setSelectedBookId(book.id);
    } else if (allBooks.length > 0 && !selectedBookId) {
      setSelectedBookId(allBooks[0].id);
    }
  }, [book, isOpen, allBooks]);

  const activeBook = useMemo(() => {
    return allBooks.find((b) => b.id === selectedBookId) || book || allBooks[0] || null;
  }, [allBooks, selectedBookId, book]);

  // Filtered books for search selector
  const selectableBooks = useMemo(() => {
    if (!searchQuery.trim()) return allBooks;
    const q = searchQuery.toLowerCase();
    return allBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.isbn.includes(q)
    );
  }, [allBooks, searchQuery]);

  if (!isOpen) return null;

  const handleQuickDuration = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setPickupDate(d.toISOString().split('T')[0]);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook) {
      alert('Mohon pilih buku yang ingin di-booking!');
      return;
    }
    onConfirmReservation(activeBook, pickupDate, notes.trim());
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-500/30">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Booking & Reservasi Buku</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
                  Siswa / Murid
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Amankan buku koleksi perpustakaan sebelum diambil pembaca lain
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="flex flex-col h-full overflow-hidden">
          {/* Scrollable Form Body */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Book Selector / Search if user wants to change book */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Pilih Koleksi Buku yang Ingin Di-booking <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] text-slate-400 font-normal">
                  Total {allBooks.length} buku terdaftar
                </span>
              </label>

              {/* Book Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ketik judul buku, pengarang, atau ISBN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Dropdown Select */}
              <select
                value={activeBook?.id || ''}
                onChange={(e) => {
                  setSelectedBookId(e.target.value);
                  setSearchQuery('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {selectableBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.availableStock > 0 ? `Tersedia: ${b.availableStock}` : 'Habis / Antrian'})
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Book Spotlight Card */}
            {activeBook && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex gap-3 animate-in fade-in duration-150">
                <div className={`w-16 h-22 rounded-lg bg-gradient-to-br ${activeBook.coverColor} shrink-0 shadow-sm flex items-center justify-center text-white/60 text-[10px] font-bold overflow-hidden`}>
                  {activeBook.coverUrl ? (
                    <img src={activeBook.coverUrl} alt={activeBook.title} className="w-full h-full object-cover" />
                  ) : (
                    'BUKU'
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                      {activeBook.category}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md font-mono bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                      Rak: {activeBook.rackLocation}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-2">
                    {activeBook.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Karya: {activeBook.author} ({activeBook.year})
                  </p>
                  <div className="text-[11px] pt-0.5">
                    {activeBook.availableStock > 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Stok siap diambil: <strong>{activeBook.availableStock}</strong> dari {activeBook.stock} eksemplar
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Semua buku sedang dipinjam (Booking Antrian Prioritas)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Peminjam Data & Pick-up Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Murid / Pemesan
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${studentName} ${studentCode ? `(${studentCode})` : ''}`}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  Batas Ambil di Perpustakaan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>

            {/* Quick Duration Buttons */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-slate-500 dark:text-slate-400 text-[11px]">Durasi Cepat Ambil:</span>
              <button
                type="button"
                onClick={() => handleQuickDuration(1)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950 text-[11px] transition-colors"
              >
                Besok (1 Hari)
              </button>
              <button
                type="button"
                onClick={() => handleQuickDuration(3)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950 text-[11px] transition-colors"
              >
                3 Hari
              </button>
              <button
                type="button"
                onClick={() => handleQuickDuration(7)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950 text-[11px] transition-colors"
              >
                1 Minggu
              </button>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Catatan / Keperluan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Untuk referensi makalah biologi / tugas kelompok..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Information Banner */}
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold">Keuntungan Booking Terdaftar:</div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
                  Buku Anda akan diamankan di meja sirkulasi hingga tanggal <strong>{pickupDate}</strong>. Cukup tunjukkan Kartu Anggota Digital Anda kepada pustakawan saat pengambilan buku.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 shrink-0 bg-slate-50/90 dark:bg-slate-950/60">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Konfirmasi Booking Buku Sekarang</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
