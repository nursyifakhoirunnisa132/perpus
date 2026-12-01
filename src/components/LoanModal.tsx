import React, { useState } from 'react';
import { Book, Member, Loan } from '../types/index.ts';
import { BookCheck, X, Check, Calendar, User, BookOpen, Edit3, Sparkles } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  members: Member[];
  onSaveLoan: (newLoan: Omit<Loan, 'id'>) => void;
  initialBookId?: string;
}

export const LoanModal: React.FC<Props> = ({ isOpen, onClose, books, members, onSaveLoan, initialBookId }) => {
  const activeMembers = members.filter((m) => m.status === 'AKTIF');

  const [selectedBookId, setSelectedBookId] = useState(initialBookId || books[0]?.id || '');
  const [selectedMemberId, setSelectedMemberId] = useState(activeMembers[0]?.id || '');
  const [borrowerMode, setBorrowerMode] = useState<'EXISTING' | 'CUSTOM'>('EXISTING');
  const [customBorrowerName, setCustomBorrowerName] = useState('');
  const [customBorrowerCode, setCustomBorrowerCode] = useState('');

  React.useEffect(() => {
    if (initialBookId && books.some(b => b.id === initialBookId)) {
      setSelectedBookId(initialBookId);
    } else if (books[0]) {
      setSelectedBookId(books[0].id);
    }
  }, [initialBookId, isOpen, books]);
  
  const today = new Date().toISOString().split('T')[0];
  const [loanDate, setLoanDate] = useState(today);

  // Default due date is 14 days from today
  const defaultDueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleQuickDuration = (days: number) => {
    const base = new Date(loanDate);
    base.setDate(base.getDate() + days);
    setDueDate(base.toISOString().split('T')[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const book = books.find((b) => b.id === selectedBookId);

    if (!book) {
      alert('Pilih buku yang valid!');
      return;
    }

    if (book.availableStock <= 0) {
      const proceed = confirm(`Perhatian: Stok buku "${book.title}" tercatat 0 di rak. Apakah Anda ingin tetap meminjamkan buku ini (otorisasi khusus)?`);
      if (!proceed) return;
    }

    let memberId = '';
    let memberName = '';
    let memberCode = '';

    if (borrowerMode === 'EXISTING') {
      const member = members.find((m) => m.id === selectedMemberId);
      if (!member) {
        alert('Pilih anggota peminjam yang valid!');
        return;
      }
      memberId = member.id;
      memberName = member.fullName;
      memberCode = member.memberCode;
    } else {
      if (!customBorrowerName.trim()) {
        alert('Mohon masukkan nama peminjam custom!');
        return;
      }
      memberId = `custom-mem-${Date.now().toString(36)}`;
      memberName = customBorrowerName.trim();
      memberCode = customBorrowerCode.trim() || `TAMU-${Math.floor(100 + Math.random() * 900)}`;
    }

    const loanCode = `TRX-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(100 + Math.random() * 900)}`;

    onSaveLoan({
      loanCode,
      bookId: book.id,
      bookTitle: book.title,
      bookIsbn: book.isbn,
      memberId,
      memberName,
      memberCode,
      loanDate,
      dueDate,
      returnDate: undefined,
      fineAmount: 0,
      status: 'DIPINJAM',
      notes: notes.trim()
    });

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
        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          {/* Header with Quick Confirm Button */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <BookCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                  Transaksi Peminjaman Baru
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Pencatatan sirkulasi buku perpustakaan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                disabled={books.length === 0}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/25 flex items-center gap-1.5 transition cursor-pointer"
                title="Konfirmasi peminjaman"
              >
                <Check className="w-4 h-4" />
                <span>Simpan</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title="Tutup (Batal)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Form Body - Scrollable */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Peminjam Selector with Custom Name Option */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Data Peminjam <span className="text-rose-500">*</span>
              </label>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-700/80 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setBorrowerMode('EXISTING')}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                    borrowerMode === 'EXISTING'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Anggota Terdaftar
                </button>
                <button
                  type="button"
                  onClick={() => setBorrowerMode('CUSTOM')}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer flex items-center gap-1 ${
                    borrowerMode === 'CUSTOM'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <Edit3 className="w-3 h-3" />
                  Nama Custom
                </button>
              </div>
            </div>

            {borrowerMode === 'EXISTING' ? (
              <div>
                <select
                  required
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {activeMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.memberCode} — {m.fullName}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Pilih dari {activeMembers.length} anggota aktif terdaftar.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Muhammad Rizky Pratama / Tamu Khusus..."
                    value={customBorrowerName}
                    onChange={(e) => setCustomBorrowerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Kode / ID Peminjam (opsional, misal: TAMU-01, NIM, NIK)"
                    value={customBorrowerCode}
                    onChange={(e) => setCustomBorrowerCode(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomBorrowerName('Peminjam Tamu Khusus')}
                    className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 transition whitespace-nowrap"
                  >
                    Preset Tamu
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-slate-400" /> Pilih Buku yang Dipinjam <span className="text-rose-500">*</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                {books.length} buku terdaftar
              </span>
            </label>
            <select
              required
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {books.length === 0 ? (
                <option disabled value="">Tidak ada buku terdaftar di katalog</option>
              ) : (
                books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.availableStock > 0 ? `Sisa Stok: ${b.availableStock}` : 'Stok 0 / Cadangan'})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Tanggal Peminjaman
              </label>
              <input
                type="date"
                required
                value={loanDate}
                onChange={(e) => setLoanDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Batas Tenggat Kembali
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Quick duration presets */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Durasi cepat:</span>
            <button
              type="button"
              onClick={() => handleQuickDuration(7)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              7 Hari (1 Minggu)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDuration(14)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              14 Hari (2 Minggu)
            </button>
            <button
              type="button"
              onClick={() => handleQuickDuration(30)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition"
            >
              30 Hari (1 Bulan)
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Catatan Peminjaman (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Keperluan tugas akhir, skripsi, referensi mata kuliah"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          </div>

          {/* Footer (Always Sticky / Fixed at Bottom) */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/95 dark:bg-slate-950/80 backdrop-blur z-10">
            <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span>Stok buku otomatis diperbarui</span>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={books.length === 0}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-95 text-white text-sm font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition cursor-pointer ring-2 ring-blue-500/20"
              >
                <Check className="w-4 h-4" />
                <span>Konfirmasi Peminjaman</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
