import React, { useState, useEffect } from 'react';
import { Loan } from '../types/index.ts';
import { 
  User, 
  Edit3, 
  X, 
  Check, 
  BookOpen, 
  Sparkles, 
  RefreshCw, 
  UserCheck, 
  BadgeAlert, 
  Hash, 
  Calendar 
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  loan: Loan | null;
  onClose: () => void;
  onSave: (loanId: string, newName: string, newCode: string, syncMaster: boolean) => void;
}

const SAMPLE_NAMES = [
  'Ahmad Fauzi Rahman',
  'Siti Nurhaliza Putri',
  'Budi Santoso Wibowo',
  'Dewi Sartika Kusuma',
  'Rizky Pratama Wijaya',
  'Anisa Rahmawati',
  'Fajar Nugraha Hidayat',
  'Maya Anggraini Dewi',
  'Hendro Wicaksono',
  'Putri Ayu Lestari'
];

export const ChangeBorrowerNameModal: React.FC<Props> = ({
  isOpen,
  loan,
  onClose,
  onSave
}) => {
  const [customName, setCustomName] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [syncMaster, setSyncMaster] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loan) {
      setCustomName(loan.memberName || '');
      setCustomCode(loan.memberCode || '');
      setSyncMaster(false);
      setError(null);
    }
  }, [loan, isOpen]);

  if (!isOpen || !loan) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) {
      setError('Nama peminjam tidak boleh kosong!');
      return;
    }
    onSave(loan.id, trimmedName, customCode.trim() || loan.memberCode, syncMaster);
    onClose();
  };

  const handleApplyPresetName = (name: string) => {
    setCustomName(name);
    setError(null);
  };

  const handleAddSuffix = (suffix: string) => {
    if (!customName.includes(suffix)) {
      setCustomName((prev) => `${prev.trim()} ${suffix}`.trim());
    }
  };

  const handleAddPrefix = (prefix: string) => {
    if (!customName.startsWith(prefix)) {
      setCustomName((prev) => `${prefix} ${prev.trim()}`.trim());
    }
  };

  const handleRandomName = () => {
    const random = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)];
    setCustomName(random);
    setError(null);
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
          {/* Header with Quick Save */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <Edit3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                  Ganti Nama Peminjam Custom
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Transaksi: <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{loan.loanCode}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 transition cursor-pointer"
                title="Simpan nama baru"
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
            {/* Context Card: Transaction & Book Info */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {loan.bookTitle}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      ISBN: {loan.bookIsbn}
                    </p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  loan.status === 'DIKEMBALIKAN'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : loan.status === 'TERLAMBAT'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                }`}>
                  {loan.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block font-sans">Tanggal Pinjam:</span>
                  {loan.loanDate}
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-sans">Tenggat Waktu:</span>
                  {loan.dueDate}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <BadgeAlert className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Custom Borrower Name Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Nama Peminjam Kustom <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleRandomName}
                  className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-semibold flex items-center gap-1 transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Acak Nama
                </button>
              </div>

              <input
                type="text"
                required
                autoFocus
                placeholder="Masukkan nama lengkap peminjam kustom..."
                value={customName}
                onChange={(e) => {
                  setCustomName(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Nama awal: <span className="text-slate-600 dark:text-slate-300 font-medium">{loan.memberName}</span>
              </p>
            </div>

            {/* Custom Member Code / Identifier */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-slate-400" />
                Nomor / Kode Identitas Peminjam (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: LIB-2024-001, TAMU-001, atau NIM/KTP"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Quick Suffix & Title Modifiers */}
            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Tambah Gelar / Status Cepat:
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAddPrefix('Dr.')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + Dr.
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPrefix('Prof.')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + Prof.
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSuffix(', S.Kom')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + , S.Kom
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSuffix('(Dosen Tamu)')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + (Dosen Tamu)
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSuffix('(Mahasiswa)')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + (Mahasiswa)
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSuffix('(Peneliti)')}
                  className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  + (Peneliti)
                </button>
              </div>
            </div>

            {/* Sync Master Member Checkbox */}
            <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncMaster}
                  onChange={(e) => setSyncMaster(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
                />
                <div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                    Sinkronkan ke Data Master Anggota Perpustakaan
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                    Jika dicentang, nama baru juga akan otomatis memperbarui profil anggota <strong>{loan.memberCode}</strong> pada menu Data Anggota.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Modal Footer (Sticky / Fixed at Bottom) */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/95 dark:bg-slate-950/80 backdrop-blur z-10">
            <button
              type="button"
              onClick={() => {
                setCustomName(loan.memberName);
                setCustomCode(loan.memberCode);
              }}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium transition cursor-pointer"
            >
              Reset ke Awal
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition cursor-pointer ring-2 ring-indigo-500/20"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Nama Kustom</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
