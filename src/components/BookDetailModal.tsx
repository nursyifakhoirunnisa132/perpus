import React from 'react';
import { Book, Loan } from '../types/index.ts';
import { BookCover } from './BookCover.tsx';
import { 
  X, 
  BookOpen, 
  Calendar, 
  MapPin, 
  Hash, 
  Tag, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Edit3, 
  Trash2, 
  Clock,
  Printer,
  Camera
} from 'lucide-react';

interface BookDetailModalProps {
  book: Book | null;
  isOpen: boolean;
  loans: Loan[];
  onClose: () => void;
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
  onBorrow: (book: Book) => void;
  onOpenCoverModal?: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  isOpen,
  loans,
  onClose,
  onEdit,
  onDelete,
  onBorrow,
  onOpenCoverModal
}) => {
  if (!isOpen || !book) return null;

  const isAvailable = book.availableStock > 0;
  
  // Find active loans for this book
  const activeLoansForBook = loans.filter(
    (l) => l.bookId === book.id && (l.status === 'DIPINJAM' || l.status === 'TERLAMBAT')
  );

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 rounded-2xl max-w-2xl w-full border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-950/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-stone-500 uppercase tracking-wider block">
                Lembar Registrasi Koleksi Pustaka
              </span>
              <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-white leading-tight">
                {book.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Main Book Spotlight Grid */}
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* 3D Tactile Cover with Quick Change Button */}
            <div className="shrink-0 mx-auto sm:mx-0 flex flex-col items-center gap-2.5">
              <BookCover
                title={book.title}
                author={book.author}
                category={book.category}
                coverUrl={book.coverUrl}
                rackLocation={book.rackLocation}
                isbn={book.isbn}
                size="lg"
              />
              {onOpenCoverModal && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenCoverModal(book);
                    onClose();
                  }}
                  className="w-full py-1.5 px-3 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Ganti Sampul Kustom</span>
                </button>
              )}
            </div>

            {/* Book Metadata & Ex-Libris Stamp */}
            <div className="flex-1 space-y-4">
              {/* Ex-Libris Archival Plate */}
              <div className="border border-stone-300 dark:border-stone-700 bg-amber-50/30 dark:bg-stone-950/40 rounded-xl p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2">
                  <span className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">
                    EX LIBRIS PERPUSTAKAAN DIGITAL
                  </span>
                  <span className="font-mono text-[10px] text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded bg-amber-100/60 dark:bg-amber-950/60 border border-amber-300/40">
                    RESMI
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-stone-600 dark:text-stone-300">
                  <div>
                    <span className="text-[10px] text-stone-400 block">Pengarang:</span>
                    <strong className="text-stone-900 dark:text-stone-100">{book.author}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">Penerbit & Tahun:</span>
                    <span>{book.publisher} ({book.year})</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">ISBN:</span>
                    <span className="font-mono">{book.isbn}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">Kategori:</span>
                    <strong className="text-stone-900 dark:text-stone-100">{book.category}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">Lokasi Rak Fisik:</span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-400">{book.rackLocation}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 block">Ketersediaan Stok:</span>
                    <span className={isAvailable ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-rose-600 font-bold'}>
                      {book.availableStock} dari {book.stock} eksemplar
                    </span>
                  </div>
                </div>
              </div>

              {/* Synopsis / Description */}
              <div className="space-y-1.5 text-xs">
                <span className="font-serif font-bold text-stone-900 dark:text-stone-200">
                  Sinopsis & Deskripsi Karya:
                </span>
                <p className="text-stone-600 dark:text-stone-400 leading-relaxed text-xs">
                  {book.description || 'Tidak ada deskripsi khusus yang dicatat untuk buku ini.'}
                </p>
              </div>
            </div>
          </div>

          {/* Active Borrowers Section */}
          <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-3">
            <h4 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-200 flex items-center justify-between">
              <span>Status Sirkulasi Berjalan ({activeLoansForBook.length})</span>
              <span className="text-xs font-sans font-normal text-stone-500">
                {book.stock - book.availableStock} eksemplar sedang di luar
              </span>
            </h4>

            {activeLoansForBook.length > 0 ? (
              <div className="divide-y divide-stone-100 dark:divide-stone-800 border border-stone-200 dark:border-stone-800 rounded-lg overflow-hidden text-xs">
                {activeLoansForBook.map((loan) => (
                  <div key={loan.id} className="p-3 flex items-center justify-between bg-stone-50/40 dark:bg-stone-900">
                    <div className="space-y-0.5">
                      <div className="font-medium text-stone-900 dark:text-stone-100 flex items-center gap-2">
                        <span>{loan.memberName}</span>
                        <span className="font-mono text-[10px] text-stone-400">({loan.memberCode})</span>
                      </div>
                      <div className="text-[11px] text-stone-500">
                        Pinjam: {loan.loanDate} · Tenggat: <span className="font-mono text-stone-700 dark:text-stone-300">{loan.dueDate}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                      loan.status === 'TERLAMBAT'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {loan.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-500 italic bg-stone-50 dark:bg-stone-950/40 p-3 rounded-lg border border-stone-200/60 dark:border-stone-800">
                Semua eksemplar buku ini saat ini tersedia di rak perpustakaan. Belum ada sirkulasi peminjaman yang tertahan.
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onEdit(book);
                onClose();
              }}
              className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition cursor-pointer flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Data</span>
            </button>
            {onOpenCoverModal && (
              <button
                onClick={() => {
                  onOpenCoverModal(book);
                  onClose();
                }}
                className="px-3 py-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 transition cursor-pointer flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Ganti Sampul</span>
              </button>
            )}
            <button
              onClick={() => {
                if (confirm(`Yakin ingin menghapus koleksi "${book.title}"?`)) {
                  onDelete(book.id);
                  onClose();
                }
              }}
              className="px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-400 transition cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Buku</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 transition cursor-pointer"
            >
              Tutup
            </button>
            {isAvailable && (
              <button
                onClick={() => {
                  onBorrow(book);
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <span>Pinjam Buku Ini</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
