import React, { useRef, useState } from 'react';
import {
  ActivityLog,
  Book,
  BookRequest,
  BookReservation,
  Loan,
  Member,
  ThemeId,
} from '../types/index.ts';
import {
  FileSpreadsheet,
  X,
  Download,
  Filter,
  CheckCircle2,
  BookOpen,
  Users,
  Clock,
  Upload,
  Github,
  FileCode2,
  DatabaseBackup,
} from 'lucide-react';
import {
  exportBooksToExcel,
  exportLoansToExcel,
  exportMembersToExcel,
  exportExecutiveReportToExcel,
} from '../utils/exportExcel.ts';
import {
  downloadBackupJson,
  downloadInitialDataTs,
  PustakaBackupPayload,
} from '../utils/exportInitialData.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  loans: Loan[];
  members: Member[];
  bookRequests: BookRequest[];
  reservations: BookReservation[];
  activityLogs: ActivityLog[];
  currentThemeId: ThemeId;
  onImportBackup: (payload: PustakaBackupPayload) => void;
}

export const ExportExcelModal: React.FC<Props> = ({
  isOpen,
  onClose,
  books,
  loans,
  members,
  bookRequests,
  reservations,
  activityLogs,
  currentThemeId,
  onImportBackup,
}) => {
  const [activeMode, setActiveMode] = useState<'EXCEL' | 'SYNC'>('EXCEL');
  const [reportType, setReportType] = useState<'EXECUTIVE' | 'BOOKS' | 'LOANS' | 'MEMBERS'>('EXECUTIVE');
  const [filterLoanStatus, setFilterLoanStatus] = useState<string>('SEMUA');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setDownloadSuccess(msg);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 3500);
  };

  const handleExport = () => {
    setIsExporting(true);
    setDownloadSuccess(null);

    try {
      setTimeout(() => {
        if (reportType === 'EXECUTIVE') {
          exportExecutiveReportToExcel(books, loans, members);
        } else if (reportType === 'BOOKS') {
          exportBooksToExcel(books);
        } else if (reportType === 'LOANS') {
          exportLoansToExcel(loans, {
            filterStatus: filterLoanStatus,
            startDate,
            endDate,
          });
        } else if (reportType === 'MEMBERS') {
          exportMembersToExcel(members);
        }

        setIsExporting(false);
        showToast('File Excel berhasil dibuat dan diunduh ke komputer Anda!');
      }, 400);
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor laporan Excel.');
      setIsExporting(false);
    }
  };

  const handleDownloadInitialDataTs = () => {
    downloadInitialDataTs({
      themeId: currentThemeId,
      books,
      members,
      loans,
      bookRequests,
      reservations,
      activityLogs,
    });
    showToast('File initialData.ts berhasil diunduh! Upload file ini ke folder src/utils/ di GitHub Anda.');
  };

  const handleDownloadJson = () => {
    downloadBackupJson({
      themeId: currentThemeId,
      books,
      members,
      loans,
      bookRequests,
      reservations,
      activityLogs,
    });
    showToast('Backup pustaka-backup.json berhasil diunduh!');
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PustakaBackupPayload;
        if (!Array.isArray(parsed.books)) {
          throw new Error('Format JSON tidak valid');
        }
        onImportBackup(parsed);
        showToast('Seluruh data buku, sampul, dan sirkulasi berhasil dipulihkan!');
      } catch {
        alert('Gagal membaca file backup JSON. Pastikan file berasal dari Backup PustakaDigital.');
      } finally {
        if (jsonInputRef.current) jsonInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              {activeMode === 'EXCEL' ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : (
                <Github className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {activeMode === 'EXCEL' ? 'Export Laporan ke Excel' : 'Sinkron Data ke Publish'}
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  {activeMode === 'EXCEL' ? '.XLSX FORMAT' : 'GITHUB SYNC'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeMode === 'EXCEL'
                  ? 'Generate spreadsheet resmi dengan layout rapi, rumus, dan format data standar'
                  : 'Ekspor buku, sampul, dan data Preview agar tampil identik di situs GitHub Pages'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4 flex gap-2 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveMode('EXCEL')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeMode === 'EXCEL'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Laporan Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('SYNC')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeMode === 'SYNC'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Github className="w-3.5 h-3.5" />
            Sinkron Preview → GitHub
          </button>
        </div>

        {/* Content */}
        {activeMode === 'EXCEL' ? (
          <div className="p-6 space-y-5">
            {/* Choice of report type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Pilih Jenis Laporan:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div
                  onClick={() => setReportType('EXECUTIVE')}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                    reportType === 'EXECUTIVE'
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-xs text-slate-900 dark:text-white">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    Rekap Eksekutif (Multi-Sheet)
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Gabungan Ringkasan, Buku, Sirkulasi & Anggota dalam 4 worksheet.
                  </p>
                </div>

                <div
                  onClick={() => setReportType('LOANS')}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                    reportType === 'LOANS'
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-xs text-slate-900 dark:text-white">
                    <Clock className="w-4 h-4 text-blue-600" />
                    Sirkulasi & Denda
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Riwayat transaksi peminjaman, tanggal jatuh tempo, dan rincian denda.
                  </p>
                </div>

                <div
                  onClick={() => setReportType('BOOKS')}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                    reportType === 'BOOKS'
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-xs text-slate-900 dark:text-white">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Stok & Katalog Buku
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Daftar seluruh judul, ISBN, posisi rak, stok fisik & stok dipinjam.
                  </p>
                </div>

                <div
                  onClick={() => setReportType('MEMBERS')}
                  className={`cursor-pointer p-3.5 rounded-xl border transition-all ${
                    reportType === 'MEMBERS'
                      ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-xs text-slate-900 dark:text-white">
                    <Users className="w-4 h-4 text-amber-600" />
                    Daftar Anggota
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Database anggota aktif, kontak telepon, email, & statistik pinjam.
                  </p>
                </div>
              </div>
            </div>

            {/* Conditional Filters for Loans */}
            {reportType === 'LOANS' && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Filter className="w-3.5 h-3.5 text-slate-500" /> Opsi Filter Sirkulasi
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Status Peminjaman
                    </label>
                    <select
                      value={filterLoanStatus}
                      onChange={(e) => setFilterLoanStatus(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                    >
                      <option value="SEMUA">Semua Status</option>
                      <option value="DIPINJAM">Dipinjam Saja</option>
                      <option value="DIKEMBALIKAN">Dikembalikan Saja</option>
                      <option value="TERLAMBAT">Terlambat (Denda)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Dari Tanggal
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Sampai Tanggal
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats Preview */}
            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center">
              <div>
                <p className="text-[10px] text-slate-400">Total Buku</p>
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">{books.length} Judul</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Total Peminjaman</p>
                <p className="text-base font-bold text-blue-600 dark:text-blue-400">{loans.length} Transaksi</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Total Anggota</p>
                <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">{members.length} Orang</p>
              </div>
            </div>

            {downloadSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{downloadSuccess}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                <FileCode2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Cara 1 (Permanen untuk Semua Pengunjung GitHub Pages)</span>
              </div>
              <p className="text-[11px] text-indigo-800/90 dark:text-indigo-300 leading-relaxed">
                Unduh file <code className="font-mono font-bold">initialData.ts</code> dari Preview ini (berisi {books.length} buku, sampul custom, peminjaman, & tema), lalu upload menggantikan <code className="font-mono">src/utils/initialData.ts</code> di repository GitHub Anda.
              </p>
              <button
                type="button"
                onClick={handleDownloadInitialDataTs}
                className="mt-1 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-2 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh initialData.ts untuk GitHub
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <DatabaseBackup className="w-4 h-4 text-emerald-600" />
                <span>Cara 2 (Transfer Cepat via Backup JSON di Browser)</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Ekspor file JSON dari Preview, lalu buka halaman Publish dan klik Impor JSON di sini untuk langsung menyamakan isi browser.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Ekspor Backup JSON
                </button>
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Impor Backup JSON
                </button>
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonUpload}
                  className="hidden"
                />
              </div>
            </div>

            {downloadSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{downloadSuccess}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {activeMode === 'EXCEL'
              ? 'Format: Microsoft Excel OpenXML (.xlsx)'
              : 'Kompatibel dengan GitHub Pages & Preview'}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Tutup
            </button>
            {activeMode === 'EXCEL' && (
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Membuat Spreadsheet...' : 'Unduh File Excel'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
