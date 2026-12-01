import React, { useState } from 'react';
import { Book, Member, Loan } from '../types/index.ts';
import { 
  FileSpreadsheet, 
  X, 
  Download, 
  Calendar, 
  Filter, 
  CheckCircle2, 
  BookOpen, 
  Users, 
  Clock 
} from 'lucide-react';
import { 
  exportBooksToExcel, 
  exportLoansToExcel, 
  exportMembersToExcel, 
  exportExecutiveReportToExcel 
} from '../utils/exportExcel.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  loans: Loan[];
  members: Member[];
}

export const ExportExcelModal: React.FC<Props> = ({ isOpen, onClose, books, loans, members }) => {
  const [reportType, setReportType] = useState<'EXECUTIVE' | 'BOOKS' | 'LOANS' | 'MEMBERS'>('EXECUTIVE');
  const [filterLoanStatus, setFilterLoanStatus] = useState<string>('SEMUA');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    setIsExporting(true);
    setDownloadSuccess(false);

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
            endDate
          });
        } else if (reportType === 'MEMBERS') {
          exportMembersToExcel(members);
        }

        setIsExporting(false);
        setDownloadSuccess(true);
        setTimeout(() => {
          setDownloadSuccess(false);
        }, 3000);
      }, 500);
    } catch (err) {
      console.error(err);
      alert('Gagal mengekspor laporan Excel.');
      setIsExporting(false);
    }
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
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Export Laporan ke Excel
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  .XLSX FORMAT
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Generate spreadsheet resmi dengan layout rapi, rumus, dan format data standar
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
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

          {/* Success toast */}
          {downloadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              File Excel berhasil dibuat dan diunduh ke komputer Anda!
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Format: Microsoft Excel OpenXML (.xlsx)
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Tutup
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-sm flex items-center gap-2 transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Membuat Spreadsheet...' : 'Unduh File Excel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
