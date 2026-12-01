import React, { useState } from 'react';
import { Book } from '../types/index.ts';
import { BookCover } from './BookCover.tsx';
import { BookOpen, ArrowRight, Bookmark, CheckCircle2, AlertCircle } from 'lucide-react';

interface BookshelfViewProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onBorrowBook: (book: Book) => void;
}

export const BookshelfView: React.FC<BookshelfViewProps> = ({
  books,
  onSelectBook,
  onBorrowBook
}) => {
  const [hoveredBook, setHoveredBook] = useState<Book | null>(null);

  // Group books by shelf rack or category into shelves (max 8-10 books per shelf)
  const shelves = React.useMemo(() => {
    const shelfList: Book[][] = [];
    const chunkSize = 7;
    for (let i = 0; i < books.length; i += chunkSize) {
      shelfList.push(books.slice(i, i + chunkSize));
    }
    if (shelfList.length === 0) shelfList.push([]);
    return shelfList;
  }, [books]);

  return (
    <div className="space-y-10 py-4 select-none">
      {/* Bookshelf Intro Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-600 dark:text-stone-400 bg-amber-50/50 dark:bg-stone-900/60 p-4 rounded-xl border border-amber-200/50 dark:border-stone-800">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span>
            <strong>Simulasi Rak Fisik Perpustakaan:</strong> Buku berdiri dengan nomor klasifikasi DDC di punggung. Arahkan kursor atau klik punggung buku untuk mengambil dari rak.
          </span>
        </div>
        <span className="font-mono text-[11px] text-stone-500 whitespace-nowrap">
          {books.length} Eksemplar Berdiri
        </span>
      </div>

      {/* Shelves rendering */}
      <div className="space-y-14">
        {shelves.map((shelfBooks, shelfIndex) => (
          <div key={shelfIndex} className="relative">
            {/* Shelf Number / Rack Label */}
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-2 px-3">
              <span className="font-serif font-semibold text-stone-800 dark:text-stone-200 tracking-wide">
                Rak Nomor {String(shelfIndex + 1).padStart(2, '0')} · Bagian {shelfBooks[0]?.category || 'Koleksi Umum'}
              </span>
              <span className="font-mono text-[11px]">
                {shelfBooks[0]?.rackLocation || 'RAK-A1'}
              </span>
            </div>

            {/* Books standing on shelf */}
            <div className="relative min-h-[220px] px-6 sm:px-10 flex items-end gap-3 sm:gap-4 overflow-x-auto pb-1 pt-6">
              {/* Backboard shadow */}
              <div className="absolute inset-0 bg-stone-900/5 dark:bg-stone-950/40 rounded-t-lg -z-10" />

              {/* Bookend left (Penyangga Buku Kiri) */}
              <div 
                className="w-4 h-36 rounded-l-md border border-stone-700/60 shadow-md shrink-0 self-end mr-1"
                style={{
                  background: 'linear-gradient(135deg, #78350F 0%, #451A03 100%)'
                }}
                title="Penyangga Buku (Bookend Jati)"
              />

              {shelfBooks.map((book) => {
                const isHovered = hoveredBook?.id === book.id;
                const isAvailable = book.availableStock > 0;

                return (
                  <div
                    key={book.id}
                    className="relative group shrink-0 flex flex-col items-center"
                    onMouseEnter={() => setHoveredBook(book)}
                    onClick={() => onSelectBook(book)}
                  >
                    {/* Hover Pull-Out Preview Card (Floating above the book) */}
                    {isHovered && (
                      <div 
                        className="absolute bottom-full mb-3 z-40 w-56 p-3 bg-white dark:bg-stone-900 rounded-xl shadow-2xl border border-stone-200 dark:border-stone-700 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex gap-2.5">
                          <BookCover 
                            title={book.title}
                            author={book.author}
                            category={book.category}
                            coverUrl={book.coverUrl}
                            rackLocation={book.rackLocation}
                            isbn={book.isbn}
                            size="sm"
                            showRibbon={false}
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-mono text-stone-400 block truncate">
                              {book.rackLocation}
                            </span>
                            <h5 className="font-serif font-bold text-xs text-stone-900 dark:text-white line-clamp-2 leading-tight">
                              {book.title}
                            </h5>
                            <p className="text-[10px] text-stone-500 truncate mt-0.5">
                              {book.author}
                            </p>
                            <div className="mt-2 flex items-center justify-between text-[10px]">
                              <span className={isAvailable ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
                                {isAvailable ? `${book.availableStock} ada` : 'Habis'}
                              </span>
                              <button
                                onClick={() => onSelectBook(book)}
                                className="text-stone-900 dark:text-stone-100 underline font-medium hover:text-amber-600 cursor-pointer"
                              >
                                Detail →
                              </button>
                            </div>
                          </div>
                        </div>

                        {isAvailable && (
                          <button
                            onClick={() => onBorrowBook(book)}
                            className="mt-2.5 w-full py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-[10px] font-semibold tracking-wide transition cursor-pointer flex items-center justify-center gap-1"
                          >
                            <span>Pinjam Buku Ini</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* The Standing Book Spine */}
                    <BookCover
                      title={book.title}
                      author={book.author}
                      category={book.category}
                      coverUrl={book.coverUrl}
                      rackLocation={book.rackLocation}
                      isbn={book.isbn}
                      size="shelf"
                      className={isHovered ? '-translate-y-4 ring-2 ring-amber-500/80 shadow-2xl' : ''}
                    />
                  </div>
                );
              })}

              {/* Bookend right (Penyangga Buku Kanan) */}
              <div 
                className="w-4 h-36 rounded-r-md border border-stone-700/60 shadow-md shrink-0 self-end ml-1"
                style={{
                  background: 'linear-gradient(135deg, #78350F 0%, #451A03 100%)'
                }}
                title="Penyangga Buku (Bookend Jati)"
              />
            </div>

            {/* Physical Hardwood Shelf Plank (Papan Kayu Rak Jati Asli) */}
            <div 
              className="h-5 sm:h-6 w-full rounded-sm shadow-xl relative z-10 border-t border-amber-800/40"
              style={{
                background: 'linear-gradient(180deg, #854D0E 0%, #713F12 50%, #451A03 100%)',
                boxShadow: '0 6px 16px rgba(0,0,0,0.4), inset 0 2px 2px rgba(255,255,255,0.25)'
              }}
            >
              {/* Shelf Bevel & Wood Grain Highlight */}
              <div className="absolute top-0 inset-x-0 h-1 bg-amber-400/20" />
              {/* Shelf Metal Label Plate in Center */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-amber-200/90 text-stone-900 border border-amber-900/40 text-[9px] font-mono px-2 py-0.2 rounded-xs shadow-xs font-bold tracking-wider">
                RAK {shelfIndex + 1}
              </div>
            </div>

            {/* Shelf Under-Shadow */}
            <div className="h-4 bg-gradient-to-b from-black/25 to-transparent pointer-events-none" />
          </div>
        ))}
      </div>
    </div>
  );
};
