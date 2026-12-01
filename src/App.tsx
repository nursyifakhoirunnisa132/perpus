import React, { useState, useMemo, useEffect } from 'react';
import { 
  Book, 
  Member, 
  Loan, 
  User, 
  UserRole,
  ThemeId, 
  BookCategory, 
  LoanStatus,
  BookRequest,
  BookReservation,
  ActivityLog
} from './types/index.ts';
import { 
  INITIAL_BOOKS, 
  INITIAL_MEMBERS, 
  INITIAL_LOANS, 
  INITIAL_USERS, 
  INITIAL_BOOK_REQUESTS,
  INITIAL_RESERVATIONS,
  INITIAL_ACTIVITY_LOGS,
  THEMES_LIST,
  INITIAL_DATA_REVISION,
  DEFAULT_THEME_ID
} from './utils/initialData.ts';
import { PustakaBackupPayload } from './utils/exportInitialData.ts';
import { 
  exportBooksToExcel, 
  exportLoansToExcel, 
  exportMembersToExcel, 
  exportExecutiveReportToExcel 
} from './utils/exportExcel.ts';
import { maskIdentity, decryptSensitiveData, generateJWT } from './utils/crypto.ts';

// Modals
import { BookModal } from './components/BookModal.tsx';
import { BookCoverModal } from './components/BookCoverModal.tsx';
import { BookDetailModal } from './components/BookDetailModal.tsx';
import { MemberModal } from './components/MemberModal.tsx';
import { LoanModal } from './components/LoanModal.tsx';
import { ReturnModal } from './components/ReturnModal.tsx';
import { ExportExcelModal } from './components/ExportExcelModal.tsx';
import { ThemeSelectorModal } from './components/ThemeSelectorModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { ChangeBorrowerNameModal } from './components/ChangeBorrowerNameModal.tsx';
import { MemberCardModal } from './components/MemberCardModal.tsx';
import { Pagination } from './components/Pagination.tsx';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal.tsx';
import { BulkDeleteModal } from './components/BulkDeleteModal.tsx';
import { StudentBookRequestModal } from './components/StudentBookRequestModal.tsx';
import { StudentReservationModal } from './components/StudentReservationModal.tsx';
import { StudentBorrowConfirmModal } from './components/StudentBorrowConfirmModal.tsx';
import { ChangeLoanBookModal } from './components/ChangeLoanBookModal.tsx';
import { LandingPage } from './components/LandingPage.tsx';

// Icons
import { 
  BookOpen, 
  Users, 
  Repeat, 
  FileSpreadsheet, 
  ShieldCheck, 
  Palette, 
  Search, 
  Plus, 
  Trash2, 
  Edit3, 
  RotateCcw, 
  LayoutDashboard, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Download, 
  Calendar, 
  MapPin, 
  Filter, 
  Sparkles, 
  LayoutGrid, 
  List, 
  Menu, 
  X, 
  LogOut, 
  GraduationCap, 
  Briefcase, 
  ExternalLink, 
  BookPlus, 
  Bookmark, 
  Check, 
  ThumbsUp, 
  ThumbsDown, 
  HelpCircle, 
  IdCard, 
  Library, 
  Printer, 
  CheckSquare, 
  Square, 
  BarChart3, 
  TrendingUp, 
  Award, 
  Eye, 
  EyeOff, 
  AlertCircle,
  FileText,
  ArrowRightLeft,
  BookCheck
} from 'lucide-react';

export default function App() {
  // Navigation: Landing Page or Main App
  const [isLandingPage, setIsLandingPage] = useState<boolean>(true);

  const [shouldApplyNewPublishedSeed] = useState<boolean>(() => {
    const savedRev = localStorage.getItem('pustaka_data_revision');
    return INITIAL_DATA_REVISION !== 'default-v1' && savedRev !== INITIAL_DATA_REVISION;
  });

  // Persistence state
  const [books, setBooks] = useState<Book[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_BOOKS;
    const saved = localStorage.getItem('pustaka_books');
    if (saved) {
      try {
        const parsed: Book[] = JSON.parse(saved);
        const mapped = parsed.map((b) => {
          const cat = (b.category as string) === 'Sastra & Fiksi' ? 'Fiksi & Sastra' : b.category;
          const defaultCover = INITIAL_BOOKS.find(ib => ib.id === b.id)?.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
          return {
            ...b,
            category: cat,
            coverUrl: b.coverUrl || defaultCover
          };
        });
        // Auto-merge any standard books (such as Sisi Tergelap Surga or Laut Bercerita) if not in saved list
        const missing = INITIAL_BOOKS.filter(ib => 
          !mapped.some(m => m.id === ib.id || m.title.trim().toLowerCase() === ib.title.trim().toLowerCase())
        );
        return missing.length > 0 ? [...mapped, ...missing] : mapped;
      } catch {
        return INITIAL_BOOKS;
      }
    }
    return INITIAL_BOOKS;
  });

  const [members, setMembers] = useState<Member[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_MEMBERS;
    const saved = localStorage.getItem('pustaka_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [loans, setLoans] = useState<Loan[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_LOANS;
    const saved = localStorage.getItem('pustaka_loans');
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  const [bookRequests, setBookRequests] = useState<BookRequest[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_BOOK_REQUESTS;
    const saved = localStorage.getItem('pustaka_book_requests');
    return saved ? JSON.parse(saved) : INITIAL_BOOK_REQUESTS;
  });

  const [reservations, setReservations] = useState<BookReservation[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_RESERVATIONS;
    const saved = localStorage.getItem('pustaka_reservations');
    return saved ? JSON.parse(saved) : INITIAL_RESERVATIONS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    if (shouldApplyNewPublishedSeed) return INITIAL_ACTIVITY_LOGS;
    const saved = localStorage.getItem('pustaka_activity_logs');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
  });

  const [currentThemeId, setCurrentThemeId] = useState<ThemeId>(() => {
    if (shouldApplyNewPublishedSeed) return DEFAULT_THEME_ID;
    const saved = localStorage.getItem('pustaka_theme') as ThemeId;
    return saved || DEFAULT_THEME_ID;
  });

  // Current User with Role
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('pustaka_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_USERS[0]; // Admin by default
  });

  // View state
  const [bookViewMode, setBookViewMode] = useState<'GRID' | 'TABLE'>('GRID');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Active Tab based on Role
  const [activeTab, setActiveTab] = useState<string>('DASHBOARD');

  // Search & Filter
  const [globalSearch, setGlobalSearch] = useState('');
  const [bookCategoryFilter, setBookCategoryFilter] = useState<string>('SEMUA');
  const [loanStatusFilter, setLoanStatusFilter] = useState<string>('SEMUA');
  const [requestStatusFilter, setRequestStatusFilter] = useState<string>('SEMUA');
  const [revealSensitiveNik, setRevealSensitiveNik] = useState(false);

  // Pagination states
  const [bookPage, setBookPage] = useState(1);
  const [bookPerPage, setBookPerPage] = useState(8);

  const [loanPage, setLoanPage] = useState(1);
  const [loanPerPage, setLoanPerPage] = useState(8);

  const [memberPage, setMemberPage] = useState(1);
  const [memberPerPage, setMemberPerPage] = useState(8);

  const [requestPage, setRequestPage] = useState(1);
  const [requestPerPage, setRequestPerPage] = useState(6);

  const [logPage, setLogPage] = useState(1);
  const [logPerPage, setLogPerPage] = useState(8);

  // Multi-delete Selection States
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [selectedLoanIds, setSelectedLoanIds] = useState<string[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [selectedRequestIds, setSelectedRequestIds] = useState<string[]>([]);
  const [selectedLogIds, setSelectedLogIds] = useState<string[]>([]);

  // Bulk Delete Modal state
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [bulkDeleteType, setBulkDeleteType] = useState<'BUKU' | 'LOAN' | 'MEMBER' | 'REQUEST' | 'LOG'>('BUKU');

  // Single Confirm Delete Modal state
  const [deleteConfirmData, setDeleteConfirmData] = useState<{
    id: string;
    title: string;
    subtitle?: string;
    type: 'BUKU' | 'LOAN' | 'MEMBER' | 'REQUEST' | 'LOG' | 'RESERVATION';
    extra?: any;
  } | null>(null);

  // Modals state
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isBookCoverModalOpen, setIsBookCoverModalOpen] = useState(false);
  const [coverEditingBook, setCoverEditingBook] = useState<Book | null>(null);
  const [detailBook, setDetailBook] = useState<Book | null>(null);

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [viewingMemberCard, setViewingMemberCard] = useState<Member | null>(null);

  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [loanInitialBookId, setLoanInitialBookId] = useState<string | undefined>(undefined);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returningLoan, setReturningLoan] = useState<Loan | null>(null);

  const [isChangeLoanBookModalOpen, setIsChangeLoanBookModalOpen] = useState(false);
  const [selectedLoanForBookChange, setSelectedLoanForBookChange] = useState<Loan | null>(null);

  const [isStudentBorrowModalOpen, setIsStudentBorrowModalOpen] = useState(false);
  const [studentBorrowingBook, setStudentBorrowingBook] = useState<Book | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'LOGIN' | 'CUSTOM_NAME'>('LOGIN');

  const [isChangeNameModalOpen, setIsChangeNameModalOpen] = useState(false);
  const [selectedLoanForName, setSelectedLoanForName] = useState<Loan | null>(null);

  const [isStudentRequestModalOpen, setIsStudentRequestModalOpen] = useState(false);
  const [isStudentReservationModalOpen, setIsStudentReservationModalOpen] = useState(false);
  const [bookForReservation, setBookForReservation] = useState<Book | null>(null);

  // Success Notification banner
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const showAlert = (msg: string) => {
    setAlertMessage(msg);
    setTimeout(() => setAlertMessage(null), 3500);
  };

  // Add system audit log
  const addAuditLog = (action: string, detail: string, type: ActivityLog['type']) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      action,
      detail,
      user: currentUser.fullName,
      role: currentUser.role,
      timestamp: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }),
      type
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // Save changes to localStorage
  useEffect(() => {
    if (INITIAL_DATA_REVISION !== 'default-v1') {
      localStorage.setItem('pustaka_data_revision', INITIAL_DATA_REVISION);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('pustaka_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('pustaka_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('pustaka_loans', JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem('pustaka_book_requests', JSON.stringify(bookRequests));
  }, [bookRequests]);

  useEffect(() => {
    localStorage.setItem('pustaka_reservations', JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem('pustaka_activity_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('pustaka_theme', currentThemeId);
  }, [currentThemeId]);

  useEffect(() => {
    localStorage.setItem('pustaka_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // Current Theme Config
  const activeTheme = useMemo(() => {
    return THEMES_LIST.find((t) => t.id === currentThemeId) || THEMES_LIST[0];
  }, [currentThemeId]);

  // Sync role-based initial tabs when switching role
  const handleSwitchRole = (role: UserRole) => {
    const targetUser = INITIAL_USERS.find(u => u.role === role) || {
      ...INITIAL_USERS[0],
      role,
      fullName: role === 'murid' ? 'Ahmad Fauzan (Murid)' : role === 'kepala_sekolah' ? 'Drs. H. Bambang (Kepala Sekolah)' : 'Admin Perpustakaan'
    };
    setCurrentUser(targetUser);

    if (role === 'admin') {
      setActiveTab('DASHBOARD');
    } else if (role === 'murid') {
      setActiveTab('STUDENT_HOME');
    } else if (role === 'kepala_sekolah') {
      setActiveTab('KEPSEK_DASHBOARD');
    }
    showAlert(`Berhasil beralih peran ke: ${role === 'admin' ? '🛡️ Admin' : role === 'murid' ? '🎓 Murid' : '👔 Kepala Sekolah'}`);
  };

  // When clicking on Landing Page role cards
  const handleLandingRoleSelect = (role: UserRole) => {
    handleSwitchRole(role);
    setIsLandingPage(false);
  };

  // ------------------- FILTERED DATA & PAGINATION -------------------
  // 1. Books
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchSearch =
        book.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
        book.author.toLowerCase().includes(globalSearch.toLowerCase()) ||
        book.isbn.includes(globalSearch) ||
        book.rackLocation.toLowerCase().includes(globalSearch.toLowerCase());
      const matchCategory =
        bookCategoryFilter === 'SEMUA' || book.category === bookCategoryFilter;
      return matchSearch && matchCategory;
    });
  }, [books, globalSearch, bookCategoryFilter]);

  const totalBookPages = Math.max(1, Math.ceil(filteredBooks.length / bookPerPage));
  const paginatedBooks = useMemo(() => {
    const start = (bookPage - 1) * bookPerPage;
    return filteredBooks.slice(start, start + bookPerPage);
  }, [filteredBooks, bookPage, bookPerPage]);

  // Reset book page on search
  useEffect(() => {
    setBookPage(1);
  }, [globalSearch, bookCategoryFilter]);

  // 2. Loans
  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const matchSearch =
        loan.loanCode.toLowerCase().includes(globalSearch.toLowerCase()) ||
        loan.bookTitle.toLowerCase().includes(globalSearch.toLowerCase()) ||
        loan.memberName.toLowerCase().includes(globalSearch.toLowerCase()) ||
        loan.memberCode.toLowerCase().includes(globalSearch.toLowerCase());
      const matchStatus =
        loanStatusFilter === 'SEMUA' || loan.status === loanStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [loans, globalSearch, loanStatusFilter]);

  const totalLoanPages = Math.max(1, Math.ceil(filteredLoans.length / loanPerPage));
  const paginatedLoans = useMemo(() => {
    const start = (loanPage - 1) * loanPerPage;
    return filteredLoans.slice(start, start + loanPerPage);
  }, [filteredLoans, loanPage, loanPerPage]);

  // Reset loan page on search
  useEffect(() => {
    setLoanPage(1);
  }, [globalSearch, loanStatusFilter]);

  // 3. Members
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      return (
        member.fullName.toLowerCase().includes(globalSearch.toLowerCase()) ||
        member.memberCode.toLowerCase().includes(globalSearch.toLowerCase()) ||
        member.email.toLowerCase().includes(globalSearch.toLowerCase()) ||
        member.phone.includes(globalSearch)
      );
    });
  }, [members, globalSearch]);

  const totalMemberPages = Math.max(1, Math.ceil(filteredMembers.length / memberPerPage));
  const paginatedMembers = useMemo(() => {
    const start = (memberPage - 1) * memberPerPage;
    return filteredMembers.slice(start, start + memberPerPage);
  }, [filteredMembers, memberPage, memberPerPage]);

  useEffect(() => {
    setMemberPage(1);
  }, [globalSearch]);

  // 4. Book Requests
  const filteredRequests = useMemo(() => {
    return bookRequests.filter((req) => {
      const matchSearch =
        req.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
        req.author.toLowerCase().includes(globalSearch.toLowerCase()) ||
        req.studentName.toLowerCase().includes(globalSearch.toLowerCase());
      const matchStatus =
        requestStatusFilter === 'SEMUA' || req.status === requestStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookRequests, globalSearch, requestStatusFilter]);

  const totalRequestPages = Math.max(1, Math.ceil(filteredRequests.length / requestPerPage));
  const paginatedRequests = useMemo(() => {
    const start = (requestPage - 1) * requestPerPage;
    return filteredRequests.slice(start, start + requestPerPage);
  }, [filteredRequests, requestPage, requestPerPage]);

  // 5. Activity Logs
  const totalLogPages = Math.max(1, Math.ceil(activityLogs.length / logPerPage));
  const paginatedLogs = useMemo(() => {
    const start = (logPage - 1) * logPerPage;
    return activityLogs.slice(start, start + logPerPage);
  }, [activityLogs, logPage, logPerPage]);

  // 6. Student's own loans & reservations
  const studentLoans = useMemo(() => {
    // Matches by student name, current user NIS, or fallback demo accounts
    const currentName = currentUser.fullName.toLowerCase().trim();
    const currentNis = (currentUser.nis || '').toLowerCase().trim();
    return loans.filter(l => {
      const memberName = (l.memberName || '').toLowerCase();
      const memberCode = (l.memberCode || '').toLowerCase();
      return (
        (currentName && memberName.includes(currentName)) || 
        (currentNis && memberCode.includes(currentNis)) ||
        memberName.includes('fauzan') ||
        memberCode.includes('001')
      );
    });
  }, [loans, currentUser]);

  const studentRequests = useMemo(() => {
    const currentName = currentUser.fullName.toLowerCase();
    return bookRequests.filter(r => 
      r.studentName.toLowerCase().includes(currentName) ||
      r.studentName.toLowerCase().includes('fauzan')
    );
  }, [bookRequests, currentUser]);

  // ------------------- CRUD OPERATIONS & CONFIRM DELETIONS -------------------
  // Save Book
  const handleSaveBook = (bookData: Omit<Book, 'id' | 'addedAt'> & { id?: string }) => {
    if (bookData.id) {
      setBooks((prev) =>
        prev.map((b) => (b.id === bookData.id ? { ...b, ...bookData } : b))
      );
      addAuditLog('Perbarui Data Buku', `Buku "${bookData.title}" diperbarui`, 'UPDATE');
      showAlert(`Buku "${bookData.title}" berhasil diperbarui!`);
    } else {
      const newBook: Book = {
        ...bookData,
        id: `b-${Date.now().toString(36)}`,
        addedAt: new Date().toISOString().split('T')[0]
      };
      setBooks((prev) => [newBook, ...prev]);
      setGlobalSearch('');
      setBookCategoryFilter('SEMUA');
      setBookPage(1);
      addAuditLog('Tambah Buku Baru', `Buku "${bookData.title}" ditambahkan ke katalog`, 'CREATE');
      showAlert(`Buku baru "${bookData.title}" berhasil ditambahkan dan langsung terdaftar di katalog & sirkulasi!`);
    }
  };

  // Custom Book Cover update handler
  const handleSaveBookCover = (bookId: string, newCoverUrl: string) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, coverUrl: newCoverUrl } : b))
    );
    if (detailBook && detailBook.id === bookId) {
      setDetailBook((prev) => prev ? { ...prev, coverUrl: newCoverUrl } : null);
    }
    addAuditLog('Ubah Sampul Buku', `Sampul kustom buku ID ${bookId} diperbarui`, 'UPDATE');
    showAlert('Sampul buku kustom berhasil diperbarui!');
  };

  // Single Item Delete Confirmation Handlers
  const requestDeleteBook = (book: Book) => {
    const hasActiveLoan = loans.some((l) => l.bookId === book.id && l.status === 'DIPINJAM');
    if (hasActiveLoan) {
      showAlert(`⚠️ Buku "${book.title}" tidak dapat dihapus karena sedang dipinjam!`);
      return;
    }
    setDeleteConfirmData({
      id: book.id,
      title: book.title,
      subtitle: `Pengarang: ${book.author} • ISBN: ${book.isbn}`,
      type: 'BUKU'
    });
  };

  const requestDeleteLoan = (loan: Loan) => {
    setDeleteConfirmData({
      id: loan.id,
      title: `Transaksi ${loan.loanCode}`,
      subtitle: `Buku: ${loan.bookTitle} • Peminjam: ${loan.memberName}`,
      type: 'LOAN'
    });
  };

  const requestDeleteMember = (member: Member) => {
    const hasActiveLoan = loans.some((l) => l.memberId === member.id && l.status === 'DIPINJAM');
    if (hasActiveLoan) {
      showAlert(`⚠️ Anggota "${member.fullName}" tidak dapat dihapus karena masih memiliki peminjaman aktif!`);
      return;
    }
    setDeleteConfirmData({
      id: member.id,
      title: member.fullName,
      subtitle: `Kode Anggota: ${member.memberCode} • Email: ${member.email}`,
      type: 'MEMBER'
    });
  };

  const requestDeleteRequest = (req: BookRequest) => {
    setDeleteConfirmData({
      id: req.id,
      title: req.title,
      subtitle: `Pengusul: ${req.studentName} (${req.studentClass}) • Status: ${req.status}`,
      type: 'REQUEST'
    });
  };

  const requestDeleteReservation = (res: BookReservation) => {
    setDeleteConfirmData({
      id: res.id,
      title: `Reservasi: ${res.bookTitle}`,
      subtitle: `Atas nama: ${res.studentName} • Batas: ${res.pickupDeadline}`,
      type: 'RESERVATION'
    });
  };

  const requestDeleteLog = (log: ActivityLog) => {
    setDeleteConfirmData({
      id: log.id,
      title: log.action,
      subtitle: `${log.detail} • ${log.timestamp}`,
      type: 'LOG'
    });
  };

  // Execute single deletion
  const executeSingleDelete = () => {
    if (!deleteConfirmData) return;

    if (deleteConfirmData.type === 'BUKU') {
      setBooks(prev => prev.filter(b => b.id !== deleteConfirmData.id));
      setSelectedBookIds(prev => prev.filter(id => id !== deleteConfirmData.id));
      addAuditLog('Hapus Buku', `Buku "${deleteConfirmData.title}" dihapus dari katalog`, 'DELETE');
      showAlert(`Buku "${deleteConfirmData.title}" berhasil dihapus.`);
    } else if (deleteConfirmData.type === 'LOAN') {
      setLoans(prev => prev.filter(l => l.id !== deleteConfirmData.id));
      setSelectedLoanIds(prev => prev.filter(id => id !== deleteConfirmData.id));
      addAuditLog('Hapus Transaksi', `${deleteConfirmData.title} dihapus`, 'DELETE');
      showAlert(`${deleteConfirmData.title} berhasil dihapus.`);
    } else if (deleteConfirmData.type === 'MEMBER') {
      setMembers(prev => prev.filter(m => m.id !== deleteConfirmData.id));
      setSelectedMemberIds(prev => prev.filter(id => id !== deleteConfirmData.id));
      addAuditLog('Hapus Anggota', `Anggota "${deleteConfirmData.title}" dihapus`, 'DELETE');
      showAlert(`Anggota "${deleteConfirmData.title}" berhasil dihapus.`);
    } else if (deleteConfirmData.type === 'REQUEST') {
      setBookRequests(prev => prev.filter(r => r.id !== deleteConfirmData.id));
      setSelectedRequestIds(prev => prev.filter(id => id !== deleteConfirmData.id));
      addAuditLog('Hapus Usulan Buku', `Usulan "${deleteConfirmData.title}" dihapus`, 'DELETE');
      showAlert(`Usulan buku "${deleteConfirmData.title}" berhasil dihapus.`);
    } else if (deleteConfirmData.type === 'RESERVATION') {
      setReservations(prev => prev.filter(r => r.id !== deleteConfirmData.id));
      showAlert(`Booking buku berhasil dibatalkan/dihapus.`);
    } else if (deleteConfirmData.type === 'LOG') {
      setActivityLogs(prev => prev.filter(l => l.id !== deleteConfirmData.id));
      setSelectedLogIds(prev => prev.filter(id => id !== deleteConfirmData.id));
      showAlert(`Log aktivitas berhasil dihapus.`);
    }

    setDeleteConfirmData(null);
  };

  // ------------------- MULTI-DELETE (BULK DELETE) HANDLERS -------------------
  // Trigger bulk delete modal
  const openBulkDeleteModal = (type: 'BUKU' | 'LOAN' | 'MEMBER' | 'REQUEST' | 'LOG') => {
    setBulkDeleteType(type);
    setIsBulkDeleteModalOpen(true);
  };

  const getBulkDeleteItems = () => {
    if (bulkDeleteType === 'BUKU') {
      return books
        .filter(b => selectedBookIds.includes(b.id))
        .map(b => ({ id: b.id, title: b.title, subtitle: `ISBN: ${b.isbn} • Rak: ${b.rackLocation}` }));
    }
    if (bulkDeleteType === 'LOAN') {
      return loans
        .filter(l => selectedLoanIds.includes(l.id))
        .map(l => ({ id: l.id, title: l.loanCode, subtitle: `${l.bookTitle} (${l.memberName})` }));
    }
    if (bulkDeleteType === 'MEMBER') {
      return members
        .filter(m => selectedMemberIds.includes(m.id))
        .map(m => ({ id: m.id, title: m.fullName, subtitle: `Kode: ${m.memberCode} • ${m.email}` }));
    }
    if (bulkDeleteType === 'REQUEST') {
      return bookRequests
        .filter(r => selectedRequestIds.includes(r.id))
        .map(r => ({ id: r.id, title: r.title, subtitle: `Pengusul: ${r.studentName} (${r.status})` }));
    }
    return activityLogs
      .filter(l => selectedLogIds.includes(l.id))
      .map(l => ({ id: l.id, title: l.action, subtitle: l.detail }));
  };

  const executeBulkDelete = () => {
    if (bulkDeleteType === 'BUKU') {
      const count = selectedBookIds.length;
      setBooks(prev => prev.filter(b => !selectedBookIds.includes(b.id)));
      addAuditLog('Hapus Massal Buku', `${count} judul buku dihapus sekaligus`, 'DELETE');
      showAlert(`Berhasil menghapus ${count} buku terpilih.`);
      setSelectedBookIds([]);
    } else if (bulkDeleteType === 'LOAN') {
      const count = selectedLoanIds.length;
      setLoans(prev => prev.filter(l => !selectedLoanIds.includes(l.id)));
      addAuditLog('Hapus Massal Sirkulasi', `${count} data transaksi peminjaman dihapus`, 'DELETE');
      showAlert(`Berhasil menghapus ${count} transaksi peminjaman terpilih.`);
      setSelectedLoanIds([]);
    } else if (bulkDeleteType === 'MEMBER') {
      const count = selectedMemberIds.length;
      setMembers(prev => prev.filter(m => !selectedMemberIds.includes(m.id)));
      addAuditLog('Hapus Massal Anggota', `${count} data anggota dihapus`, 'DELETE');
      showAlert(`Berhasil menghapus ${count} anggota terpilih.`);
      setSelectedMemberIds([]);
    } else if (bulkDeleteType === 'REQUEST') {
      const count = selectedRequestIds.length;
      setBookRequests(prev => prev.filter(r => !selectedRequestIds.includes(r.id)));
      addAuditLog('Hapus Massal Usulan', `${count} usulan pengadaan buku dihapus`, 'DELETE');
      showAlert(`Berhasil menghapus ${count} usulan buku terpilih.`);
      setSelectedRequestIds([]);
    } else if (bulkDeleteType === 'LOG') {
      const count = selectedLogIds.length;
      setActivityLogs(prev => prev.filter(l => !selectedLogIds.includes(l.id)));
      showAlert(`Berhasil menghapus ${count} log aktivitas terpilih.`);
      setSelectedLogIds([]);
    }

    setIsBulkDeleteModalOpen(false);
  };

  // Toggle selection helpers
  const toggleSelectAllBooks = () => {
    if (selectedBookIds.length === paginatedBooks.length && paginatedBooks.length > 0) {
      setSelectedBookIds([]);
    } else {
      setSelectedBookIds(paginatedBooks.map(b => b.id));
    }
  };

  const toggleSelectBook = (id: string) => {
    setSelectedBookIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllLoans = () => {
    if (selectedLoanIds.length === paginatedLoans.length && paginatedLoans.length > 0) {
      setSelectedLoanIds([]);
    } else {
      setSelectedLoanIds(paginatedLoans.map(l => l.id));
    }
  };

  const toggleSelectLoan = (id: string) => {
    setSelectedLoanIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllMembers = () => {
    if (selectedMemberIds.length === paginatedMembers.length && paginatedMembers.length > 0) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(paginatedMembers.map(m => m.id));
    }
  };

  const toggleSelectMember = (id: string) => {
    setSelectedMemberIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllRequests = () => {
    if (selectedRequestIds.length === paginatedRequests.length && paginatedRequests.length > 0) {
      setSelectedRequestIds([]);
    } else {
      setSelectedRequestIds(paginatedRequests.map(r => r.id));
    }
  };

  const toggleSelectRequest = (id: string) => {
    setSelectedRequestIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // ------------------- PRINCIPAL APPROVAL ACTIONS -------------------
  const handleApproveBookRequest = (requestId: string, note?: string) => {
    setBookRequests(prev =>
      prev.map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            status: 'DISETUJUI',
            approvalNote: note || 'Disetujui oleh Kepala Sekolah untuk pengadaan buku baru.',
            reviewedBy: currentUser.fullName,
            reviewedAt: new Date().toISOString().split('T')[0]
          };
        }
        return r;
      })
    );
    addAuditLog('Persetujuan Usulan Buku', `Kepala Sekolah menyetujui usulan buku ID ${requestId}`, 'APPROVAL');
    showAlert('Usulan buku berhasil Disetujui!');
  };

  const handleRejectBookRequest = (requestId: string, note?: string) => {
    setBookRequests(prev =>
      prev.map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            status: 'DITOLAK',
            approvalNote: note || 'Usulan belum dapat disetujui untuk periode anggaran ini.',
            reviewedBy: currentUser.fullName,
            reviewedAt: new Date().toISOString().split('T')[0]
          };
        }
        return r;
      })
    );
    addAuditLog('Penolakan Usulan Buku', `Kepala Sekolah menolak usulan buku ID ${requestId}`, 'APPROVAL');
    showAlert('Usulan buku ditolak.');
  };

  // ------------------- STUDENT BOOK REQUEST & RESERVATION -------------------
  const handleAddStudentRequest = (data: Omit<BookRequest, 'id' | 'requestedAt' | 'status'>) => {
    const newReq: BookRequest = {
      ...data,
      id: `req-${Date.now().toString(36)}`,
      requestedAt: new Date().toISOString().split('T')[0],
      status: 'MENUNGGU'
    };
    setBookRequests(prev => [newReq, ...prev]);
    addAuditLog('Pengajuan Usulan Buku', `Murid ${data.studentName} mengusulkan "${data.title}"`, 'CREATE');
    showAlert(`Usulan buku "${data.title}" berhasil diajukan ke Kepala Sekolah & Perpustakaan!`);
  };

  const handleQuickReturn = (loan: Loan) => {
    const due = new Date(loan.dueDate);
    const ret = new Date();
    const diffTime = ret.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const fineAmount = diffDays > 0 ? diffDays * 1000 : 0;
    const today = new Date().toISOString().split('T')[0];

    setLoans((prev) =>
      prev.map((l) => {
        if (l.id === loan.id) {
          return {
            ...l,
            status: 'DIKEMBALIKAN',
            returnDate: today,
            fineAmount,
            notes: l.notes ? `${l.notes} | Dikembalikan` : 'Dikembalikan tepat waktu'
          };
        }
        return l;
      })
    );

    // Restore book stock reliably
    setBooks((prev) =>
      prev.map((b) => {
        const isMatch = b.id === loan.bookId || 
          b.title.trim().toLowerCase() === loan.bookTitle.trim().toLowerCase() ||
          b.isbn === loan.bookIsbn;
        if (isMatch) {
          return {
            ...b,
            availableStock: Math.max(1, Math.min(b.stock, b.availableStock + 1))
          };
        }
        return b;
      })
    );

    addAuditLog('Pengembalian Buku', `Buku "${loan.bookTitle}" telah dikembalikan (Peminjam: ${loan.memberName})`, 'CIRCULATION');
    showAlert(`Buku "${loan.bookTitle}" berhasil dikembalikan! Stok buku langsung bertambah.`);
  };

  const handleConvertRequestToBook = (req: BookRequest) => {
    const newBook: Book = {
      id: `b-${Date.now().toString(36)}`,
      isbn: `978-623-${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}-1`,
      title: req.title,
      author: req.author,
      publisher: req.publisher || 'Pengadaan Perpustakaan Sekolah',
      year: new Date().getFullYear(),
      category: req.category,
      stock: 5,
      availableStock: 5,
      rackLocation: 'RAK-BARU-01',
      description: req.reason || `Buku usulan siswa ${req.studentName} yang telah disetujui.`,
      coverColor: 'from-emerald-600 to-teal-700',
      coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80',
      addedAt: new Date().toISOString().split('T')[0]
    };
    setBooks((prev) => [newBook, ...prev]);
    setBookRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'DISETUJUI', approvalNote: 'Telah resmi didaftarkan ke katalog buku' } : r))
    );
    // Reset catalog filters so new book is immediately visible!
    setGlobalSearch('');
    setBookCategoryFilter('SEMUA');
    setBookPage(1);
    addAuditLog('Pengadaan Koleksi Buku', `Buku "${req.title}" resmi didaftarkan ke katalog dari usulan murid`, 'CREATE');
    showAlert(`Buku "${req.title}" berhasil didaftarkan ke katalog dan langsung tersedia untuk dipinjam / di-booking!`);
  };

  const handleConvertReservationToLoan = (res: BookReservation) => {
    const book = books.find((b) => b.id === res.bookId) || {
      id: res.bookId,
      title: res.bookTitle,
      isbn: '978-623-100-001-1',
      author: 'Pengarang Terdaftar',
      stock: 5,
      availableStock: 5
    };

    const loanCode = `TRX-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(loans.length + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newLoan: Loan = {
      id: `l-${Date.now().toString(36)}`,
      loanCode,
      bookId: res.bookId,
      bookTitle: res.bookTitle,
      bookIsbn: (book as Book).isbn || '978-623-000-000-0',
      memberId: `mem-${res.studentCode}`,
      memberName: res.studentName,
      memberCode: res.studentCode,
      loanDate: today,
      dueDate,
      status: 'DIPINJAM',
      fineAmount: 0,
      notes: `Realisasi dari Reservasi / Booking Buku (${res.id})`
    };

    setLoans((prev) => [newLoan, ...prev]);
    setReservations((prev) =>
      prev.map((r) => (r.id === res.id ? { ...r, status: 'SELESAI_DIAMBIL' } : r))
    );

    setBooks((prev) =>
      prev.map((b) =>
        b.id === res.bookId
          ? { ...b, availableStock: Math.max(0, b.availableStock - 1) }
          : b
      )
    );

    addAuditLog('Realisasi Booking ke Peminjaman', `Booking ${res.bookTitle} oleh ${res.studentName} diproses menjadi peminjaman aktif`, 'CIRCULATION');
    showAlert(`Booking "${res.bookTitle}" berhasil diproses menjadi sirkulasi peminjaman aktif (${loanCode})!`);
  };

  const handleConfirmReservation = (book: Book, pickupDate: string, notes?: string) => {
    const newReservation: BookReservation = {
      id: `res-${Date.now().toString(36)}`,
      bookId: book.id,
      bookTitle: book.title,
      bookCoverColor: book.coverColor,
      studentName: currentUser.fullName,
      studentCode: currentUser.nis || 'NIS-20241088',
      reservedDate: new Date().toISOString().split('T')[0],
      pickupDeadline: pickupDate,
      status: 'MENUNGGU_PENGAMBILAN'
    };
    setReservations((prev) => [newReservation, ...prev]);
    addAuditLog('Booking Buku', `Murid ${currentUser.fullName} mem-booking buku "${book.title}" hingga ${pickupDate}${notes ? ` (${notes})` : ''}`, 'CIRCULATION');
    showAlert(`Buku "${book.title}" berhasil di-booking hingga ${pickupDate}! Cek daftar di menu Reservasi & Booking.`);
  };

  const handleConfirmStudentBorrow = (book: Book, loanDate: string, dueDate: string, notes?: string) => {
    const loanCode = `TRX-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(loans.length + 1).padStart(3, '0')}`;
    const newLoan: Loan = {
      id: `l-${Date.now().toString(36)}`,
      loanCode,
      bookId: book.id,
      bookTitle: book.title,
      bookIsbn: book.isbn,
      memberId: `mem-${currentUser.nis || 'NIS-20241088'}`,
      memberName: currentUser.fullName,
      memberCode: currentUser.nis || 'NIS-20241088',
      loanDate,
      dueDate,
      status: 'DIPINJAM',
      fineAmount: 0,
      notes: notes || 'Peminjaman mandiri oleh siswa'
    };

    setLoans((prev) => [newLoan, ...prev]);
    setBooks((prev) =>
      prev.map((b) =>
        b.id === book.id
          ? { ...b, availableStock: Math.max(0, b.availableStock - 1) }
          : b
      )
    );
    addAuditLog('Peminjaman Buku Siswa', `Buku "${book.title}" berhasil dipinjam oleh ${currentUser.fullName}`, 'CIRCULATION');
    showAlert(`Buku "${book.title}" berhasil dipinjam! Tercatat di Pinjaman Saya (Tenggat: ${dueDate}).`);
    setActiveTab('STUDENT_LOANS');
  };

  const handleChangeLoanBook = (loanId: string, newBook: Book, reason?: string) => {
    const targetLoan = loans.find(l => l.id === loanId);
    if (!targetLoan) return;

    const oldBookId = targetLoan.bookId;
    const oldBookTitle = targetLoan.bookTitle;

    setLoans((prev) =>
      prev.map((l) => {
        if (l.id === loanId) {
          return {
            ...l,
            bookId: newBook.id,
            bookTitle: newBook.title,
            bookIsbn: newBook.isbn,
            notes: reason 
              ? (l.notes ? `${l.notes} | ${reason}` : reason)
              : (l.notes ? `${l.notes} | Koreksi judul dari "${oldBookTitle}" ke "${newBook.title}"` : `Koreksi judul dari "${oldBookTitle}" ke "${newBook.title}"`)
          };
        }
        return l;
      })
    );

    // Adjust stock: restore old book (+1), reduce new book (-1)
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id === oldBookId || b.title.trim().toLowerCase() === oldBookTitle.trim().toLowerCase()) {
          return { ...b, availableStock: Math.min(b.stock, b.availableStock + 1) };
        }
        if (b.id === newBook.id) {
          return { ...b, availableStock: Math.max(0, b.availableStock - 1) };
        }
        return b;
      })
    );

    addAuditLog('Koreksi Judul Pinjaman', `Judul pinjaman ${targetLoan.loanCode} dikoreksi dari "${oldBookTitle}" ke "${newBook.title}"`, 'UPDATE');
    showAlert(`Judul pinjaman ${targetLoan.loanCode} berhasil dikoreksi menjadi "${newBook.title}"!`);
  };

  // If user is on the Landing Page, render full Landing Page!
  if (isLandingPage) {
    return (
      <LandingPage
        books={books}
        onSelectRoleAndEnter={handleLandingRoleSelect}
        onExploreCatalog={() => {
          handleSwitchRole('murid');
          setIsLandingPage(false);
          setActiveTab('STUDENT_CATALOG');
        }}
      />
    );
  }

  // Active Role Helper
  const currentRole = currentUser.role;

  // Total inventory stats
  const totalStock = books.reduce((acc, b) => acc + b.stock, 0);
  const totalBorrowed = books.reduce((acc, b) => acc + (b.stock - b.availableStock), 0);
  const activeLoansCount = loans.filter((l) => l.status === 'DIPINJAM').length;
  const overdueLoansCount = loans.filter((l) => l.status === 'TERLAMBAT').length;
  const totalFines = loans.reduce((acc, l) => acc + l.fineAmount, 0);

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-indigo-600 selection:text-white ${activeTheme.primaryBg}`}>
      
      {/* ===================== TOP HEADER / NAVBAR ===================== */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          
          {/* Left: Mobile Menu Toggle & App Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setIsLandingPage(true)}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
                <Library className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <div className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Pustaka<span className="text-indigo-600 dark:text-indigo-400">Digital</span></span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    SMA Teladan
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 leading-none">
                  Sistem Perpustakaan Sekolah
                </div>
              </div>
            </div>
          </div>

          {/* Center: Quick Role Switcher Pill Bar */}
          <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => handleSwitchRole('admin')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                currentRole === 'admin'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchRole('murid')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                currentRole === 'murid'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline">Murid</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchRole('kepala_sekolah')}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                currentRole === 'kepala_sekolah'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Kepala Sekolah</span>
            </button>
          </div>

          {/* Right Actions: Back to Landing Page, Theme, User Avatar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLandingPage(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors hidden md:flex items-center gap-1.5"
              title="Kembali ke Landing Page Utama"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
              <span>Landing Page</span>
            </button>

            <button
              type="button"
              onClick={() => setIsThemeModalOpen(true)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              title="Ganti Tema Visual"
            >
              <Palette className="w-4 h-4 text-indigo-500" />
            </button>

            {/* User Profile trigger */}
            <div 
              onClick={() => {
                setAuthModalMode('CUSTOM_NAME');
                setIsAuthModalOpen(true);
              }}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border border-indigo-200 dark:border-indigo-800 shadow-sm">
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}
                  alt={currentUser.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-[140px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-mono">
                  {currentRole === 'admin' ? '🛡️ Admin' : currentRole === 'murid' ? '🎓 Murid' : '👔 Kepsek'}
                </div>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Alert message toast */}
      {alertMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200 max-w-md">
          <div className="px-4 py-3 rounded-2xl bg-slate-900 text-white border border-slate-700 shadow-2xl flex items-center gap-3 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="flex-1 font-medium">{alertMessage}</span>
            <button onClick={() => setAlertMessage(null)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ===================== MAIN LAYOUT CONTAINER ===================== */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        
        {/* ===================== SIDEBAR NAVIGATION ===================== */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 transition-transform duration-200 lg:static lg:block lg:w-64 lg:rounded-2xl lg:border lg:h-[calc(100vh-7rem)] lg:sticky lg:top-20 flex flex-col justify-between shrink-0 shadow-sm
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div>
            {/* Role Header Badge */}
            <div className="p-3 mb-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 ${
                currentRole === 'admin' ? 'bg-indigo-600' : currentRole === 'murid' ? 'bg-emerald-600' : 'bg-amber-600'
              }`}>
                {currentRole === 'admin' && <ShieldCheck className="w-5 h-5" />}
                {currentRole === 'murid' && <GraduationCap className="w-5 h-5" />}
                {currentRole === 'kepala_sekolah' && <Briefcase className="w-5 h-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Peran Aktif
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentRole === 'admin' && 'Admin Perpustakaan'}
                  {currentRole === 'murid' && 'Murid (Siswa)'}
                  {currentRole === 'kepala_sekolah' && 'Kepala Sekolah'}
                </div>
              </div>
            </div>

            {/* Dynamic Menu items based on Role */}
            <nav className="space-y-1">
              
              {/* === ADMIN MENUS === */}
              {currentRole === 'admin' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('DASHBOARD'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'DASHBOARD'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-indigo-500" />
                    <span>Dashboard Sirkulasi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('BOOKS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'BOOKS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-indigo-500" />
                      <span>Katalog Buku</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                      {books.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('LOANS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'LOANS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Repeat className="w-4 h-4 text-indigo-500" />
                      <span>Sirkulasi & Pinjaman</span>
                    </div>
                    {overdueLoansCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-bold animate-pulse">
                        {overdueLoansCount} telat
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('MEMBERS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'MEMBERS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-indigo-500" />
                      <span>Data Anggota</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                      {members.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('ADMIN_RESERVATIONS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'ADMIN_RESERVATIONS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-indigo-500" />
                      <span>Booking & Reservasi</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                      {reservations.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('REQUESTS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'REQUESTS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookPlus className="w-4 h-4 text-indigo-500" />
                      <span>Usulan Buku Murid</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold">
                      {bookRequests.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('LOGS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'LOGS'
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-indigo-500" />
                    <span>Log Aktivitas Sistem</span>
                  </button>
                </>
              )}

              {/* === MURID MENUS === */}
              {currentRole === 'murid' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_HOME'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'STUDENT_HOME'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-emerald-500" />
                    <span>Beranda Murid</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_CATALOG'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'STUDENT_CATALOG'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-emerald-500" />
                      <span>Eksplorasi Buku</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                      {books.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_LOANS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'STUDENT_LOANS'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Repeat className="w-4 h-4 text-emerald-500" />
                      <span>Pinjaman Saya</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                      {studentLoans.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_CARD'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'STUDENT_CARD'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <IdCard className="w-4 h-4 text-emerald-500" />
                    <span>Kartu Anggota Digital</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_REQUESTS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'STUDENT_REQUESTS'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookPlus className="w-4 h-4 text-emerald-500" />
                      <span>Usulkan Buku Baru</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                      {studentRequests.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('STUDENT_RESERVATIONS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'STUDENT_RESERVATIONS'
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-emerald-500" />
                      <span>Reservasi & Booking</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                      {reservations.length}
                    </span>
                  </button>
                </>
              )}

              {/* === KEPALA SEKOLAH MENUS === */}
              {currentRole === 'kepala_sekolah' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('KEPSEK_DASHBOARD'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'KEPSEK_DASHBOARD'
                        ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4 text-amber-500" />
                    <span>Dashboard Eksekutif</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('KEPSEK_APPROVAL'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeTab === 'KEPSEK_APPROVAL'
                        ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookPlus className="w-4 h-4 text-amber-500" />
                      <span>Persetujuan Pengadaan</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold">
                      {bookRequests.filter(r => r.status === 'MENUNGGU').length} baru
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('KEPSEK_REPORTS'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'KEPSEK_REPORTS'
                        ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 text-amber-500" />
                    <span>Laporan & Minat Baca</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setActiveTab('KEPSEK_INVENTORY'); setIsMobileSidebarOpen(false); }}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                      activeTab === 'KEPSEK_INVENTORY'
                        ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-amber-500" />
                    <span>Pengawasan Inventaris</span>
                  </button>
                </>
              )}

            </nav>
          </div>

          {/* Sidebar Footer Quick Action */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ekspor Laporan Excel</span>
            </button>

            <button
              type="button"
              onClick={() => setIsLandingPage(true)}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Halaman Depan</span>
            </button>
          </div>
        </aside>

        {/* ===================== MAIN CONTENT AREA ===================== */}
        <main className="flex-1 min-w-0">

          {/* ===================== VIEW: ADMIN DASHBOARD ===================== */}
          {activeTab === 'DASHBOARD' && currentRole === 'admin' && (
            <div className="space-y-6">
              {/* Welcome card */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
                    Panel Kontrol Admin
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                    Selamat Datang, {currentUser.fullName}
                  </h2>
                  <p className="text-xs text-indigo-100 mt-1 max-w-xl">
                    Kelola sirkulasi peminjaman, katalog buku perpustakaan, data siswa & guru, serta laporan eksekutif sekolah.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => { setEditingBook(null); setIsBookModalOpen(true); }}
                    className="px-3.5 py-2 text-xs font-bold bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Buku</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLoanModalOpen(true)}
                    className="px-3.5 py-2 text-xs font-bold bg-indigo-700/80 hover:bg-indigo-800 text-white rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>Pinjam Buku</span>
                  </button>
                </div>
              </div>

              {/* Metric stats grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Judul</span>
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                    {books.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {totalStock} eksemplar fisik
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Sedang Dipinjam</span>
                    <Repeat className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                    {activeLoansCount}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Sirkulasi aktif murid
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Terlambat Kembali</span>
                    <Clock className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-2">
                    {overdueLoansCount}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Denda: Rp {totalFines.toLocaleString('id-ID')}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Anggota Sekolah</span>
                    <Users className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
                    {members.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Siswa & Tenaga Pendidik
                  </div>
                </div>
              </div>

              {/* Quick Jump Tables in Dashboard */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Loans */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Repeat className="w-4 h-4 text-indigo-500" />
                      Sirkulasi Peminjaman Terbaru
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('LOANS')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Semua ({loans.length}) →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {loans.slice(0, 4).map((loan) => (
                      <div key={loan.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {loan.bookTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Peminjam: {loan.memberName} • Batas: {loan.dueDate}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          loan.status === 'TERLAMBAT'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : loan.status === 'DIPINJAM'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}>
                          {loan.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Book Requests from Students */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BookPlus className="w-4 h-4 text-amber-500" />
                      Usulan Pengadaan Buku Siswa
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('REQUESTS')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Semua ({bookRequests.length}) →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bookRequests.slice(0, 4).map((req) => (
                      <div key={req.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {req.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Oleh: {req.studentName} ({req.studentClass})
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          req.status === 'DISETUJUI'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : req.status === 'DITOLAK'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== VIEW: ADMIN / GENERAL BOOKS ===================== */}
          {(activeTab === 'BOOKS' || (activeTab === 'STUDENT_CATALOG' && currentRole === 'murid')) && (
            <div className="space-y-4">
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-500" />
                    <span>{currentRole === 'murid' ? 'Eksplorasi & Katalog Buku Siswa' : 'Manajemen Katalog Buku Perpustakaan'}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">
                      {filteredBooks.length} buku
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentRole === 'murid'
                      ? 'Cari buku yang ingin dipelajari, baca detail, atau amankan dengan reservasi booking.'
                      : 'Katalog lengkap koleksi fisik sekolah, ubah sampul kustom, hapus data, dan atur stok.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* View Mode Toggle */}
                  <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setBookViewMode('GRID')}
                      className={`p-1.5 rounded-lg ${bookViewMode === 'GRID' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600' : 'text-slate-500'}`}
                      title="Tampilan Grid / Sampul"
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookViewMode('TABLE')}
                      className={`p-1.5 rounded-lg ${bookViewMode === 'TABLE' ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600' : 'text-slate-500'}`}
                      title="Tampilan Tabel Rinci"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>

                  {currentRole === 'admin' && (
                    <button
                      type="button"
                      onClick={() => { setEditingBook(null); setIsBookModalOpen(true); }}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/25 flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Buku Baru</span>
                    </button>
                  )}

                  {currentRole === 'murid' && (
                    <button
                      type="button"
                      onClick={() => setIsStudentRequestModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/25 flex items-center gap-1.5 transition-all"
                    >
                      <BookPlus className="w-3.5 h-3.5" />
                      <span>Usulkan Buku</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Cari judul buku, pengarang, ISBN, atau nomor rak..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {globalSearch && (
                    <button
                      type="button"
                      onClick={() => setGlobalSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={bookCategoryFilter}
                    onChange={(e) => setBookCategoryFilter(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
                  >
                    <option value="SEMUA">Semua Kategori</option>
                    <option value="Teknologi & Komputer">Teknologi & Komputer</option>
                    <option value="Sains & Matematika">Sains & Matematika</option>
                    <option value="Fiksi & Sastra">Fiksi & Sastra</option>
                    <option value="Bisnis & Ekonomi">Bisnis & Ekonomi</option>
                    <option value="Sejarah & Budaya">Sejarah & Budaya</option>
                    <option value="Filosofi & Psikologi">Filosofi & Psikologi</option>
                    <option value="Pendidikan & Referensi">Pendidikan & Referensi</option>
                  </select>
                </div>
              </div>

              {/* Bulk Action Bar (For Admin) */}
              {currentRole === 'admin' && selectedBookIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                    <span><strong>{selectedBookIds.length}</strong> buku dipilih</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBookIds([])}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Batal Pilih
                    </button>
                    <button
                      type="button"
                      onClick={() => openBulkDeleteModal('BUKU')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Massal ({selectedBookIds.length})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Books Content: GRID or TABLE */}
              {paginatedBooks.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Tidak ada buku yang cocok dengan pencarian
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Coba ubah kata kunci pencarian atau reset filter kategori.
                  </p>
                </div>
              ) : bookViewMode === 'GRID' ? (
                /* GRID VIEW */
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {paginatedBooks.map((book) => {
                    const isSelected = selectedBookIds.includes(book.id);
                    return (
                      <div
                        key={book.id}
                        className={`rounded-2xl border bg-white dark:bg-slate-900 p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative ${
                          isSelected
                            ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:ring-indigo-500/30'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {/* Select checkbox for admin */}
                        {currentRole === 'admin' && (
                          <div className="absolute top-5 left-5 z-20">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); toggleSelectBook(book.id); }}
                              className={`p-1 rounded-md backdrop-blur-sm transition-all ${
                                isSelected ? 'bg-indigo-600 text-white' : 'bg-black/40 text-white/80 hover:bg-black/60'
                              }`}
                            >
                              {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                            </button>
                          </div>
                        )}

                        <div>
                          {/* Book Cover */}
                          <div 
                            onClick={() => setDetailBook(book)}
                            className={`w-full aspect-[3/4] rounded-xl bg-gradient-to-br ${book.coverColor} overflow-hidden shadow-sm relative mb-3 cursor-pointer group-hover:scale-[1.02] transition-transform`}
                          >
                            {book.coverUrl ? (
                              <img
                                src={book.coverUrl}
                                alt={book.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="p-3 h-full flex flex-col justify-between text-white">
                                <span className="text-[10px] font-mono opacity-80">{book.rackLocation}</span>
                                <div className="text-xs font-bold line-clamp-3">{book.title}</div>
                                <span className="text-[10px] opacity-70">{book.author}</span>
                              </div>
                            )}

                            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/60 backdrop-blur-sm text-white">
                              {book.rackLocation}
                            </span>
                          </div>

                          <h3 
                            onClick={() => setDetailBook(book)}
                            className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          >
                            {book.title}
                          </h3>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                            {book.author} • {book.year}
                          </div>

                          <div className="mt-2 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 font-medium">Stok:</span>
                            <span className={`font-bold ${book.availableStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                              {book.availableStock} / {book.stock}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1">
                          {currentRole === 'admin' ? (
                            <>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => { setCoverEditingBook(book); setIsBookCoverModalOpen(true); }}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title="Ganti Sampul Buku"
                                >
                                  <Palette className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setEditingBook(book); setIsBookModalOpen(true); }}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                  title="Edit Rincian Buku"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Single Delete Button */}
                              <button
                                type="button"
                                onClick={() => requestDeleteBook(book)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                title="Hapus Buku Ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => setDetailBook(book)}
                                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900"
                              >
                                Detail
                              </button>
                              {book.availableStock > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setStudentBorrowingBook(book);
                                    setIsStudentBorrowModalOpen(true);
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                                  title={`Pinjam langsung buku "${book.title}"`}
                                >
                                  <BookCheck className="w-3 h-3" />
                                  <span>Pinjam</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setBookForReservation(book);
                                  setIsStudentReservationModalOpen(true);
                                }}
                                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg text-white transition-all flex items-center gap-1 active:scale-95 cursor-pointer ${
                                  book.availableStock > 0 
                                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20' 
                                    : 'bg-amber-600 hover:bg-amber-700 shadow-sm shadow-amber-600/20'
                                }`}
                                title={book.availableStock > 0 ? 'Booking antrian buku ini' : 'Stok sedang dipinjam - Booking antrian prioritas'}
                              >
                                <Bookmark className="w-3 h-3" />
                                <span>{book.availableStock > 0 ? 'Booking' : 'Antrian'}</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* TABLE VIEW */
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                        <tr>
                          {currentRole === 'admin' && (
                            <th className="p-3 w-10">
                              <button
                                type="button"
                                onClick={toggleSelectAllBooks}
                                className="text-slate-500 hover:text-slate-800"
                              >
                                {selectedBookIds.length === paginatedBooks.length && paginatedBooks.length > 0 ? (
                                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </th>
                          )}
                          <th className="p-3 font-semibold">Judul Buku & Kategori</th>
                          <th className="p-3 font-semibold">Pengarang & Penerbit</th>
                          <th className="p-3 font-semibold">ISBN</th>
                          <th className="p-3 font-semibold">Lokasi Rak</th>
                          <th className="p-3 font-semibold">Stok</th>
                          <th className="p-3 font-semibold text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {paginatedBooks.map((book) => {
                          const isSelected = selectedBookIds.includes(book.id);
                          return (
                            <tr 
                              key={book.id} 
                              className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                                isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                              }`}
                            >
                              {currentRole === 'admin' && (
                                <td className="p-3">
                                  <button
                                    type="button"
                                    onClick={() => toggleSelectBook(book.id)}
                                    className="text-slate-500 hover:text-slate-800"
                                  >
                                    {isSelected ? (
                                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                                    ) : (
                                      <Square className="w-4 h-4" />
                                    )}
                                  </button>
                                </td>
                              )}
                              <td className="p-3">
                                <div className="flex items-center gap-2.5">
                                  <div className={`w-8 h-11 rounded bg-gradient-to-br ${book.coverColor} shrink-0 overflow-hidden shadow-xs`}>
                                    {book.coverUrl && (
                                      <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                                    )}
                                  </div>
                                  <div>
                                    <div 
                                      onClick={() => setDetailBook(book)}
                                      className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 cursor-pointer line-clamp-1"
                                    >
                                      {book.title}
                                    </div>
                                    <span className="text-[10px] text-slate-500 font-medium">
                                      {book.category}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="font-medium text-slate-800 dark:text-slate-200">{book.author}</div>
                                <div className="text-[11px] text-slate-400">{book.publisher} ({book.year})</div>
                              </td>
                              <td className="p-3 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                                {book.isbn}
                              </td>
                              <td className="p-3">
                                <span className="px-2 py-0.5 rounded font-mono font-medium text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                  {book.rackLocation}
                                </span>
                              </td>
                              <td className="p-3">
                                <span className={`font-bold ${book.availableStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                                  {book.availableStock} / {book.stock}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                {currentRole === 'admin' ? (
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => { setCoverEditingBook(book); setIsBookCoverModalOpen(true); }}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                      title="Ganti Sampul Kustom"
                                    >
                                      <Palette className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => { setEditingBook(book); setIsBookModalOpen(true); }}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                      title="Edit Data Buku"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    {/* Single Delete */}
                                    <button
                                      type="button"
                                      onClick={() => requestDeleteBook(book)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                      title="Hapus Buku"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBookForReservation(book);
                                      setIsStudentReservationModalOpen(true);
                                    }}
                                    className={`px-3 py-1 text-xs font-bold rounded-lg text-white transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                                      book.availableStock > 0 
                                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20' 
                                        : 'bg-amber-600 hover:bg-amber-700 shadow-sm shadow-amber-600/20'
                                    }`}
                                    title={book.availableStock > 0 ? 'Booking buku ini' : 'Stok sedang dipinjam - Booking antrian prioritas'}
                                  >
                                    <Bookmark className="w-3.5 h-3.5" />
                                    <span>{book.availableStock > 0 ? 'Booking' : 'Antrian Booking'}</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Books Pagination */}
              <Pagination
                currentPage={bookPage}
                totalPages={totalBookPages}
                totalItems={filteredBooks.length}
                itemsPerPage={bookPerPage}
                onPageChange={(page) => setBookPage(page)}
                onItemsPerPageChange={(size) => { setBookPerPage(size); setBookPage(1); }}
                pageSizeOptions={[4, 8, 12, 24]}
                itemLabel="buku"
              />
            </div>
          )}

          {/* ===================== VIEW: ADMIN SIRKULASI (LOANS) ===================== */}
          {activeTab === 'LOANS' && currentRole === 'admin' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Repeat className="w-5 h-5 text-indigo-500" />
                    <span>Sirkulasi & Peminjaman Buku</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">
                      {filteredLoans.length} transaksi
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Catat peminjaman baru, proses pengembalian buku & denda, ganti nama peminjam custom, serta hapus riwayat.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsLoanModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/25 flex items-center gap-1.5 transition-all self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Pinjam Buku Baru</span>
                </button>
              </div>

              {/* Search & Status Filter */}
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Cari kode transaksi (TRX-...), judul buku, nama peminjam..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={loanStatusFilter}
                    onChange={(e) => setLoanStatusFilter(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
                  >
                    <option value="SEMUA">Semua Status</option>
                    <option value="DIPINJAM">Dipinjam (Berjalan)</option>
                    <option value="TERLAMBAT">Terlambat (Denda)</option>
                    <option value="DIKEMBALIKAN">Selesai Dikembalikan</option>
                  </select>
                </div>
              </div>

              {/* Bulk Actions for Loans */}
              {selectedLoanIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                    <span><strong>{selectedLoanIds.length}</strong> transaksi dipilih</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedLoanIds([])}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Batal Pilih
                    </button>
                    <button
                      type="button"
                      onClick={() => openBulkDeleteModal('LOAN')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Massal ({selectedLoanIds.length})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Loans Table */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="p-3 w-10">
                          <button
                            type="button"
                            onClick={toggleSelectAllLoans}
                            className="text-slate-500 hover:text-slate-800"
                          >
                            {selectedLoanIds.length === paginatedLoans.length && paginatedLoans.length > 0 ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 font-semibold">Kode Transaksi</th>
                        <th className="p-3 font-semibold">Judul Buku</th>
                        <th className="p-3 font-semibold">Nama Peminjam (Custom)</th>
                        <th className="p-3 font-semibold">Tanggal Pinjam & Tenggat</th>
                        <th className="p-3 font-semibold">Status</th>
                        <th className="p-3 font-semibold">Denda</th>
                        <th className="p-3 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {paginatedLoans.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="p-8 text-center text-slate-400">
                            Tidak ada transaksi sirkulasi yang ditemukan
                          </td>
                        </tr>
                      ) : (
                        paginatedLoans.map((loan) => {
                          const isSelected = selectedLoanIds.includes(loan.id);
                          return (
                            <tr 
                              key={loan.id}
                              className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                                isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                              }`}
                            >
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => toggleSelectLoan(loan.id)}
                                  className="text-slate-500 hover:text-slate-800"
                                >
                                  {isSelected ? (
                                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                                  ) : (
                                    <Square className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                                {loan.loanCode}
                              </td>
                              <td className="p-3 font-medium text-slate-900 dark:text-white max-w-xs truncate">
                                {loan.bookTitle}
                              </td>
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLoanForName(loan);
                                    setIsChangeNameModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 group text-left"
                                  title="Klik untuk Ganti Nama Peminjam Custom"
                                >
                                  <span>{loan.memberName}</span>
                                  <Edit3 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  {loan.memberCode}
                                </div>
                              </td>
                              <td className="p-3">
                                <div>Pinjam: <strong className="text-slate-700 dark:text-slate-300">{loan.loanDate}</strong></div>
                                <div className="text-[11px] text-slate-400">Tenggat: {loan.dueDate}</div>
                              </td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  loan.status === 'TERLAMBAT'
                                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                    : loan.status === 'DIPINJAM'
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}>
                                  {loan.status}
                                </span>
                              </td>
                              <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">
                                {loan.fineAmount > 0 ? (
                                  <span className="text-rose-600 font-bold">
                                    Rp {loan.fineAmount.toLocaleString('id-ID')}
                                  </span>
                                ) : (
                                  'Rp 0'
                                )}
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {loan.status !== 'DIKEMBALIKAN' ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickReturn(loan)}
                                        className="px-2.5 py-1 text-[11px] font-bold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                                        title="Kembalikan buku ini secara instan (1-Klik)"
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                        Kembalikan
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setReturningLoan(loan);
                                          setIsReturnModalOpen(true);
                                        }}
                                        className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                                        title="Rincian Pengembalian & Cek Denda Keterlambatan"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pr-1">
                                      <Check className="w-3.5 h-3.5" /> Selesai
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedLoanForName(loan);
                                      setIsChangeNameModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Ganti Nama Peminjam"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  {/* Single Delete */}
                                  <button
                                    type="button"
                                    onClick={() => requestDeleteLoan(loan)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                    title="Hapus Transaksi"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={loanPage}
                totalPages={totalLoanPages}
                totalItems={filteredLoans.length}
                itemsPerPage={loanPerPage}
                onPageChange={(page) => setLoanPage(page)}
                onItemsPerPageChange={(size) => { setLoanPerPage(size); setLoanPage(1); }}
                pageSizeOptions={[4, 8, 12, 20]}
                itemLabel="transaksi"
              />
            </div>
          )}

          {/* ===================== VIEW: ADMIN ANGGOTA (MEMBERS) ===================== */}
          {activeTab === 'MEMBERS' && currentRole === 'admin' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-500" />
                    <span>Manajemen Anggota Perpustakaan</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">
                      {filteredMembers.length} anggota
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Daftar siswa, guru, dan staf sekolah. Cetak kartu digital, edit profil, hapus massal, dan proteksi NIK.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealSensitiveNik(!revealSensitiveNik)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                  >
                    {revealSensitiveNik ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{revealSensitiveNik ? 'Sembunyikan NIK' : 'Dekripsi NIK'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setEditingMember(null); setIsMemberModalOpen(true); }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/25 flex items-center gap-1.5 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Anggota</span>
                  </button>
                </div>
              </div>

              {/* Search Toolbar */}
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Cari nama anggota, kode LIB-..., email, atau nomor telepon..."
                    className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Bulk Actions for Members */}
              {selectedMemberIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                    <span><strong>{selectedMemberIds.length}</strong> anggota dipilih</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMemberIds([])}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Batal Pilih
                    </button>
                    <button
                      type="button"
                      onClick={() => openBulkDeleteModal('MEMBER')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Massal ({selectedMemberIds.length})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Members Table */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="p-3 w-10">
                          <button
                            type="button"
                            onClick={toggleSelectAllMembers}
                            className="text-slate-500 hover:text-slate-800"
                          >
                            {selectedMemberIds.length === paginatedMembers.length && paginatedMembers.length > 0 ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </th>
                        <th className="p-3 font-semibold">Nama & Kode Anggota</th>
                        <th className="p-3 font-semibold">Kontak</th>
                        <th className="p-3 font-semibold">Identitas NIK (Enkripsi)</th>
                        <th className="p-3 font-semibold">Status</th>
                        <th className="p-3 font-semibold">Total Pinjam</th>
                        <th className="p-3 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {paginatedMembers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400">
                            Tidak ada anggota yang ditemukan
                          </td>
                        </tr>
                      ) : (
                        paginatedMembers.map((member) => {
                          const isSelected = selectedMemberIds.includes(member.id);
                          const displayedNIK = revealSensitiveNik
                            ? decryptSensitiveData(member.encryptedIdentity)
                            : maskIdentity(member.encryptedIdentity);

                          return (
                            <tr 
                              key={member.id}
                              className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${
                                isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                              }`}
                            >
                              <td className="p-3">
                                <button
                                  type="button"
                                  onClick={() => toggleSelectMember(member.id)}
                                  className="text-slate-500 hover:text-slate-800"
                                >
                                  {isSelected ? (
                                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                                  ) : (
                                    <Square className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                              <td className="p-3">
                                <div className="font-bold text-slate-900 dark:text-white">
                                  {member.fullName}
                                </div>
                                <div className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                                  {member.memberCode}
                                </div>
                              </td>
                              <td className="p-3">
                                <div className="text-slate-800 dark:text-slate-200">{member.email}</div>
                                <div className="text-[11px] text-slate-400">{member.phone}</div>
                              </td>
                              <td className="p-3 font-mono text-[11px]">
                                {displayedNIK}
                              </td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  member.status === 'AKTIF'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {member.status}
                                </span>
                              </td>
                              <td className="p-3 font-bold text-slate-800 dark:text-slate-200">
                                {member.totalBorrowed} buku
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setViewingMemberCard(member)}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Cetak / Preview Kartu Anggota"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setEditingMember(member); setIsMemberModalOpen(true); }}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Edit Anggota"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  {/* Single Delete */}
                                  <button
                                    type="button"
                                    onClick={() => requestDeleteMember(member)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                    title="Hapus Anggota"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={memberPage}
                totalPages={totalMemberPages}
                totalItems={filteredMembers.length}
                itemsPerPage={memberPerPage}
                onPageChange={(page) => setMemberPage(page)}
                onItemsPerPageChange={(size) => { setMemberPerPage(size); setMemberPage(1); }}
                pageSizeOptions={[4, 8, 12, 20]}
                itemLabel="anggota"
              />
            </div>
          )}

          {/* ===================== VIEW: ADMIN USULAN BUKU MURID ===================== */}
          {activeTab === 'REQUESTS' && currentRole === 'admin' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookPlus className="w-5 h-5 text-indigo-500" />
                    <span>Daftar Usulan Buku dari Siswa</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 font-bold">
                      {filteredRequests.length} usulan
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tinjau rekomendasi judul buku yang diinginkan siswa sebelum diajukan ke Kepala Sekolah untuk pengadaan resmi.
                  </p>
                </div>
              </div>

              {/* Bulk Actions for Requests */}
              {selectedRequestIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    <CheckSquare className="w-4 h-4 text-indigo-600" />
                    <span><strong>{selectedRequestIds.length}</strong> usulan dipilih</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRequestIds([])}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Batal Pilih
                    </button>
                    <button
                      type="button"
                      onClick={() => openBulkDeleteModal('REQUEST')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Massal ({selectedRequestIds.length})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Requests List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedRequests.map((req) => {
                  const isSelected = selectedRequestIds.includes(req.id);
                  return (
                    <div 
                      key={req.id} 
                      className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between transition-all ${
                        isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleSelectRequest(req.id)}
                              className="text-slate-500 hover:text-slate-800"
                            >
                              {isSelected ? <CheckSquare className="w-4 h-4 text-indigo-600" /> : <Square className="w-4 h-4" />}
                            </button>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                              {req.category}
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            req.status === 'DISETUJUI'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : req.status === 'DITOLAK'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {req.status}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                          {req.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Pengarang: {req.author} {req.publisher && `• Penerbit: ${req.publisher}`}
                        </p>

                        <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                          "{req.reason}"
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs gap-2">
                        <div className="text-[11px] text-slate-500">
                          Pengusul: <strong className="text-slate-800 dark:text-slate-200">{req.studentName}</strong> ({req.studentClass})
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleConvertRequestToBook(req)}
                            className="px-2.5 py-1 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-lg shadow-xs flex items-center gap-1 transition-all cursor-pointer"
                            title="Daftarkan buku ini ke katalog koleksi perpustakaan"
                          >
                            <BookPlus className="w-3 h-3" />
                            <span>Daftarkan ke Katalog</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => requestDeleteRequest(req)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                            title="Hapus Usulan Buku"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={requestPage}
                totalPages={totalRequestPages}
                totalItems={filteredRequests.length}
                itemsPerPage={requestPerPage}
                onPageChange={(page) => setRequestPage(page)}
                onItemsPerPageChange={(size) => { setRequestPerPage(size); setRequestPage(1); }}
                pageSizeOptions={[4, 6, 10, 20]}
                itemLabel="usulan"
              />
            </div>
          )}

          {/* ===================== VIEW: ADMIN RESERVASI & BOOKING SISWA ===================== */}
          {activeTab === 'ADMIN_RESERVATIONS' && currentRole === 'admin' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Bookmark className="w-5 h-5 text-indigo-500" />
                    <span>Manajemen Booking & Reservasi Siswa</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                      {reservations.length} data
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Daftar buku yang telah di-booking siswa. Konfirmasi menjadi transaksi peminjaman saat siswa mengambil buku di sirkulasi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBookForReservation(null);
                    setIsStudentReservationModalOpen(true);
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-md shadow-indigo-600/25 flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>+ Buat Booking Baru</span>
                </button>
              </div>

              {/* Reservations List */}
              {reservations.length === 0 ? (
                <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-3">
                  <Bookmark className="w-10 h-10 text-indigo-500/40 mx-auto" />
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    Belum Ada Data Booking / Reservasi
                  </div>
                  <p className="text-slate-400 max-w-md mx-auto">
                    Saat murid melakukan reservasi buku dari katalog atau admin membuat booking baru, datanya akan tercatat di sini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBookForReservation(null);
                      setIsStudentReservationModalOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Buat Booking Sekarang</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                        <tr>
                          <th className="p-3 font-semibold">Judul Buku</th>
                          <th className="p-3 font-semibold">Nama Murid</th>
                          <th className="p-3 font-semibold">NIS</th>
                          <th className="p-3 font-semibold">Tgl Reservasi</th>
                          <th className="p-3 font-semibold">Batas Ambil</th>
                          <th className="p-3 font-semibold">Status</th>
                          <th className="p-3 font-semibold text-right">Aksi Sirkulasi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {reservations.map((res) => (
                          <tr key={res.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            <td className="p-3">
                              <div className="font-bold text-slate-900 dark:text-white max-w-[200px] truncate">
                                {res.bookTitle}
                              </div>
                              <div className="font-mono text-[10px] text-slate-400">ID: {res.id}</div>
                            </td>
                            <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                              {res.studentName}
                            </td>
                            <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                              {res.studentCode}
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-400">
                              {res.reservedDate}
                            </td>
                            <td className="p-3 font-bold text-amber-600 dark:text-amber-400">
                              {res.pickupDeadline}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                res.status === 'SELESAI_DIAMBIL'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                              }`}>
                                {res.status === 'SELESAI_DIAMBIL' ? 'Sudah Diambil' : 'Menunggu Pengambilan'}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {res.status !== 'SELESAI_DIAMBIL' && (
                                  <button
                                    type="button"
                                    onClick={() => handleConvertReservationToLoan(res)}
                                    className="px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-lg shadow-xs flex items-center gap-1 transition-all cursor-pointer"
                                    title="Siswa telah datang, proses booking ini menjadi peminjaman buku aktif"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Proses Jadi Pinjam</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => requestDeleteReservation(res)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                                  title="Batalkan / Hapus Booking"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: ADMIN LOG AKTIVITAS ===================== */}
          {activeTab === 'LOGS' && currentRole === 'admin' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-500" />
                    <span>Log Aktivitas & Audit Trail Sistem</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Rekaman riwayat sirkulasi, penambahan koleksi, persetujuan kepala sekolah, dan tindakan hapus.
                  </p>
                </div>

                {activityLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Bersihkan seluruh log riwayat aktivitas?')) {
                        setActivityLogs([]);
                        showAlert('Semua log aktivitas berhasil dibersihkan.');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Bersihkan Semua Log</span>
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
                {paginatedLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Belum ada catatan aktivitas sistem
                  </div>
                ) : (
                  paginatedLogs.map((log) => (
                    <div key={log.id} className="p-3.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${
                          log.type === 'DELETE' ? 'bg-rose-500' : log.type === 'CREATE' ? 'bg-emerald-500' : log.type === 'APPROVAL' ? 'bg-amber-500' : 'bg-indigo-500'
                        }`} />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {log.action}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                            {log.detail}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right text-[11px] text-slate-400">
                          <div>{log.user}</div>
                          <div>{log.timestamp}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => requestDeleteLog(log)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Hapus baris log ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Pagination
                currentPage={logPage}
                totalPages={totalLogPages}
                totalItems={activityLogs.length}
                itemsPerPage={logPerPage}
                onPageChange={(page) => setLogPage(page)}
                onItemsPerPageChange={(size) => { setLogPerPage(size); setLogPage(1); }}
                pageSizeOptions={[5, 8, 15, 30]}
                itemLabel="log aktivitas"
              />
            </div>
          )}

          {/* ===================== VIEW: MURID BERANDA (STUDENT HOME) ===================== */}
          {activeTab === 'STUDENT_HOME' && currentRole === 'murid' && (
            <div className="space-y-6">
              {/* Student Welcome Banner */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
                    Portal Literasi Siswa
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                    Halo, {currentUser.fullName}! 📚
                  </h2>
                  <p className="text-xs text-emerald-100 mt-1 max-w-xl">
                    Kelas: <strong>{currentUser.studentClass || 'XI MIPA 1'}</strong> • NIS: <strong>{currentUser.nis || 'NIS-20241088'}</strong>. Pantau buku yang sedang kamu pinjam dan temukan bacaan seru berikutnya!
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('STUDENT_CATALOG')}
                    className="px-4 py-2 text-xs font-bold bg-white text-emerald-700 hover:bg-emerald-50 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Cari Buku</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsStudentRequestModalOpen(true)}
                    className="px-3.5 py-2 text-xs font-bold bg-emerald-700/80 hover:bg-emerald-800 text-white rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <BookPlus className="w-3.5 h-3.5" />
                    <span>Usulkan Buku</span>
                  </button>
                </div>
              </div>

              {/* Student quick metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                    <Repeat className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Sedang Dipinjam</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {studentLoans.filter(l => l.status === 'DIPINJAM').length} Buku
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Booking Aktif</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {reservations.length} Buku
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    <BookPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Usulan Buku Saya</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {studentRequests.length} Judul
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Borrowed Books */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-500" />
                    Buku yang Sedang Kamu Pinjam
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('STUDENT_LOANS')}
                    className="text-xs font-semibold text-emerald-600 hover:underline"
                  >
                    Lihat Semua Pinjaman →
                  </button>
                </div>

                {studentLoans.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    Kamu belum memiliki buku yang sedang dipinjam saat ini. Ayo kunjungi katalog dan pinjam buku favoritmu!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {studentLoans.slice(0, 3).map((loan) => (
                      <div key={loan.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">
                            {loan.bookTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Kode: <span className="font-mono">{loan.loanCode}</span> • Tanggal Pinjam: {loan.loanDate}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="text-right">
                            <div className="text-[11px] text-slate-500">Batas Pengembalian:</div>
                            <div className="font-bold text-slate-900 dark:text-white">{loan.dueDate}</div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            loan.status === 'TERLAMBAT'
                              ? 'bg-rose-100 text-rose-700'
                              : loan.status === 'DIPINJAM'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {loan.status}
                          </span>
                          {loan.status !== 'DIKEMBALIKAN' && (
                            <button
                              type="button"
                              onClick={() => handleQuickReturn(loan)}
                              className="px-2 py-1 text-[11px] font-bold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                              title="Kembalikan buku ini sekarang"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Kembalikan
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== VIEW: MURID PINJAMAN SAYA ===================== */}
          {activeTab === 'STUDENT_LOANS' && currentRole === 'murid' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Repeat className="w-5 h-5 text-emerald-500" />
                  <span>Daftar Buku Pinjaman Saya</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                    {studentLoans.length} buku
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pantau tanggal jatuh tempo agar tidak terkena denda keterlambatan sirkulasi.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="p-3 font-semibold">Kode Transaksi</th>
                        <th className="p-3 font-semibold">Judul Buku</th>
                        <th className="p-3 font-semibold">Tgl Pinjam</th>
                        <th className="p-3 font-semibold">Batas Kembali</th>
                        <th className="p-3 font-semibold">Status</th>
                        <th className="p-3 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {studentLoans.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400">
                            Tidak ada riwayat pinjaman buku.
                          </td>
                        </tr>
                      ) : (
                        studentLoans.map((loan) => (
                          <tr key={loan.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                              {loan.loanCode}
                            </td>
                            <td className="p-3 font-medium text-slate-900 dark:text-white">
                              {loan.bookTitle}
                            </td>
                            <td className="p-3 text-slate-600 dark:text-slate-400">{loan.loanDate}</td>
                            <td className="p-3 font-bold text-slate-800 dark:text-slate-200">{loan.dueDate}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                loan.status === 'TERLAMBAT'
                                  ? 'bg-rose-100 text-rose-700'
                                  : loan.status === 'DIPINJAM'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}>
                                {loan.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {loan.status !== 'DIKEMBALIKAN' ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickReturn(loan)}
                                      className="px-2.5 py-1 text-[11px] font-bold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                                      title="Kembalikan buku ini sekarang ke perpustakaan"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                      Kembalikan Buku
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => showAlert(`Pengajuan perpanjangan untuk buku "${loan.bookTitle}" telah dikirim ke pustakawan.`)}
                                      className="px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                                      title="Ajukan perpanjangan waktu pinjam"
                                    >
                                      Perpanjang
                                    </button>
                                  </>
                                ) : (
                                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Sudah Dikembalikan
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== VIEW: MURID KARTU ANGGOTA DIGITAL ===================== */}
          {activeTab === 'STUDENT_CARD' && currentRole === 'murid' && (
            <div className="space-y-4 max-w-xl mx-auto">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <IdCard className="w-5 h-5 text-emerald-500" />
                  <span>Kartu Anggota Perpustakaan Digital Siswa</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tunjukkan kartu ini kepada petugas perpustakaan saat meminjam buku atau mengambil buku reservasi.
                </p>
              </div>

              {/* Physical-style ID Card Canvas */}
              <div 
                className="relative rounded-3xl overflow-hidden p-6 text-slate-900 shadow-2xl border border-slate-200"
                style={{
                  background: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2F6 50%, #E2E8F0 100%)'
                }}
              >
                <div className="flex items-center justify-between border-b border-slate-300 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                      <Library className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-slate-900">
                        SMA NEGERI TELADAN
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                        KARTU PERPUSTAKAAN DIGITAL
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    SISWA AKTIF
                  </span>
                </div>

                <div className="mt-5 flex gap-4 items-center">
                  <div className="w-20 h-24 rounded-2xl overflow-hidden border-2 border-white shadow-md shrink-0">
                    <img
                      src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80'}
                      alt={currentUser.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold text-slate-900 truncate">
                      {currentUser.fullName}
                    </div>
                    <div className="text-xs font-mono font-bold text-emerald-700 mt-0.5">
                      {currentUser.nis || 'NIS-20241088'}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">
                      Kelas: <strong>{currentUser.studentClass || 'XI MIPA 1'}</strong>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Masa Berlaku: <strong>Juni 2026</strong>
                    </div>
                  </div>
                </div>

                {/* Simulated Barcode */}
                <div className="mt-5 pt-3 border-t border-slate-300/80 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="h-7 w-44 bg-repeat-x flex items-center gap-0.5">
                      {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 3].map((w, i) => (
                        <div key={i} className="bg-slate-900 h-full" style={{ width: `${w * 2}px` }} />
                      ))}
                    </div>
                    <div className="font-mono text-[9px] tracking-widest text-slate-500">
                      *LIB-2024-TELADAN-SISWA*
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:bg-slate-800 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===================== VIEW: MURID USULAN BUKU SAYA ===================== */}
          {activeTab === 'STUDENT_REQUESTS' && currentRole === 'murid' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookPlus className="w-5 h-5 text-emerald-500" />
                    <span>Usulan Buku Pengadaan Saya</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                      {studentRequests.length} usulan
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Usulkan buku baru yang belum tersedia di perpustakaan. Usulan akan ditelaah oleh Kepala Sekolah.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsStudentRequestModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center gap-1.5 transition-all self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Kirim Usulan Baru</span>
                </button>
              </div>

              {studentRequests.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  Kamu belum pernah mengusulkan buku. Ingin membaca buku baru di perpustakaan? Klik tombol <strong>Kirim Usulan Baru</strong> di atas!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {studentRequests.map((req) => (
                    <div key={req.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {req.category}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            req.status === 'DISETUJUI'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : req.status === 'DITOLAK'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {req.status}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                          {req.title}
                        </h3>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Pengarang: {req.author}
                        </div>

                        <div className="mt-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 italic">
                          "{req.reason}"
                        </div>

                        {req.approvalNote && (
                          <div className="mt-2 text-[11px] p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300">
                            Catatan Kepala Sekolah: {req.approvalNote}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-[11px] text-slate-400">
                          Diajukan: {req.requestedAt}
                        </span>
                        {/* Single Delete / Cancel Request */}
                        <button
                          type="button"
                          onClick={() => requestDeleteRequest(req)}
                          className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Batalkan Usulan</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: MURID RESERVASI SAYA ===================== */}
          {activeTab === 'STUDENT_RESERVATIONS' && currentRole === 'murid' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Bookmark className="w-5 h-5 text-emerald-500" />
                    <span>Daftar Booking & Reservasi Buku Saya</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                      {reservations.length} booking
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Buku yang telah Anda amankan. Harap ambil di perpustakaan sebelum tanggal batas waktu berakhir.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBookForReservation(null);
                    setIsStudentReservationModalOpen(true);
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl shadow-md shadow-emerald-600/25 flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>+ Booking Buku Baru</span>
                </button>
              </div>

              {reservations.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-3">
                  <Bookmark className="w-10 h-10 text-emerald-500/40 mx-auto" />
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                    Belum ada buku yang kamu booking
                  </div>
                  <p className="text-slate-400 max-w-md mx-auto text-xs">
                    Pilih buku yang ingin kamu pelajari dari seluruh koleksi perpustakaan dan amankan agar tidak diambil pembaca lain.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBookForReservation(null);
                      setIsStudentReservationModalOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Booking Buku Sekarang</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {reservations.map((res) => (
                    <div key={res.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">
                          {res.bookTitle}
                        </div>
                        <div className="text-slate-500 mt-1">
                          Booking atas nama: <strong>{res.studentName}</strong> ({res.studentCode})
                        </div>
                        <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                          Ambil di sirkulasi sebelum: {res.pickupDeadline}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          {res.status}
                        </span>
                        {/* Single Delete / Cancel Reservation */}
                        <button
                          type="button"
                          onClick={() => requestDeleteReservation(res)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 transition-colors flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Batalkan Booking</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===================== VIEW: KEPALA SEKOLAH DASHBOARD ===================== */}
          {activeTab === 'KEPSEK_DASHBOARD' && currentRole === 'kepala_sekolah' && (
            <div className="space-y-6">
              {/* Principal Executive Banner */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-slate-800 text-white shadow-lg shadow-amber-600/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
                    Dashboard Eksekutif Kepala Sekolah
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                    Laporan Kinerja Literasi Sekolah
                  </h2>
                  <p className="text-xs text-amber-100 mt-1 max-w-xl">
                    Pantau rasio buku per siswa, tren peminjaman bulanan, tingkat keterbacaan antar kelas, serta persetujuan usulan pengadaan buku baru.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('KEPSEK_APPROVAL')}
                    className="px-4 py-2 text-xs font-bold bg-white text-amber-800 hover:bg-amber-50 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <BookPlus className="w-3.5 h-3.5" />
                    <span>Telaah Usulan Buku ({bookRequests.filter(r => r.status === 'MENUNGGU').length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportExecutiveReportToExcel(books, loans, members)}
                    className="px-3.5 py-2 text-xs font-bold bg-amber-800/80 hover:bg-amber-900 text-white rounded-xl transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Cetak Laporan</span>
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Indeks Minat Baca Siswa</div>
                  <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                    84.2%
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>+4.8% semester ini</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Total Koleksi Perpustakaan</div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {totalStock} <span className="text-xs font-medium text-slate-400">eks</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {books.length} judul terdaftar
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Sirkulasi Berjalan</div>
                  <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                    {activeLoansCount}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Tingkat pengembalian: 98.2%
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Usulan Buku Baru</div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    {bookRequests.length}
                  </div>
                  <div className="text-[11px] text-amber-600 font-semibold mt-0.5">
                    {bookRequests.filter(r => r.status === 'MENUNGGU').length} butuh persetujuan
                  </div>
                </div>
              </div>

              {/* Class Literacy Ranking & Popular Books */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    Peringkat Literasi Antar Kelas
                  </h3>
                  <div className="space-y-3">
                    {[
                      { rank: 1, kelas: 'XI MIPA 1', count: 142, pct: 92 },
                      { rank: 2, kelas: 'XII IPS 2', count: 118, pct: 78 },
                      { rank: 3, kelas: 'X MIPA 3', count: 104, pct: 69 },
                      { rank: 4, kelas: 'XI IPS 1', count: 86, pct: 57 }
                    ].map((item) => (
                      <div key={item.kelas} className="text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            #{item.rank} Kelas {item.kelas}
                          </span>
                          <span className="font-semibold text-slate-500">
                            {item.count} buku dibaca
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full" 
                            style={{ width: `${item.pct}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    Koleksi Paling Diminati Siswa
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {books.slice(0, 4).map((book, idx) => (
                      <div key={book.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-slate-400 font-bold w-4 text-center">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {book.title}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {book.author} • {book.category}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 shrink-0">
                          {book.stock} eks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== VIEW: KEPALA SEKOLAH PERSETUJUAN USULAN ===================== */}
          {activeTab === 'KEPSEK_APPROVAL' && currentRole === 'kepala_sekolah' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookPlus className="w-5 h-5 text-amber-500" />
                    <span>Validasi & Persetujuan Usulan Pengadaan Buku</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 font-bold">
                      {bookRequests.length} usulan
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kepala Sekolah memiliki wewenang untuk Menyetujui (Approve), Menolak (Reject), atau Menghapus usulan pengadaan buku.
                  </p>
                </div>
              </div>

              {/* Bulk Actions for Requests */}
              {selectedRequestIds.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                    <CheckSquare className="w-4 h-4 text-amber-600" />
                    <span><strong>{selectedRequestIds.length}</strong> usulan dipilih</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRequestIds([])}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Batal Pilih
                    </button>
                    <button
                      type="button"
                      onClick={() => openBulkDeleteModal('REQUEST')}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Massal ({selectedRequestIds.length})</span>
                    </button>
                  </div>
                </div>
              )}

              {/* List of Requests for Principal Approval */}
              <div className="space-y-3">
                {paginatedRequests.map((req) => {
                  const isSelected = selectedRequestIds.includes(req.id);
                  return (
                    <div 
                      key={req.id} 
                      className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                        isSelected ? 'border-amber-500 ring-2 ring-amber-500/20' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleSelectRequest(req.id)}
                          className="mt-1 text-slate-500 hover:text-slate-800 shrink-0"
                        >
                          {isSelected ? <CheckSquare className="w-4 h-4 text-amber-600" /> : <Square className="w-4 h-4" />}
                        </button>

                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                              {req.category}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              req.status === 'DISETUJUI'
                                ? 'bg-emerald-100 text-emerald-700'
                                : req.status === 'DITOLAK'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {req.status}
                            </span>
                            {req.estimatedPrice && (
                              <span className="text-[11px] font-mono text-slate-500">
                                Est. Harga: Rp {req.estimatedPrice.toLocaleString('id-ID')}
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {req.title}
                          </h3>
                          <div className="text-xs text-slate-500">
                            Pengarang: <strong>{req.author}</strong> {req.publisher && `• Penerbit: ${req.publisher}`}
                          </div>

                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 italic">
                            Alasan Siswa ({req.studentName} - {req.studentClass}): "{req.reason}"
                          </div>

                          {req.approvalNote && (
                            <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                              Catatan Kepsek: {req.approvalNote}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action buttons for Principal */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                        {req.status === 'MENUNGGU' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                handleApproveBookRequest(req.id);
                                handleConvertRequestToBook(req);
                              }}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                              title="Setujui dan langsung daftarkan buku ke katalog"
                            >
                              <BookPlus className="w-3.5 h-3.5" />
                              <span>Setujui & Masukkan Katalog</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveBookRequest(req.id)}
                              className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                              <span>Setujui Saja</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectBookRequest(req.id)}
                              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <ThumbsDown className="w-3.5 h-3.5 text-rose-500" />
                              <span>Tolak</span>
                            </button>
                          </>
                        )}

                        {req.status === 'DISETUJUI' && (
                          <button
                            type="button"
                            onClick={() => handleConvertRequestToBook(req)}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                            title="Buku telah disetujui, daftarkan sekarang ke katalog perpustakaan"
                          >
                            <BookPlus className="w-3.5 h-3.5" />
                            <span>Daftarkan ke Katalog</span>
                          </button>
                        )}

                        {/* Single Delete Button */}
                        <button
                          type="button"
                          onClick={() => requestDeleteRequest(req)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Hapus Usulan Buku Ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={requestPage}
                totalPages={totalRequestPages}
                totalItems={filteredRequests.length}
                itemsPerPage={requestPerPage}
                onPageChange={(page) => setRequestPage(page)}
                onItemsPerPageChange={(size) => { setRequestPerPage(size); setRequestPage(1); }}
                pageSizeOptions={[4, 6, 10, 20]}
                itemLabel="usulan"
              />
            </div>
          )}

          {/* ===================== VIEW: KEPALA SEKOLAH LAPORAN & STATISTIK ===================== */}
          {activeTab === 'KEPSEK_REPORTS' && currentRole === 'kepala_sekolah' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                    <span>Laporan Analisis Sirkulasi & Minat Baca</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Statistik komprehensif tingkat kepatuhan pengembalian, perputaran buku, dan efektivitas koleksi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => exportExecutiveReportToExcel(books, loans, members)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm flex items-center gap-1.5 transition-all self-start sm:self-auto"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Unduh Rekapitulasi Excel</span>
                </button>
              </div>

              {/* Report Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Tingkat Perputaran Koleksi</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {((totalBorrowed / (totalStock || 1)) * 100).toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {totalBorrowed} dari {totalStock} buku aktif beredar
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Rata-rata Durasi Pinjam</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    8.4 Hari
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                    Sesuai batas maksimal 14 hari
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Akumulasi Denda Sekolah</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    Rp {totalFines.toLocaleString('id-ID')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Dari {overdueLoansCount} keterlambatan
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===================== VIEW: KEPALA SEKOLAH INVENTARIS ===================== */}
          {activeTab === 'KEPSEK_INVENTORY' && currentRole === 'kepala_sekolah' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-500" />
                  <span>Pengawasan Inventaris Fisik Perpustakaan</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Monitoring kondisi aset buku sekolah, ketersediaan rak sirkulasi, dan status judul yang membutuhkan penambahan stok.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="p-3 font-semibold">Judul Buku</th>
                        <th className="p-3 font-semibold">Kategori</th>
                        <th className="p-3 font-semibold">Lokasi Rak</th>
                        <th className="p-3 font-semibold">Total Eksemplar</th>
                        <th className="p-3 font-semibold">Tersedia</th>
                        <th className="p-3 font-semibold">Status Stok</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {books.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-bold text-slate-900 dark:text-white">
                            {b.title}
                          </td>
                          <td className="p-3 text-slate-600 dark:text-slate-400">{b.category}</td>
                          <td className="p-3 font-mono">{b.rackLocation}</td>
                          <td className="p-3 font-bold">{b.stock}</td>
                          <td className="p-3 font-bold text-emerald-600">{b.availableStock}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.availableStock <= 1
                                ? 'bg-rose-100 text-rose-700'
                                : b.availableStock <= 3
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}>
                              {b.availableStock <= 1 ? 'Kritis' : b.availableStock <= 3 ? 'Menipis' : 'Aman'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ===================== ALL APPLICATION MODALS ===================== */}
      {/* 1. Book Modal (CRUD) */}
      <BookModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onSave={handleSaveBook}
        book={editingBook}
      />

      {/* 2. Custom Book Cover Modal */}
      <BookCoverModal
        isOpen={isBookCoverModalOpen}
        onClose={() => setIsBookCoverModalOpen(false)}
        book={coverEditingBook}
        onSaveCover={handleSaveBookCover}
      />

      {/* 3. Book Detail Modal */}
      <BookDetailModal
        isOpen={!!detailBook}
        onClose={() => setDetailBook(null)}
        book={detailBook}
        loans={loans}
        onEdit={(b: Book) => {
          setDetailBook(null);
          setEditingBook(b);
          setIsBookModalOpen(true);
        }}
        onOpenCoverModal={(b: Book) => {
          setCoverEditingBook(b);
          setIsBookCoverModalOpen(true);
        }}
        onBorrow={(b: Book) => {
          setDetailBook(null);
          setIsLoanModalOpen(true);
        }}
        onDelete={(id: string) => {
          const found = books.find(b => b.id === id);
          setDetailBook(null);
          if (found) requestDeleteBook(found);
        }}
      />

      {/* 4. Member Modal */}
      <MemberModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        onSave={(memberData) => {
          if (memberData.id) {
            setMembers((prev) =>
              prev.map((m) => (m.id === memberData.id ? { ...m, ...memberData } : m))
            );
            addAuditLog('Perbarui Anggota', `Data anggota ${memberData.fullName} diperbarui`, 'UPDATE');
            showAlert(`Data anggota "${memberData.fullName}" berhasil diperbarui!`);
          } else {
            const newMember: Member = {
              ...memberData,
              id: `m-${Date.now().toString(36)}`,
              joinedDate: new Date().toISOString().split('T')[0],
              totalBorrowed: 0
            };
            setMembers((prev) => [newMember, ...prev]);
            addAuditLog('Registrasi Anggota', `Anggota baru ${memberData.fullName} didaftarkan`, 'CREATE');
            showAlert(`Anggota baru "${memberData.fullName}" berhasil didaftarkan!`);
          }
        }}
        member={editingMember}
      />

      {/* 5. Loan Modal */}
      <LoanModal
        isOpen={isLoanModalOpen}
        onClose={() => setIsLoanModalOpen(false)}
        books={books}
        members={members}
        onSaveLoan={(loanData) => {
          const newLoan: Loan = {
            ...loanData,
            id: `l-${Date.now().toString(36)}`,
            loanCode: `TRX-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(loans.length + 1).padStart(3, '0')}`,
            fineAmount: 0,
            status: 'DIPINJAM'
          };
          setLoans((prev) => [newLoan, ...prev]);
          // Decrement available stock
          setBooks((prev) =>
            prev.map((b) =>
              b.id === loanData.bookId
                ? { ...b, availableStock: Math.max(0, b.availableStock - 1) }
                : b
            )
          );
          addAuditLog('Peminjaman Buku', `Buku "${loanData.bookTitle}" dipinjam oleh ${loanData.memberName}`, 'CIRCULATION');
          showAlert(`Peminjaman buku "${loanData.bookTitle}" berhasil dicatat!`);
        }}
      />

      {/* 6. Return Modal */}
      <ReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => {
          setIsReturnModalOpen(false);
          setReturningLoan(null);
        }}
        loan={returningLoan}
        onConfirmReturn={(loanId: string, returnDate: string, fineAmount: number, notes: string) => {
          const targetLoan = loans.find(l => l.id === loanId);
          setLoans((prev) =>
            prev.map((l) => {
              if (l.id === loanId) {
                return {
                  ...l,
                  status: 'DIKEMBALIKAN',
                  returnDate,
                  fineAmount,
                  notes: notes ? `${l.notes ? l.notes + ' | ' : ''}${notes}` : l.notes
                };
              }
              return l;
            })
          );
          if (targetLoan) {
            // Restore book stock
            setBooks((prev) =>
              prev.map((b) =>
                b.id === targetLoan.bookId
                  ? { ...b, availableStock: Math.min(b.stock, b.availableStock + 1) }
                  : b
              )
            );
            addAuditLog('Pengembalian Buku', `Buku "${targetLoan.bookTitle}" telah dikembalikan`, 'CIRCULATION');
          }
          showAlert('Pengembalian buku berhasil diproses!');
        }}
      />

      {/* 7. Export Excel Modal */}
      <ExportExcelModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        books={books}
        loans={loans}
        members={members}
        bookRequests={bookRequests}
        reservations={reservations}
        activityLogs={activityLogs}
        currentThemeId={currentThemeId}
        onImportBackup={(payload: PustakaBackupPayload) => {
          if (Array.isArray(payload.books)) setBooks(payload.books);
          if (Array.isArray(payload.members)) setMembers(payload.members);
          if (Array.isArray(payload.loans)) setLoans(payload.loans);
          if (Array.isArray(payload.bookRequests)) setBookRequests(payload.bookRequests);
          if (Array.isArray(payload.reservations)) setReservations(payload.reservations);
          if (Array.isArray(payload.activityLogs)) setActivityLogs(payload.activityLogs);
          if (payload.themeId) setCurrentThemeId(payload.themeId);
          showAlert('Seluruh data dari backup berhasil diterapkan!');
        }}
      />

      {/* 8. Theme Selector Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={currentThemeId}
        onSelectTheme={(themeId) => setCurrentThemeId(themeId)}
      />

      {/* 9. Auth / Profile Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        currentUser={currentUser}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onLogin={(user) => {
          setCurrentUser(user);
          showAlert(`Berhasil masuk sebagai ${user.fullName}`);
        }}
        onLogout={() => {
          setIsLandingPage(true);
        }}
      />

      {/* 10. Change Borrower Name Modal */}
      <ChangeBorrowerNameModal
        isOpen={isChangeNameModalOpen}
        onClose={() => {
          setIsChangeNameModalOpen(false);
          setSelectedLoanForName(null);
        }}
        loan={selectedLoanForName}
        onSave={(loanId: string, newName: string, newCode: string, syncMaster: boolean) => {
          setLoans((prev) =>
            prev.map((l) =>
              l.id === loanId
                ? { ...l, memberName: newName, memberCode: newCode || l.memberCode }
                : l
            )
          );
          if (syncMaster && selectedLoanForName) {
            setMembers((prev) =>
              prev.map((m) =>
                m.id === selectedLoanForName.memberId
                  ? { ...m, fullName: newName, memberCode: newCode || m.memberCode }
                  : m
              )
            );
          }
          addAuditLog('Ubah Nama Peminjam', `Nama peminjam transaksi ID ${loanId} diubah menjadi ${newName}`, 'UPDATE');
          showAlert(`Nama peminjam berhasil diubah menjadi "${newName}"!`);
        }}
      />

      {/* 11. Member Card Preview Modal */}
      <MemberCardModal
        member={viewingMemberCard}
        isOpen={!!viewingMemberCard}
        isAdmin={currentRole === 'admin'}
        onClose={() => setViewingMemberCard(null)}
      />

      {/* 12. Student Book Procurement Request Modal */}
      <StudentBookRequestModal
        isOpen={isStudentRequestModalOpen}
        onClose={() => setIsStudentRequestModalOpen(false)}
        onSubmit={handleAddStudentRequest}
        studentName={currentUser.fullName}
        studentClass={currentUser.studentClass || 'XI MIPA 1'}
      />

      {/* 13. Student Book Reservation Modal */}
      <StudentReservationModal
        isOpen={isStudentReservationModalOpen}
        onClose={() => {
          setIsStudentReservationModalOpen(false);
          setBookForReservation(null);
        }}
        book={bookForReservation}
        allBooks={books}
        onConfirmReservation={handleConfirmReservation}
        studentName={currentUser.fullName}
        studentCode={currentUser.nis || 'NIS-20241088'}
      />

      {/* 14. Single Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!deleteConfirmData}
        onClose={() => setDeleteConfirmData(null)}
        onConfirm={executeSingleDelete}
        title={`Konfirmasi Hapus ${
          deleteConfirmData?.type === 'BUKU'
            ? 'Buku'
            : deleteConfirmData?.type === 'LOAN'
            ? 'Transaksi Sirkulasi'
            : deleteConfirmData?.type === 'MEMBER'
            ? 'Anggota'
            : deleteConfirmData?.type === 'REQUEST'
            ? 'Usulan Buku'
            : deleteConfirmData?.type === 'RESERVATION'
            ? 'Booking Buku'
            : 'Log Aktivitas'
        }`}
        message="Apakah Anda yakin ingin menghapus data ini? Tindakan ini bersifat permanen dan tidak dapat dibatalkan."
        itemName={deleteConfirmData?.title}
        itemSubtitle={deleteConfirmData?.subtitle}
        confirmButtonText="Ya, Hapus Data Ini"
      />

      {/* 15. Bulk Multi-Delete Modal */}
      <BulkDeleteModal
        isOpen={isBulkDeleteModalOpen}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        onConfirm={executeBulkDelete}
        selectedItems={getBulkDeleteItems()}
        itemTypeLabel={
          bulkDeleteType === 'BUKU'
            ? 'Buku'
            : bulkDeleteType === 'LOAN'
            ? 'Transaksi Peminjaman'
            : bulkDeleteType === 'MEMBER'
            ? 'Anggota'
            : bulkDeleteType === 'REQUEST'
            ? 'Usulan Pengadaan Buku'
            : 'Log Aktivitas'
        }
      />

      {/* 16. Student Borrow Confirm Modal */}
      <StudentBorrowConfirmModal
        isOpen={isStudentBorrowModalOpen}
        onClose={() => {
          setIsStudentBorrowModalOpen(false);
          setStudentBorrowingBook(null);
        }}
        book={studentBorrowingBook}
        studentName={currentUser.fullName}
        studentCode={currentUser.nis || 'NIS-20241088'}
        studentClass={currentUser.studentClass}
        onConfirmBorrow={handleConfirmStudentBorrow}
      />

      {/* 17. Change Loan Book Modal */}
      <ChangeLoanBookModal
        isOpen={isChangeLoanBookModalOpen}
        onClose={() => {
          setIsChangeLoanBookModalOpen(false);
          setSelectedLoanForBookChange(null);
        }}
        loan={selectedLoanForBookChange}
        books={books}
        onSave={handleChangeLoanBook}
      />

    </div>
  );
}
