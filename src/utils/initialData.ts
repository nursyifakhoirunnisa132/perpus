import { Book, Member, Loan, User, ThemeConfig, ThemeId } from '../types/index.ts';
import { encryptSensitiveData } from './crypto.ts';

export const INITIAL_DATA_REVISION = 'default-v1';
export const DEFAULT_THEME_ID: ThemeId = 'modern';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'b-001',
    isbn: '978-602-06-3317-6',
    title: 'Clean Architecture: Panduan Praktis Software Craftsmanship',
    author: 'Robert C. Martin',
    publisher: 'Penerbit Informatika',
    year: 2021,
    category: 'Teknologi & Komputer',
    stock: 8,
    availableStock: 5,
    rackLocation: 'RAK-TK-01',
    description: 'Panduan fundamental mengenai prinsip arsitektur perangkat lunak, pemisahan dependensi, dan desain sistem berskala besar.',
    coverColor: 'from-blue-600 to-indigo-700',
    coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-01-15'
  },
  {
    id: 'b-002',
    isbn: '978-623-180-221-5',
    title: 'Algoritma Pemrograman & Rekayasa Perangkat Lunak Modern',
    author: 'Prof. Ir. Budi Raharjo & Tim Akademik',
    publisher: 'Informatika Bandung',
    year: 2023,
    category: 'Teknologi & Komputer',
    stock: 6,
    availableStock: 3,
    rackLocation: 'RAK-TK-02',
    description: 'Panduan komprehensif logika komputasi, struktur data efisien, desain algoritma, dan rekayasa perangkat lunak modern.',
    coverColor: 'from-cyan-600 to-blue-700',
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-02-10'
  },
  {
    id: 'b-003',
    isbn: '978-979-3062-79-2',
    title: 'Bumi Manusia (Tetralogi Buru Vol. 1)',
    author: 'Pramoedya Ananta Toer',
    publisher: 'Lentera Dipantara',
    year: 2020,
    category: 'Fiksi & Sastra',
    stock: 12,
    availableStock: 9,
    rackLocation: 'RAK-SF-01',
    description: 'Mahakarya sastra Indonesia yang mengisahkan pergulatan pemikiran Minke dan Nyai Ontosoroh di era kolonial Hindia Belanda.',
    coverColor: 'from-amber-600 to-orange-700',
    coverUrl: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-01-08'
  },
  {
    id: 'b-004',
    isbn: '978-602-291-764-9',
    title: 'Sapiens: Riwayat Singkat Umat Manusia',
    author: 'Yuval Noah Harari',
    publisher: 'KPG (Kepustakaan Populer Gramedia)',
    year: 2022,
    category: 'Sejarah & Budaya',
    stock: 10,
    availableStock: 7,
    rackLocation: 'RAK-SB-03',
    description: 'Menelusuri evolusi Homo sapiens dari kera tak berarti di Afrika Timur hingga menjadi penguasa planet bumi.',
    coverColor: 'from-emerald-600 to-teal-700',
    coverUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-02-01'
  },
  {
    id: 'b-005',
    isbn: '978-602-05-2331-6',
    title: 'Filosofi Teras: Stoisisme Kuno untuk Mental Tangguh',
    author: 'Henry Manampiring',
    publisher: 'Kompas Gramedia',
    year: 2022,
    category: 'Filosofi & Psikologi',
    stock: 15,
    availableStock: 11,
    rackLocation: 'RAK-FP-02',
    description: 'Penerapan filsafat Yunani-Romawi Stoisisme untuk mengatasi kekhawatiran, overthinking, dan emosi negatif di era modern.',
    coverColor: 'from-purple-600 to-pink-700',
    coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-01-20'
  },
  {
    id: 'b-006',
    isbn: '978-602-03-3450-9',
    title: 'The Psychology of Money: Pelajaran Abadi Kekayaan & Keserakahan',
    author: 'Morgan Housel',
    publisher: 'Baca Publishing',
    year: 2021,
    category: 'Bisnis & Ekonomi',
    stock: 7,
    availableStock: 4,
    rackLocation: 'RAK-BE-01',
    description: 'Kumpulan 19 cerita pendek tentang bagaimana perilaku manusia, emosi, dan bias psikologis mempengaruhi keputusan finansial.',
    coverColor: 'from-green-600 to-emerald-800',
    coverUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-02-18'
  },
  {
    id: 'b-007',
    isbn: '978-602-481-229-4',
    title: 'Kalkulus Lanjut dan Aljabar Linier Terapan',
    author: 'Prof. Dr. Ir. Hendra Gunawan',
    publisher: 'ITB Press',
    year: 2023,
    category: 'Sains & Matematika',
    stock: 5,
    availableStock: 5,
    rackLocation: 'RAK-SM-04',
    description: 'Buku teks standar komputasi matematika, pemodelan data matriks vektor, dan kalkulus diferensial multivariabel.',
    coverColor: 'from-sky-600 to-indigo-800',
    coverUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-03-01'
  },
  {
    id: 'b-008',
    isbn: '978-602-623-289-2',
    title: 'Desain Basis Data Relasional dengan PostgreSQL 16 & SQL Optimization',
    author: 'Ahmad Zakaria, M.Kom',
    publisher: 'Andi Publisher',
    year: 2024,
    category: 'Teknologi & Komputer',
    stock: 8,
    availableStock: 6,
    rackLocation: 'RAK-TK-03',
    description: 'Normalisasi database, indeks B-Tree & GIN, partisi tabel, pencegahan SQL Injection, dan replikasi cloud berkinerja tinggi.',
    coverColor: 'from-cyan-700 to-teal-800',
    coverUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&auto=format&fit=crop&q=80',
    addedAt: '2024-03-12'
  },
  {
    id: 'b-009',
    isbn: '978-602-05-3012-3',
    title: 'Sisi Tergelap Surga',
    author: 'Brian Krishna',
    publisher: 'Gramedia Pustaka Utama',
    year: 2024,
    category: 'Fiksi & Sastra',
    stock: 7,
    availableStock: 6,
    rackLocation: 'RAK-SF-03',
    description: 'Novel mendalam karya Brian Krishna yang mengupas luka batin, dinamika keluarga rumit, serta pencarian arti penebusan dan pengampunan diri.',
    coverColor: 'from-stone-800 to-slate-900',
    coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80',
    addedAt: '2024-03-15'
  },
  {
    id: 'b-010',
    isbn: '978-602-424-694-5',
    title: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    publisher: 'Kepustakaan Populer Gramedia (KPG)',
    year: 2021,
    category: 'Fiksi & Sastra',
    stock: 8,
    availableStock: 7,
    rackLocation: 'RAK-SF-02',
    description: 'Kisah Biru Laut dan para aktivis mahasiswa 1998 yang diculik dan dihilangkan, serta ratapan keluarga yang tak pernah lelah mencari keadilan.',
    coverColor: 'from-blue-700 to-cyan-900',
    coverUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=500&auto=format&fit=crop&q=80',
    addedAt: '2024-03-10'
  }
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm-001',
    memberCode: 'LIB-2024-001',
    fullName: 'Muhammad Rizky Pratama',
    email: 'rizky.pratama@univ-digital.ac.id',
    phone: '0812-3456-7890',
    encryptedIdentity: encryptSensitiveData('3276011405980003'),
    address: 'Jl. Margonda Raya No. 45, Beji, Depok',
    status: 'AKTIF',
    joinedDate: '2024-01-10',
    totalBorrowed: 12
  },
  {
    id: 'm-002',
    memberCode: 'LIB-2024-002',
    fullName: 'Siti Nur Aisyah',
    email: 'siti.aisyah@teknologi.sch.id',
    phone: '0857-9876-5432',
    encryptedIdentity: encryptSensitiveData('3174055209990001'),
    address: 'Jl. Melati Indah Blok C3, Jakarta Selatan',
    status: 'AKTIF',
    joinedDate: '2024-01-18',
    totalBorrowed: 8
  },
  {
    id: 'm-003',
    memberCode: 'LIB-2024-003',
    fullName: 'Fajar Nugraha Saputra',
    email: 'fajar.nugraha@developer.id',
    phone: '0821-1122-3344',
    encryptedIdentity: encryptSensitiveData('3204120803950007'),
    address: 'Komplek Permata Buana No. 12, Bandung',
    status: 'AKTIF',
    joinedDate: '2024-02-05',
    totalBorrowed: 15
  },
  {
    id: 'm-004',
    memberCode: 'LIB-2024-004',
    fullName: 'Dewi Lestari Anggraini',
    email: 'dewi.lestari@literasi.org',
    phone: '0813-9988-7766',
    encryptedIdentity: encryptSensitiveData('3374026307970004'),
    address: 'Jl. Pahlawan Perjuangan No. 88, Semarang',
    status: 'AKTIF',
    joinedDate: '2024-02-14',
    totalBorrowed: 5
  },
  {
    id: 'm-005',
    memberCode: 'LIB-2024-005',
    fullName: 'Bambang Kusumo Putro',
    email: 'bambang.kusumo@alumni.ac.id',
    phone: '0896-5544-3322',
    encryptedIdentity: encryptSensitiveData('3578011210880002'),
    address: 'Jl. Raya Darmo Permai II, Surabaya',
    status: 'NONAKTIF',
    joinedDate: '2023-11-20',
    totalBorrowed: 22
  }
];

export const INITIAL_LOANS: Loan[] = [
  {
    id: 'l-001',
    loanCode: 'TRX-202403-001',
    bookId: 'b-001',
    bookTitle: 'Clean Architecture: Panduan Praktis Software Craftsmanship',
    bookIsbn: '978-602-06-3317-6',
    memberId: 'm-001',
    memberName: 'Muhammad Rizky Pratama',
    memberCode: 'LIB-2024-001',
    loanDate: '2024-03-01',
    dueDate: '2024-03-15',
    returnDate: '2024-03-14',
    fineAmount: 0,
    status: 'DIKEMBALIKAN',
    notes: 'Kondisi buku baik, dikembalikan tepat waktu'
  },
  {
    id: 'l-002',
    loanCode: 'TRX-202403-002',
    bookId: 'b-002',
    bookTitle: 'Algoritma Pemrograman & Rekayasa Perangkat Lunak Modern',
    bookIsbn: '978-623-180-221-5',
    memberId: 'm-003',
    memberName: 'Fajar Nugraha Saputra',
    memberCode: 'LIB-2024-003',
    loanDate: '2024-03-05',
    dueDate: '2024-03-19',
    returnDate: undefined,
    fineAmount: 0,
    status: 'DIPINJAM',
    notes: 'Sedang dipelajari untuk proyek riset backend'
  },
  {
    id: 'l-003',
    loanCode: 'TRX-202402-094',
    bookId: 'b-003',
    bookTitle: 'Bumi Manusia (Tetralogi Buru Vol. 1)',
    bookIsbn: '978-979-3062-79-2',
    memberId: 'm-002',
    memberName: 'Siti Nur Aisyah',
    memberCode: 'LIB-2024-002',
    loanDate: '2024-02-15',
    dueDate: '2024-03-01',
    returnDate: undefined,
    fineAmount: 14000, // Terlambat 14 hari x Rp 1.000
    status: 'TERLAMBAT',
    notes: 'Telah dikirim pengingat email otomatis'
  },
  {
    id: 'l-004',
    loanCode: 'TRX-202403-011',
    bookId: 'b-006',
    bookTitle: 'The Psychology of Money: Pelajaran Abadi Kekayaan & Keserakahan',
    bookIsbn: '978-602-03-3450-9',
    memberId: 'm-004',
    memberName: 'Dewi Lestari Anggraini',
    memberCode: 'LIB-2024-004',
    loanDate: '2024-03-10',
    dueDate: '2024-03-24',
    returnDate: undefined,
    fineAmount: 0,
    status: 'DIPINJAM',
    notes: 'Peminjaman reguler anggota aktif'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin',
    username: 'admin_perpustakaan',
    fullName: 'Ratna Dewi, S.I.Pust',
    email: 'admin.perpustakaan@sekolah-teladan.sch.id',
    role: 'admin',
    roleLabel: 'Admin Perpustakaan',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
    phone: '0812-3456-7890',
    bio: 'Pengelola Sirkulasi & Kepala Administrasi PustakaDigital Sekolah'
  },
  {
    id: 'usr-murid',
    username: 'murid_fauzan',
    fullName: 'Ahmad Fauzan Syahputra',
    email: 'fauzan.siswa@sekolah-teladan.sch.id',
    role: 'murid',
    roleLabel: 'Murid (Siswa)',
    studentClass: 'XI MIPA 1',
    nis: 'NIS-20241088',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
    phone: '0857-1122-3344',
    bio: 'Siswa Kelas XI MIPA 1, Gemar Sains, Robotika & Sastra'
  },
  {
    id: 'usr-kepsek',
    username: 'kepsek_bambang',
    fullName: 'Drs. H. Bambang Sudirman, M.Pd',
    email: 'bambang.sudirman@sekolah-teladan.sch.id',
    role: 'kepala_sekolah',
    roleLabel: 'Kepala Sekolah',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
    phone: '0811-9876-5432',
    bio: 'Kepala Sekolah SMA Teladan Digital Mandiri'
  }
];

export const INITIAL_BOOK_REQUESTS = [
  {
    id: 'req-001',
    title: 'Atomic Habits: Perubahan Kecil yang Memberikan Hasil Luar Biasa',
    author: 'James Clear',
    publisher: 'Gramedia Pustaka Utama',
    category: 'Filosofi & Psikologi' as const,
    reason: 'Sangat dibutuhkan siswa untuk membentuk disiplin belajar dan manajemen waktu sebelum ujian semester.',
    studentName: 'Ahmad Fauzan Syahputra',
    studentClass: 'XI MIPA 1',
    requestedAt: '2024-03-12',
    status: 'MENUNGGU' as const,
    estimatedPrice: 108000
  },
  {
    id: 'req-002',
    title: 'Fisika Kuantum Populer: Menjelajah Misteri Semesta Mikro',
    author: 'Brian Greene',
    publisher: 'Erlangga Sains',
    category: 'Sains & Matematika' as const,
    reason: 'Bahan referensi tambahan olimpiade sains nasional (OSN) bidang Fisika.',
    studentName: 'Siti Nur Aisyah',
    studentClass: 'XII MIPA 3',
    requestedAt: '2024-03-08',
    status: 'DISETUJUI' as const,
    estimatedPrice: 145000,
    approvalNote: 'Disetujui untuk mendukung persiapan tim olimpiade sains sekolah.',
    reviewedBy: 'Drs. H. Bambang Sudirman, M.Pd (Kepala Sekolah)',
    reviewedAt: '2024-03-10'
  },
  {
    id: 'req-003',
    title: 'Dasar-Dasar Desain Grafis & UI/UX untuk Pemula',
    author: 'Don Norman & David Kadavy',
    publisher: 'Andi Publisher',
    category: 'Teknologi & Komputer' as const,
    reason: 'Dibutuhkan anggota ekstrakurikuler majalah dinding digital dan IT club.',
    studentName: 'Fajar Nugraha Saputra',
    studentClass: 'X IPS 2',
    requestedAt: '2024-03-05',
    status: 'MENUNGGU' as const,
    estimatedPrice: 92000
  }
];

export const INITIAL_RESERVATIONS = [
  {
    id: 'res-001',
    bookId: 'b-001',
    bookTitle: 'Clean Architecture: Panduan Praktis Software Craftsmanship',
    studentName: 'Ahmad Fauzan Syahputra',
    studentCode: 'NIS-20241088',
    reservedDate: '2024-03-14',
    status: 'MENUNGGU_PENGAMBILAN' as const,
    pickupDeadline: '2024-03-18'
  }
];

export const INITIAL_ACTIVITY_LOGS = [
  {
    id: 'log-001',
    action: 'Peminjaman Buku Baru',
    detail: 'Buku "Clean Architecture" dipinjam oleh Ahmad Fauzan (TRX-202403-001)',
    user: 'Ratna Dewi (Admin)',
    role: 'admin',
    timestamp: '2024-03-14 09:30',
    type: 'CIRCULATION' as const
  },
  {
    id: 'log-002',
    action: 'Persetujuan Usulan Buku',
    detail: 'Kepala Sekolah menyetujui usulan buku Fisika Kuantum Populer',
    user: 'Drs. H. Bambang Sudirman (Kepala Sekolah)',
    role: 'kepala_sekolah',
    timestamp: '2024-03-10 14:15',
    type: 'APPROVAL' as const
  },
  {
    id: 'log-003',
    action: 'Pengajuan Usulan Buku',
    detail: 'Ahmad Fauzan mengajukan buku "Atomic Habits" untuk koleksi baru',
    user: 'Ahmad Fauzan (Murid)',
    role: 'murid',
    timestamp: '2024-03-12 11:05',
    type: 'CREATE' as const
  }
];

export const THEMES_LIST: ThemeConfig[] = [
  {
    id: 'modern',
    name: 'Modern Minimalist',
    description: 'Monokromatik presisi tinggi dengan aksen Slate & Indigo. Desain bersih, elegan, dan fokus pada keterbacaan data.',
    tagline: 'Gaya Kontemporer & Bersih',
    primaryBg: 'bg-slate-50 text-slate-900',
    cardBg: 'bg-white border-slate-200 shadow-sm',
    primaryColor: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    accentBadge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    fontClass: 'font-sans',
    previewColors: ['#0f172a', '#4f46e5', '#f8fafc', '#e2e8f0']
  },
  {
    id: 'emerald',
    name: 'Emerald Botanical',
    description: 'Nuansa hijau sage & zamrud alami yang menyejukkan mata. Mengadirkan atmosfer ruang baca perpustakaan yang hangat dan ramah.',
    tagline: 'Ketenangan & Kehangatan Literasi',
    primaryBg: 'bg-emerald-50/40 text-emerald-950',
    cardBg: 'bg-white border-emerald-100 shadow-sm',
    primaryColor: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    accentBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    fontClass: 'font-sans',
    previewColors: ['#064e3b', '#059669', '#ecfdf5', '#a7f3d0']
  },
  {
    id: 'academic',
    name: 'Academic Classic',
    description: 'Kombinasi Navy Oxford megah dengan aksen Amber Emas. Memberikan prestise dan otoritas layaknya perpustakaan universitas ternama.',
    tagline: 'Otoritas & Prestise Akademik',
    primaryBg: 'bg-amber-50/30 text-slate-900',
    cardBg: 'bg-white border-amber-200/60 shadow-sm',
    primaryColor: 'bg-slate-900 hover:bg-slate-800 text-amber-300',
    accentBadge: 'bg-amber-50 text-amber-900 border-amber-200',
    fontClass: 'font-sans',
    previewColors: ['#0f172a', '#d97706', '#fffbeb', '#fde68a']
  },
  {
    id: 'nordic',
    name: 'Nordic Frost',
    description: 'Desain Skandinavia dengan kontras tajam, palet es biru langit, dan tata letak lapang yang sangat intuitif bagi pengguna awam.',
    tagline: 'Kesederhanaan & Kontras Tinggi',
    primaryBg: 'bg-sky-50/50 text-slate-900',
    cardBg: 'bg-white border-sky-200 shadow-sm',
    primaryColor: 'bg-sky-600 hover:bg-sky-700 text-white',
    accentBadge: 'bg-sky-50 text-sky-800 border-sky-200',
    fontClass: 'font-sans',
    previewColors: ['#0284c7', '#0369a1', '#f0f9ff', '#bae6fd']
  },
  {
    id: 'midnight',
    name: 'Midnight Dark Mode',
    description: 'Mode gelap OLED mendalam dengan aksen bioluminescent ungu & biru. Mengurangi kelelahan mata di pencahayaan rendah.',
    tagline: 'Refined Dark Mode & Cyber Accent',
    primaryBg: 'bg-slate-950 text-slate-100',
    cardBg: 'bg-slate-900 border-slate-800 shadow-md',
    primaryColor: 'bg-violet-600 hover:bg-violet-500 text-white',
    accentBadge: 'bg-violet-950/80 text-violet-300 border-violet-800',
    fontClass: 'font-sans',
    previewColors: ['#020617', '#7c3aed', '#1e1b4b', '#312e81']
  }
];
