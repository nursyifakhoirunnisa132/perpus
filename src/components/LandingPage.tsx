import React, { useState } from 'react';
import { Book, UserRole } from '../types/index.ts';
import { 
  BookOpen, 
  ShieldCheck, 
  GraduationCap, 
  Briefcase, 
  Sparkles, 
  ArrowRight, 
  Search, 
  CheckCircle2, 
  Award, 
  Users, 
  BarChart3, 
  BookmarkCheck, 
  Clock, 
  FileSpreadsheet, 
  ChevronRight,
  Library,
  Star,
  Quote,
  Layers,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

interface LandingPageProps {
  books: Book[];
  onSelectRoleAndEnter: (role: UserRole) => void;
  onExploreCatalog: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  books,
  onSelectRoleAndEnter,
  onExploreCatalog
}) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const featuredBooks = books.slice(0, 4);

  const faqs = [
    {
      q: 'Bagaimana cara murid meminjam buku melalui sistem ini?',
      a: 'Murid dapat masuk dengan portal Murid, menjelajahi katalog digital, dan melakukan booking buku secara daring atau langsung mendatangi meja sirkulasi perpustakaan dengan menunjukkan kartu anggota digital.'
    },
    {
      q: 'Apakah Kepala Sekolah dapat memantau laporan tanpa mengganggu sirkulasi harian?',
      a: 'Tentu. Kepala Sekolah memiliki Dashboard Eksekutif khusus yang menampilkan grafik tren literasi, statistik peminjaman per kelas, serta otorisasi persetujuan usulan pengadaan buku baru.'
    },
    {
      q: 'Bagaimana fitur Multi-Delete dan Pagination bekerja pada sistem?',
      a: 'Admin dapat memilih beberapa buku, anggota, atau riwayat transaksi sekaligus menggunakan kotak centang (checkbox) untuk dihapus massal dengan proteksi konfirmasi ganda. Pagination memungkinkan pengelolaan ribuan data secara cepat dan rapi.'
    },
    {
      q: 'Dapatkah murid mengusulkan buku yang belum ada di perpustakaan?',
      a: 'Bisa! Murid memiliki menu khusus "Usulkan Buku Baru". Setiap usulan akan langsung masuk ke meja telaah Kepala Sekolah dan Admin untuk disetujui dalam pengadaan buku semester baru.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* ===================== NAVBAR ===================== */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                  Pustaka<span className="text-indigo-600 dark:text-indigo-400">Digital</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hidden sm:inline-block">
                  SMA Teladan
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-none">
                Sistem Perpustakaan Sekolah Terpadu
              </p>
            </div>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <a href="#portal" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Pilihan Peran
            </a>
            <a href="#fitur" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Fitur Unggulan
            </a>
            <a href="#koleksi" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Koleksi Populer
            </a>
            <a href="#statistik" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Statistik Literasi
            </a>
            <a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              FAQ
            </a>
          </nav>

          {/* Quick Enter Action */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                const el = document.getElementById('portal');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-600/25 flex items-center gap-1.5"
            >
              <span>Masuk Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ===================== HERO SECTION ===================== */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24 bg-gradient-to-b from-indigo-50/50 via-slate-50 to-white dark:from-slate-900/60 dark:via-slate-950 dark:to-slate-950">
        {/* Glow ambient background elements */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 sm:w-[600px] h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-72 h-72 bg-emerald-500/10 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Sistem Perpustakaan Modern Terintegrasi 3 Peran</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          {/* Main Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight sm:leading-tight">
            Pintu Gerbang Literasi Digital Generasi{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-500 bg-clip-text text-transparent">
              Unggul & Berkarakter
            </span>
          </h1>

          <p className="mt-5 text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Platform perpustakaan sekolah terpadu dengan sirkulasi cepat, kartu digital, multi-delete terproteksi, pagination responsif, serta portal khusus untuk <strong>Admin</strong>, <strong>Murid</strong>, dan <strong>Kepala Sekolah</strong>.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={() => {
                const el = document.getElementById('portal');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/45 transition-all flex items-center gap-2 group"
            >
              <span>Buka Portal Sekarang</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onExploreCatalog}
              className="px-5 py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-sm border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-2 shadow-sm"
            >
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>Lihat Katalog Buku</span>
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                1,250+
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Koleksi Judul Buku
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                850+
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Siswa & Guru Terdaftar
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                98.7%
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Ketepatan Sirkulasi
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                100%
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Transparan & Terpantau
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== ROLE SELECTOR SECTION ===================== */}
      <section id="portal" className="py-16 sm:py-24 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">
              Akses Sistem Terpadu
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Pilih Portal Sesuai Peran Anda
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Setiap peran dilengkapi dengan ruang kerja, menu operasional, dan izin akses yang disesuaikan secara khusus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            
            {/* ROLE 1: ADMIN */}
            <div className="relative rounded-3xl bg-gradient-to-b from-indigo-50/60 to-white dark:from-slate-800/80 dark:to-slate-900 border-2 border-indigo-200 dark:border-indigo-900/60 p-6 sm:p-7 shadow-lg shadow-indigo-500/5 hover:border-indigo-500 transition-all flex flex-col justify-between group">
              <div className="absolute top-5 right-5">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  Full Control
                </span>
              </div>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30 mb-5 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Admin Perpustakaan
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Pusat kendali operasional, manajemen koleksi buku fisik, sirkulasi peminjaman, serta pengelolaan anggota sekolah.
                </p>

                <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>CRUD Buku Lengkap & Sampul Kustom</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Multi-Delete & Pagination Buku/Sirkulasi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Peminjaman, Denda & Ganti Nama Peminjam</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Manajemen Anggota & Cetak Kartu Fisik</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Ekspor Laporan Excel Multi-Sheet</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectRoleAndEnter('admin')}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/25"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Masuk sebagai Admin</span>
                </button>
              </div>
            </div>

            {/* ROLE 2: MURID */}
            <div className="relative rounded-3xl bg-gradient-to-b from-emerald-50/60 to-white dark:from-slate-800/80 dark:to-slate-900 border-2 border-emerald-200 dark:border-emerald-900/60 p-6 sm:p-7 shadow-lg shadow-emerald-500/5 hover:border-emerald-500 transition-all flex flex-col justify-between group">
              <div className="absolute top-5 right-5">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Siswa / Siswi
                </span>
              </div>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30 mb-5 group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Murid (Siswa)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Ruang baca digital siswa untuk eksplorasi katalog buku, booking/reservasi peminjaman, dan pengajuan buku baru.
                </p>

                <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Cari & Filter Koleksi Buku Perpustakaan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Booking / Reservasi Buku Sebelum Diambil</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Kartu Anggota Digital Siswa (QR / Barcode)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Form Usulkan Buku Baru yang Diinginkan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Pantau Tenggat Peminjaman & Batalkan Booking</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectRoleAndEnter('murid')}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/25"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Masuk sebagai Murid</span>
                </button>
              </div>
            </div>

            {/* ROLE 3: KEPALA SEKOLAH */}
            <div className="relative rounded-3xl bg-gradient-to-b from-amber-50/60 to-white dark:from-slate-800/80 dark:to-slate-900 border-2 border-amber-200 dark:border-amber-900/60 p-6 sm:p-7 shadow-lg shadow-amber-500/5 hover:border-amber-500 transition-all flex flex-col justify-between group">
              <div className="absolute top-5 right-5">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Pimpinan / Eksekutif
                </span>
              </div>

              <div>
                <div className="w-14 h-14 rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-600/30 mb-5 group-hover:scale-105 transition-transform">
                  <Briefcase className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Kepala Sekolah
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Pengawasan eksekutif, analisis tren literasi siswa antar-kelas, dan otorisasi persetujuan anggaran pengadaan buku.
                </p>

                <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Dashboard Eksekutif & Statistik Sekolah</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Validasi & Persetujuan Usulan Buku (Approve/Reject)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Monitoring Tingkat Minat Baca Antar Kelas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Pengawasan Inventaris Fisik & Kondisi Koleksi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Unduh & Cetak Laporan Rapat Dinas Sekolah</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectRoleAndEnter('kepala_sekolah')}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-amber-600 hover:bg-amber-700 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-600/25"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Masuk sebagai Kepala Sekolah</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===================== FITUR UNGGULAN SECTION ===================== */}
      <section id="fitur" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">
              Fitur Mutakhir
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Dirancang untuk Kemudahan & Efisiensi Perpustakaan
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Dilengkapi standar modern pengelolaan data, perlindungan kesalahan, dan navigasi yang responsif.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4 font-bold text-lg">
                🗑️
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Multi-Delete & Hapus Data Aman
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Pilih beberapa buku, anggota, transaksi, atau usulan sekaligus dengan tombol centang massal, dilengkapi jendela konfirmasi detail untuk mencegah penghapusan yang tidak disengaja.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 font-bold text-lg">
                📄
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Pagination Cepat & Fleksibel
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Navigasi ratusan hingga ribuan data buku tanpa lag. Atur jumlah item per halaman (5, 8, 10, atau 20) sesuai preferensi layar Anda.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 font-bold text-lg">
                💡
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Usulan Pengadaan Buku Terbuka
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Murid dapat menyampaikan buku yang mereka impikan, dan Kepala Sekolah dapat langsung menyetujui atau memberikan catatan anggaran dalam sekali klik.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 font-bold text-lg">
                💳
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Kartu Anggota Digital Barcode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Setiap murid memiliki kartu perpustakaan digital resmi dengan barcode dan foto profil yang siap dipindai di loket sirkulasi sekolah.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 font-bold text-lg">
                🎨
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Desainer Sampul Buku Kustom
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Tambahkan foto sampul buku asli, upload gambar custom, atau gunakan preset gradient elegan agar etalase perpustakaan tampak hidup dan memikat.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 font-bold text-lg">
                📊
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Ekspor Laporan Excel Multi-Sheet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Unduh rekapitulasi inventaris buku, peminjaman aktif, keterlambatan denda, serta profil sirkulasi dalam berkas Excel resmi untuk arsip sekolah.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ===================== KOLEKSI BUKU POPULER ===================== */}
      <section id="koleksi" className="py-16 sm:py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">
                Etalase Perpustakaan
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
                Koleksi Pilihan Terfavorit Siswa
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Buku-buku berperingkat tinggi yang sering dipinjam oleh para siswa untuk pengayaan materi dan literasi.
              </p>
            </div>
            <button
              onClick={onExploreCatalog}
              className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 shrink-0"
            >
              <span>Buka Katalog Lengkap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book) => (
              <div 
                key={book.id} 
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all group flex flex-col justify-between"
              >
                <div>
                  {/* Book Cover */}
                  <div className={`w-full aspect-[3/4] rounded-xl bg-gradient-to-br ${book.coverColor} overflow-hidden shadow-md relative mb-3.5 group-hover:shadow-indigo-500/20 transition-all`}>
                    {book.coverUrl ? (
                      <img 
                        src={book.coverUrl} 
                        alt={book.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    ) : (
                      <div className="p-4 flex flex-col justify-between h-full text-white">
                        <span className="text-[10px] font-mono opacity-70">
                          {book.rackLocation}
                        </span>
                        <div className="text-sm font-bold line-clamp-3">
                          {book.title}
                        </div>
                        <span className="text-[11px] opacity-80">
                          {book.author}
                        </span>
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-sm text-white">
                      {book.category.split('&')[0]}
                    </span>
                  </div>

                  {/* Title & Author */}
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {book.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {book.author} • {book.year}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  <span className={`font-semibold ${book.availableStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                    {book.availableStock > 0 ? `Tersedia: ${book.availableStock}` : 'Dipinjam'}
                  </span>
                  <button
                    type="button"
                    onClick={onExploreCatalog}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Detail & Pinjam →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PESAN KEPALA SEKOLAH ===================== */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-indigo-900 to-slate-900 text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-4 border-white/20 shadow-2xl shrink-0">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80"
                alt="Kepala Sekolah"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 text-center md:text-left">
              <Quote className="w-8 h-8 text-indigo-400/60 mb-2 mx-auto md:mx-0" />
              <p className="text-sm sm:text-base text-slate-200 italic leading-relaxed">
                "Perpustakaan bukan sekadar gudang buku, melainkan jantung peradaban dan pusat inovasi sebuah sekolah. Dengan sistem digital ini, kami memastikan setiap siswa memiliki akses literasi yang setara, mudah, dan transparan."
              </p>
              <div className="mt-4">
                <div className="font-bold text-white text-base">
                  Drs. H. Bambang Sudirman, M.Pd
                </div>
                <div className="text-xs text-indigo-300">
                  Kepala Sekolah SMA Teladan Digital Mandiri
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FAQ SECTION ===================== */}
      <section id="faq" className="py-16 sm:py-24 bg-white dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-extrabold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase">
              Tanya Jawab
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div 
                  key={idx} 
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 dark:text-white"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="mt-auto bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
              <Library className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-sm">
                PustakaDigital SMA Teladan
              </div>
              <div className="text-[11px] text-slate-400">
                Pusat Sumber Belajar & Manajemen Koleksi Berkelanjutan
              </div>
            </div>
          </div>

          <div className="text-center md:text-right text-[11px] text-slate-500">
            <div>Jam Buka: Senin - Sabtu (07:00 - 16:00 WIB)</div>
            <div>© {new Date().getFullYear()} Perpustakaan Sekolah. Hak Cipta Dilindungi.</div>
          </div>
        </div>
      </footer>

    </div>
  );
};
