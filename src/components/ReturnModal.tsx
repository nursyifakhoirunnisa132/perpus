import React, { useState, useEffect } from 'react';
import { Loan } from '../types/index.ts';
import { RotateCcw, X, Check, AlertCircle, DollarSign, BookCheck, ShieldAlert } from 'lucide-react';

interface Props {
  loan: Loan | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmReturn: (loanId: string, returnDate: string, fineAmount: number, notes: string) => void;
}

const FINE_PER_DAY = 1000; // Rp 1.000 / hari keterlambatan

export const ReturnModal: React.FC<Props> = ({ loan, isOpen, onClose, onConfirmReturn }) => {
  const today = new Date().toISOString().split('T')[0];
  const [returnDate, setReturnDate] = useState(today);
  const [calculatedFine, setCalculatedFine] = useState(0);
  const [daysLate, setDaysLate] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (loan) {
      setReturnDate(today);
      setNotes(loan.notes || '');

      // Calculate days overdue
      const due = new Date(loan.dueDate);
      const ret = new Date(today);
      const diffTime = ret.getTime() - due.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        setDaysLate(diffDays);
        setCalculatedFine(diffDays * FINE_PER_DAY);
      } else {
        setDaysLate(0);
        setCalculatedFine(0);
      }
    }
  }, [loan, isOpen]);

  const handleReturnDateChange = (newDate: string) => {
    setReturnDate(newDate);
    if (!loan) return;
    const due = new Date(loan.dueDate);
    const ret = new Date(newDate);
    const diffTime = ret.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      setDaysLate(diffDays);
      setCalculatedFine(diffDays * FINE_PER_DAY);
    } else {
      setDaysLate(0);
      setCalculatedFine(0);
    }
  };

  if (!isOpen || !loan) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReturn(loan.id, returnDate, calculatedFine, notes);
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
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                  Proses Pengembalian Buku
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Pemeriksaan status tenggat & pemulihan stok buku otomatis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 flex items-center gap-1.5 transition cursor-pointer"
                title="Konfirmasi pengembalian buku"
              >
                <Check className="w-4 h-4" />
                <span>Kembalikan Sekarang</span>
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

          {/* Content - Scrollable */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Detail Transaksi Card */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>Kode Transaksi Sirkulasi:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{loan.loanCode}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Judul Buku:</span>
                <span className="font-bold text-slate-900 dark:text-white max-w-[240px] truncate">{loan.bookTitle}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Nama Peminjam:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{loan.memberName} ({loan.memberCode})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400">Batas Tenggat Waktu:</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{loan.dueDate}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tanggal Realisasi Pengembalian
              </label>
              <input
                type="date"
                required
                value={returnDate}
                onChange={(e) => handleReturnDateChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Denda Status Notification */}
            {daysLate > 0 ? (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs text-rose-900 dark:text-rose-200">
                  <p className="font-bold">
                    Terlambat {daysLate} Hari! (Tarif denda: Rp {FINE_PER_DAY.toLocaleString('id-ID')}/hari)
                  </p>
                  <p className="text-rose-700 dark:text-rose-300">
                    Total Denda Keterlambatan:{' '}
                    <span className="font-bold font-mono text-sm">
                      Rp {calculatedFine.toLocaleString('id-ID')}
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-300">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-medium">Buku dikembalikan tepat waktu. Bebas denda keterlambatan (Rp 0).</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Kondisi Fisik Buku & Catatan Pengembalian
              </label>
              <input
                type="text"
                placeholder="Kondisi buku baik, sampul rapi, halaman lengkap..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Footer (Always Sticky / Fixed at Bottom) */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/95 dark:bg-slate-950/80 backdrop-blur z-10">
            <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Stok buku otomatis bertambah +1 di katalog</span>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition cursor-pointer ring-2 ring-emerald-500/20"
              >
                <Check className="w-4 h-4" />
                <span>Konfirmasi & Kembalikan Buku Sekarang</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
