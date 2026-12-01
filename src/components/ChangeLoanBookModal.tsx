import React, { useState, useEffect, useMemo } from 'react';
import { Book, Loan } from '../types/index.ts';
import { 
  BookOpen, 
  X, 
  Check, 
  Search, 
  AlertCircle, 
  Sparkles, 
  ArrowRightLeft, 
  Layers, 
  BookmarkCheck,
  RotateCcw
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  loan: Loan | null;
  books: Book[];
  onClose: () => void;
  onSave: (loanId: string, newBook: Book, reason?: string) => void;
}

export const ChangeLoanBookModal: React.FC<Props> = ({
  isOpen,
  loan,
  books,
  onClose,
  onSave
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [reason, setReason] = useState('Koreksi judul buku yang sebenarnya dipinjam');

  useEffect(() => {
    if (loan) {
      // Find matching book or default to empty
      setSelectedBookId(loan.bookId);
      setSearchQuery('');
      setReason('Koreksi judul buku yang sebenarnya dipinjam');
    }
  }, [loan, isOpen]);

  const filteredBooks = useMemo(() => {
    if (!searchQuery.trim()) return books;
    const q = searchQuery.toLowerCase();
    return books.filter(b => 
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.isbn.includes(q)
    );
  }, [books, searchQuery]);

  const selectedBook = useMemo(() => {
    return books.find(b => b.id === selectedBookId);
  }, [books, selectedBookId]);

  if (!isOpen || !loan) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) {
      alert('Pilih buku pengganti terlebih dahulu!');
      return;
    }

    if (selectedBook.id === loan.bookId && selectedBook.title.trim().toLowerCase() === loan.bookTitle.trim().toLowerCase()) {
      alert('Buku yang dipilih sama persis dengan data saat ini. Pilih buku yang berbeda untuk dikoreksi.');
      return;
    }

    onSave(loan.id, selectedBook, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/70 to-slate-50 dark:from-indigo-950/20 dark:to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Koreksi Judul Buku Pinjaman
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-bold">
                  {loan.loanCode}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Peminjam: <strong className="text-slate-700 dark:text-slate-300">{loan.memberName}</strong> ({loan.memberCode})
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Current vs New comparison */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Judul Buku Tercatat Saat Ini:</span>
            </div>
            <div className="text-sm font-bold text-amber-950 dark:text-amber-100 bg-white/70 dark:bg-slate-900/60 p-2.5 rounded-lg border border-amber-200/60 dark:border-amber-800/40">
              {loan.bookTitle}
            </div>
            <p className="text-[11px] text-amber-700 dark:text-amber-400">
              Jika buku yang sebenarnya Anda bawa/pinjam adalah buku lain (misalnya <strong>Sisi Tergelap Surga</strong>), silakan pilih buku yang benar di bawah ini untuk memperbaiki riwayat pinjaman dan stok rak.
            </p>
          </div>

          {/* Search Box */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              Pilih Buku yang Sebenarnya Dipinjam
            </label>
            <div className="relative mb-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari judul buku (misal: Sisi Tergelap Surga, Laut Bercerita, Clean Architecture)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            {/* Quick Suggestions */}
            <div className="flex items-center gap-1.5 mb-2.5 flex-wrap">
              <span className="text-[10px] text-slate-400">Saran Cepat:</span>
              {books.slice(0, 4).map(b => (
                <button
                  type="button"
                  key={b.id}
                  onClick={() => {
                    setSelectedBookId(b.id);
                    setSearchQuery('');
                  }}
                  className={`text-[10px] px-2 py-0.5 rounded-md transition-colors cursor-pointer border ${
                    selectedBookId === b.id 
                      ? 'bg-indigo-600 text-white border-indigo-600 font-bold' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {b.title.slice(0, 26)}...
                </button>
              ))}
            </div>

            {/* Book List Selection */}
            <div className="max-h-56 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-800 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-900/50">
              {filteredBooks.map((book) => {
                const isSelected = selectedBookId === book.id;
                const isCurrent = book.id === loan.bookId || book.title.trim().toLowerCase() === loan.bookTitle.trim().toLowerCase();

                return (
                  <div
                    key={book.id}
                    onClick={() => setSelectedBookId(book.id)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100 shadow-xs'
                        : isCurrent
                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900 text-slate-700 dark:text-slate-300 opacity-70'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="truncate">{book.title}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                            (Buku Saat Ini)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {book.author} • {book.category} • Rak: {book.rackLocation}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        book.availableStock > 0 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' 
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        Stok: {book.availableStock}
                      </span>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Catatan Koreksi (Opsional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Contoh: Koreksi salah pilih buku, fisik yang dibawa adalah Sisi Tergelap Surga"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Selected Summary preview */}
          {selectedBook && selectedBook.id !== loan.bookId && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
              <BookmarkCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong>Konfirmasi Perubahan:</strong>
                <p className="mt-0.5 text-[11px] text-emerald-800 dark:text-emerald-300">
                  Judul pinjaman akan diubah menjadi <strong className="underline">{selectedBook.title}</strong> ({selectedBook.isbn}). Stok buku lama akan dikembalikan (+1), dan stok buku baru akan disesuaikan (-1).
                </p>
              </div>
            </div>
          )}

          {/* Buttons */}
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
              disabled={!selectedBook || selectedBook.id === loan.bookId}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Koreksi Judul</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
