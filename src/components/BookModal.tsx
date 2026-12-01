import React, { useState, useEffect, useRef } from 'react';
import { Book, BookCategory } from '../types/index.ts';
import { 
  BookOpen, 
  X, 
  Check, 
  Hash, 
  MapPin, 
  Tag, 
  Image as ImageIcon, 
  Sparkles, 
  RefreshCw,
  Upload,
  Camera,
  FileImage,
  Palette
} from 'lucide-react';

interface Props {
  book?: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (bookData: Omit<Book, 'id' | 'addedAt'> & { id?: string }) => void;
  onOpenCoverStudio?: (book: Book) => void;
}

const CATEGORIES: BookCategory[] = [
  'Teknologi & Komputer',
  'Sains & Matematika',
  'Fiksi & Sastra',
  'Bisnis & Ekonomi',
  'Sejarah & Budaya',
  'Filosofi & Psikologi',
  'Pendidikan & Referensi'
];

const PRESET_COVERS = [
  { label: 'Fiksi & Sastra', url: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=500&auto=format&fit=crop&q=80' },
  { label: 'Teknologi', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500&auto=format&fit=crop&q=80' },
  { label: 'Coding / Arch', url: 'https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=500&auto=format&fit=crop&q=80' },
  { label: 'Sains & Kosmos', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=500&auto=format&fit=crop&q=80' },
  { label: 'Bisnis & Finansial', url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=500&auto=format&fit=crop&q=80' },
  { label: 'Filosofi & Arsip', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80' }
];

export const BookModal: React.FC<Props> = ({ book, isOpen, onClose, onSave, onOpenCoverStudio }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [isbn, setIsbn] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [category, setCategory] = useState<BookCategory>('Teknologi & Komputer');
  const [stock, setStock] = useState<number>(5);
  const [rackLocation, setRackLocation] = useState('RAK-TK-01');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (book) {
      setTitle(book.title);
      setAuthor(book.author);
      setPublisher(book.publisher);
      setIsbn(book.isbn);
      setYear(book.year);
      setCategory(book.category);
      setStock(book.stock);
      setRackLocation(book.rackLocation);
      setDescription(book.description);
      setCoverUrl(book.coverUrl || 'https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=500&auto=format&fit=crop&q=80');
    } else {
      // Defaults for new book
      setTitle('');
      setAuthor('');
      setPublisher('');
      setIsbn(`978-623-${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1 + Math.random() * 9)}`);
      setYear(new Date().getFullYear());
      setCategory('Teknologi & Komputer');
      setStock(5);
      setRackLocation('RAK-TK-01');
      setDescription('');
      setCoverUrl('https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=500&auto=format&fit=crop&q=80');
    }
  }, [book, isOpen]);

  if (!isOpen) return null;

  const handleRandomCover = () => {
    const randomChoice = PRESET_COVERS[Math.floor(Math.random() * PRESET_COVERS.length)];
    setCoverUrl(randomChoice.url);
  };

  // Upload and process custom image file from local device
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Format file tidak didukung! Mohon pilih file gambar JPG, PNG, atau WebP.');
      return;
    }

    setIsProcessingFile(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 550;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setCoverUrl(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          setCoverUrl(event.target?.result as string);
        }
        setIsProcessingFile(false);
      };
      img.onerror = () => {
        alert('Gagal memproses gambar. Silakan coba gambar lain.');
        setIsProcessingFile(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !isbn.trim()) {
      alert('Mohon isi judul buku, nama pengarang, dan nomor ISBN!');
      return;
    }

    const availableStock = book 
      ? Math.max(0, stock - (book.stock - book.availableStock))
      : stock;

    onSave({
      id: book?.id,
      title: title.trim(),
      author: author.trim(),
      publisher: publisher.trim() || 'Penerbit Digital',
      isbn: isbn.trim(),
      year: Number(year),
      category,
      stock: Number(stock),
      availableStock,
      rackLocation: rackLocation.trim() || 'RAK-UMUM',
      description: description.trim(),
      coverColor: book?.coverColor || 'from-indigo-600 to-blue-700',
      coverUrl: coverUrl.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80'
    });
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          {/* Modal Header with Quick Save Button */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                  {book ? 'Edit Data Buku' : 'Tambah Buku Baru'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {book ? 'Perbarui informasi katalog dan sampul buku' : 'Masukkan rincian buku ke dalam database katalog'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 transition cursor-pointer"
                title="Simpan buku ini"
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

          {/* Form Body - Scrollable content */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Custom Book Cover Section */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Sampul Buku Kustom
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomCover}
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 transition"
                >
                  <RefreshCw className="w-3 h-3" /> Acak
                </button>
              </div>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div className="flex gap-4 items-center">
              {/* Thumbnail Preview with Click-to-Upload */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                title="Klik untuk ganti gambar dari perangkat"
                className="w-18 h-26 sm:w-20 sm:h-28 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0 border border-slate-300 dark:border-slate-600 shadow-xs relative group cursor-pointer"
              >
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt="Preview Sampul"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-[10px]">
                    No Cover
                  </div>
                )}
                {/* Camera Overlay Badge on Hover */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity">
                  <Camera className="w-5 h-5 mb-0.5" />
                  <span className="text-[8px] font-bold">Ubah</span>
                </div>
              </div>

              {/* Upload & Preset Controls */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessingFile}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                  >
                    {isProcessingFile ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Unggah dari HP / Laptop</span>
                  </button>

                  {book && onOpenCoverStudio && (
                    <button
                      type="button"
                      onClick={() => onOpenCoverStudio(book)}
                      className="px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Studio Sampul</span>
                    </button>
                  )}
                </div>

                {/* Direct URL input */}
                <input
                  type="url"
                  placeholder="Atau tempel URL gambar (https://...)"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                {/* Presets */}
                <div className="flex flex-wrap gap-1.5 items-center pt-0.5">
                  <span className="text-[10px] text-slate-400">Pilihan cepat:</span>
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCoverUrl(preset.url)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition ${
                        coverUrl === preset.url
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Judul Buku <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Pemrograman Go Modern & PostgreSQL"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pengarang / Penulis <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Nama Pengarang"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Penerbit
              </label>
              <input
                type="text"
                placeholder="Penerbit Informatika"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Hash className="w-3.5 h-3.5 text-slate-400" /> ISBN <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="978-602-xxx"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tahun Terbit
              </label>
              <input
                type="number"
                min="1900"
                max="2030"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Jumlah Stok Fisik
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" /> Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Lokasi Rak
              </label>
              <input
                type="text"
                placeholder="Contoh: RAK-TK-02"
                value={rackLocation}
                onChange={(e) => setRackLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sinopsis / Deskripsi Singkat
            </label>
            <textarea
              rows={3}
              placeholder="Ringkasan isi buku, topik bahasan, atau target pembaca..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          </div>

          {/* Modal Footer Buttons (Always Sticky / Fixed at Bottom of Dialog) */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/95 dark:bg-slate-950/80 backdrop-blur z-10">
            <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Klik tombol Simpan untuk memperbarui katalog</span>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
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
                <span>{book ? 'Simpan Perubahan' : 'Tambahkan ke Katalog'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
