export type BookCategory = 
  | 'Teknologi & Komputer'
  | 'Sains & Matematika'
  | 'Fiksi & Sastra'
  | 'Bisnis & Ekonomi'
  | 'Sejarah & Budaya'
  | 'Filosofi & Psikologi'
  | 'Pendidikan & Referensi';

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  category: BookCategory;
  stock: number;
  availableStock: number;
  rackLocation: string;
  description: string;
  coverUrl?: string;
  coverColor: string;
  addedAt: string;
}

export interface Member {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  phone: string;
  encryptedIdentity: string; // Sensitive NIK/KTP encrypted with AES-256
  address: string;
  status: 'AKTIF' | 'NONAKTIF' | 'SUSPENDED';
  joinedDate: string;
  totalBorrowed: number;
}

export type LoanStatus = 'DIPINJAM' | 'DIKEMBALIKAN' | 'TERLAMBAT';

export interface Loan {
  id: string;
  loanCode: string;
  bookId: string;
  bookTitle: string;
  bookIsbn: string;
  memberId: string;
  memberName: string;
  memberCode: string;
  loanDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number; // in IDR (Rp)
  status: LoanStatus;
  notes?: string;
}

export type UserRole = 'admin' | 'murid' | 'kepala_sekolah' | 'librarian' | 'member';

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  roleLabel?: string;
  token?: string;
  avatarUrl?: string;
  isCustom?: boolean;
  phone?: string;
  bio?: string;
  institution?: string;
  studentClass?: string;
  nis?: string;
}

export type RequestStatus = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';

export interface BookRequest {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  category: BookCategory;
  reason: string;
  studentName: string;
  studentClass: string;
  requestedAt: string;
  status: RequestStatus;
  estimatedPrice?: number;
  approvalNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface BookReservation {
  id: string;
  bookId: string;
  bookTitle: string;
  bookCoverColor?: string;
  studentName: string;
  studentCode: string;
  reservedDate: string;
  status: 'MENUNGGU_PENGAMBILAN' | 'SELESAI' | 'DIBATALKAN' | 'SELESAI_DIAMBIL';
  pickupDeadline: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  user: string;
  role: string;
  timestamp: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVAL' | 'CIRCULATION';
}

export type ThemeId = 'modern' | 'emerald' | 'academic' | 'nordic' | 'midnight';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  tagline: string;
  primaryBg: string;
  cardBg: string;
  primaryColor: string;
  accentBadge: string;
  fontClass: string;
  previewColors: string[];
}
