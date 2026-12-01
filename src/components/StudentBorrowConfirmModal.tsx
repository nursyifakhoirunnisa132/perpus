import React, { useState } from 'react';
import { Book } from '../types/index.ts';
import { 
  BookCheck, 
  X, 
  Check, 
  Calendar, 
  User, 
  BookOpen, 
  Clock, 
  AlertCircle, 
  Sparkles,
  MapPin,
  Tag
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  book: Book | null;
  studentName: string;
  studentCode: string;
  studentClass?: string;
  onClose: () => void;
  onConfirmBorrow: (book: Book, loanDate: string, dueDate: string, notes?: string) => void;
}

export const StudentBorrowConfirmModal: React.FC<Props> = ({
  isOpen,
  book,
  studentName,
  studentCode,
  studentClass,
  onClose,
  onConfirmBorrow
}) => {
  const today = new Date().toISOString().split('T')[0];
  const defaultDueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const [loanDate, setLoanDate] = useState(today);
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [durationDays, setDurationDays] = useState(14);
  const [notes, setNotes] = useState('');

  if (!isOpen || !book) return null;

  const handleSelectDays = (days: number) => {
    setDurationDays(days);
    const d = new Date(loanDate);
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().split('T')[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmBorrow(book, loanDate, dueDate, notes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/20 dark:to-teal-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <BookCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Konfirmasi Peminjaman Buku
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Peminjaman langsung atas nama akun siswa Anda
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Target Book Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-start gap-3.5">
            <div className={`w-14 h-20 rounded-lg shrink-0 overflow-hidden shadow-md flex items-center justify-center bg-gradient-to-br ${book.coverColor || 'from-emerald-600 to-teal-700'} text-white`}>
              {book.coverUrl ? (
                <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
              ) : (
                <BookOpen className="w-6 h-6 opacity-80" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 mb-1">
                {book.category}
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                {book.title}
              </h3>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Karya: <strong>{book.author}</strong> ({book.year})
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 mt-1.5">
                <span className="flex items-center gap-1 font-mono">
                  <Tag className="w-3 h-3 text-slate-400" /> {book.isbn}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" /> Rak: {book.rackLocation}
                </span>
                <span className={`font-semibold ${book.availableStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
                  Tersedia: {book.availableStock} eks
                </span>
              </div>
            </div>
          </div>

          {/* Student Info */}
          <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {studentName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  NIS: <span className="font-mono">{studentCode}</span> • Kelas: {studentClass || 'Siswa'}
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Anggota Aktif
            </span>
          </div>

          {/* Loan Durations & Dates */}
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                Durasi Peminjaman:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[7, 14, 21].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => handleSelectDays(days)}
                    className={`py-2 px-3 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                      durationDays === days
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {days} Hari
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Tanggal Pinjam (Hari Ini)
                </label>
                <input
                  type="date"
                  value={loanDate}
                  onChange={(e) => setLoanDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Batas Pengembalian (Tenggat)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Catatan / Keperluan (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Untuk tugas literasi kelas / bahan riset mandiri"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Info Notice */}
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-start gap-2 text-[11px]">
            <AlertCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Buku akan langsung tercatat di <strong>Pinjaman Saya</strong> dengan judul <strong>{book.title}</strong>. Harap kembalikan tepat waktu sebelum {dueDate} untuk menghindari denda keterlambatan.
            </span>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-md shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Konfirmasi & Pinjam Buku Sekarang</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
