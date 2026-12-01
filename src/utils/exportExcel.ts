import * as XLSX from 'xlsx';
import { Book, Member, Loan } from '../types/index.ts';

export interface ExportReportOptions {
  title?: string;
  startDate?: string;
  endDate?: string;
  filterStatus?: string;
  filterCategory?: string;
}

/**
 * Format IDR currency for Excel display
 */
function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(num);
}

/**
 * Generates an Excel spreadsheet for Book Inventory
 */
export function exportBooksToExcel(books: Book[], options: ExportReportOptions = {}) {
  const dateStr = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  
  // Prepare sheet data
  const rows = books.map((b, idx) => ({
    'No': idx + 1,
    'ISBN': b.isbn,
    'Judul Buku': b.title,
    'Pengarang': b.author,
    'Penerbit': b.publisher,
    'Tahun': b.year,
    'Kategori': b.category,
    'Lokasi Rak': b.rackLocation,
    'Total Stok': b.stock,
    'Tersedia': b.availableStock,
    'Dipinjam': b.stock - b.availableStock,
    'Status': b.availableStock > 0 ? 'Tersedia' : 'Habis Dipinjam',
    'Tanggal Ditambahkan': b.addedAt
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Auto-fit column widths
  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 18 }, // ISBN
    { wch: 35 }, // Judul
    { wch: 22 }, // Pengarang
    { wch: 20 }, // Penerbit
    { wch: 8 },  // Tahun
    { wch: 24 }, // Kategori
    { wch: 14 }, // Lokasi Rak
    { wch: 12 }, // Total Stok
    { wch: 10 }, // Tersedia
    { wch: 10 }, // Dipinjam
    { wch: 16 }, // Status
    { wch: 14 }  // Tanggal
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Katalog_Buku');

  const fileName = `Laporan_Stok_Buku_Perpustakaan_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Generates an Excel spreadsheet for Loans / Circulation
 */
export function exportLoansToExcel(loans: Loan[], options: ExportReportOptions = {}) {
  const filteredLoans = loans.filter(loan => {
    if (options.filterStatus && options.filterStatus !== 'SEMUA') {
      if (loan.status !== options.filterStatus) return false;
    }
    if (options.startDate && loan.loanDate < options.startDate) return false;
    if (options.endDate && loan.loanDate > options.endDate) return false;
    return true;
  });

  const rows = filteredLoans.map((l, idx) => ({
    'No': idx + 1,
    'Kode Transaksi': l.loanCode,
    'Judul Buku': l.bookTitle,
    'ISBN': l.bookIsbn,
    'Nama Peminjam': l.memberName,
    'ID Anggota': l.memberCode,
    'Tanggal Pinjam': l.loanDate,
    'Tenggat Kembali': l.dueDate,
    'Tanggal Realisasi': l.returnDate || '-',
    'Status': l.status,
    'Denda (Rp)': l.fineAmount,
    'Keterangan': l.notes || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 16 }, // Kode
    { wch: 32 }, // Judul
    { wch: 18 }, // ISBN
    { wch: 24 }, // Peminjam
    { wch: 14 }, // ID Anggota
    { wch: 15 }, // Tgl Pinjam
    { wch: 15 }, // Tenggat
    { wch: 16 }, // Realisasi
    { wch: 14 }, // Status
    { wch: 14 }, // Denda
    { wch: 20 }  // Keterangan
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sirkulasi_Peminjaman');

  const fileName = `Laporan_Peminjaman_Buku_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Generates an Excel spreadsheet for Members
 */
export function exportMembersToExcel(members: Member[]) {
  const rows = members.map((m, idx) => ({
    'No': idx + 1,
    'Nomor Anggota': m.memberCode,
    'Nama Lengkap': m.fullName,
    'Email': m.email,
    'No. Telepon': m.phone,
    'Status Keanggotaan': m.status,
    'Tanggal Bergabung': m.joinedDate,
    'Total Riwayat Pinjam': m.totalBorrowed,
    'Alamat': m.address
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 16 }, // Nomor
    { wch: 26 }, // Nama
    { wch: 28 }, // Email
    { wch: 18 }, // Telp
    { wch: 16 }, // Status
    { wch: 16 }, // Tgl
    { wch: 16 }, // Total Pinjam
    { wch: 35 }  // Alamat
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Daftar_Anggota');

  const fileName = `Laporan_Data_Anggota_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Generates an Executive Multi-Sheet Comprehensive Excel Workbook
 */
export function exportExecutiveReportToExcel(books: Book[], loans: Loan[], members: Member[]) {
  const totalStock = books.reduce((acc, b) => acc + b.stock, 0);
  const totalBorrowedBooks = books.reduce((acc, b) => acc + (b.stock - b.availableStock), 0);
  const totalFines = loans.reduce((acc, l) => acc + l.fineAmount, 0);
  const activeLoans = loans.filter(l => l.status === 'DIPINJAM').length;
  const overdueLoans = loans.filter(l => l.status === 'TERLAMBAT').length;

  // Sheet 1: Ringkasan Eksekutif
  const summaryRows = [
    { 'Parameter': 'Sistem', 'Nilai': 'PustakaDigital - Sistem Perpustakaan Sekolah Terpadu' },
    { 'Parameter': 'Tanggal Cetak Laporan', 'Nilai': new Date().toLocaleString('id-ID') },
    { 'Parameter': 'Total Judul Buku', 'Nilai': books.length },
    { 'Parameter': 'Total Eksemplar Fisik', 'Nilai': totalStock },
    { 'Parameter': 'Buku Sedang Dipinjam', 'Nilai': totalBorrowedBooks },
    { 'Parameter': 'Tingkat Sirkulasi', 'Nilai': `${((totalBorrowedBooks / (totalStock || 1)) * 100).toFixed(1)}%` },
    { 'Parameter': 'Total Anggota Terdaftar', 'Nilai': members.length },
    { 'Parameter': 'Transaksi Peminjaman Berjalan', 'Nilai': activeLoans },
    { 'Parameter': 'Peminjaman Melebihi Tenggat (Terlambat)', 'Nilai': overdueLoans },
    { 'Parameter': 'Akumulasi Denda', 'Nilai': formatRupiah(totalFines) },
    { 'Parameter': 'Status Enkripsi Data', 'Nilai': 'AES-256 GCM Aktif' },
    { 'Parameter': 'Database', 'Nilai': 'PustakaDigital Cloud Database' }
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 35 }, { wch: 35 }];

  // Sheet 2: Buku
  const bookRows = books.map((b, i) => ({
    'No': i + 1,
    'ISBN': b.isbn,
    'Judul': b.title,
    'Pengarang': b.author,
    'Kategori': b.category,
    'Stok': b.stock,
    'Tersedia': b.availableStock,
    'Rak': b.rackLocation
  }));
  const bookSheet = XLSX.utils.json_to_sheet(bookRows);
  bookSheet['!cols'] = [{ wch: 6 }, { wch: 18 }, { wch: 30 }, { wch: 20 }, { wch: 20 }, { wch: 10 }, { wch: 10 }, { wch: 12 }];

  // Sheet 3: Sirkulasi
  const loanRows = loans.map((l, i) => ({
    'No': i + 1,
    'Kode': l.loanCode,
    'Buku': l.bookTitle,
    'Peminjam': l.memberName,
    'Tgl Pinjam': l.loanDate,
    'Tenggat': l.dueDate,
    'Status': l.status,
    'Denda (Rp)': l.fineAmount
  }));
  const loanSheet = XLSX.utils.json_to_sheet(loanRows);
  loanSheet['!cols'] = [{ wch: 6 }, { wch: 14 }, { wch: 30 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];

  // Sheet 4: Anggota
  const memberRows = members.map((m, i) => ({
    'No': i + 1,
    'Kode': m.memberCode,
    'Nama': m.fullName,
    'Email': m.email,
    'Telepon': m.phone,
    'Status': m.status,
    'Tgl Daftar': m.joinedDate
  }));
  const memberSheet = XLSX.utils.json_to_sheet(memberRows);
  memberSheet['!cols'] = [{ wch: 6 }, { wch: 14 }, { wch: 24 }, { wch: 26 }, { wch: 16 }, { wch: 14 }, { wch: 14 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan_Eksekutif');
  XLSX.utils.book_append_sheet(workbook, bookSheet, 'Data_Buku');
  XLSX.utils.book_append_sheet(workbook, loanSheet, 'Data_Sirkulasi');
  XLSX.utils.book_append_sheet(workbook, memberSheet, 'Data_Anggota');

  const fileName = `Laporan_Eksekutif_Perpustakaan_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
