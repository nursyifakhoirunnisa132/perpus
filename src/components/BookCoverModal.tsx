import React, { useState, useEffect, useRef } from 'react';
import { Book, BookCategory } from '../types/index.ts';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  Sparkles, 
  Link, 
  Check, 
  RefreshCw, 
  Camera, 
  Palette, 
  BookOpen, 
  RotateCcw,
  Sliders,
  Layers,
  FileImage,
  AlertCircle
} from 'lucide-react';

interface BookCoverModalProps {
  book: Book | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveCover: (bookId: string, newCoverUrl: string) => void;
}

// Preset cover galleries categorized by book genre
const PRESET_CATEGORIES: {
  category: string;
  items: { label: string; url: string; tag: string }[];
}[] = [
  {
    category: 'Fiksi & Sastra',
    items: [
      {
        label: 'Klasik & Manuskrip',
        url: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=600&auto=format&fit=crop&q=80',
        tag: 'Klasik'
      },
      {
        label: 'Misteri & Malam',
        url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
        tag: 'Misteri'
      },
      {
        label: 'Hutan & Fantasi',
        url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
        tag: 'Fantasi'
      },
      {
        label: 'Kertas & Tinta Antik',
        url: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600&auto=format&fit=crop&q=80',
        tag: 'Sastra'
      },
      {
        label: 'Langit & Puisi',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
        tag: 'Puisi'
      }
    ]
  },
  {
    category: 'Teknologi & Komputer',
    items: [
      {
        label: 'Pemrograman & Kode',
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
        tag: 'Coding'
      },
      {
        label: 'Arsitektur & Server',
        url: 'https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=600&auto=format&fit=crop&q=80',
        tag: 'Cloud'
      },
      {
        label: 'Cyber & Keamanan',
        url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop&q=80',
        tag: 'Security'
      },
      {
        label: 'Sirkuit & Hardware',
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
        tag: 'Hardware'
      },
      {
        label: 'Kecerdasan Buatan (AI)',
        url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80',
        tag: 'AI/ML'
      }
    ]
  },
  {
    category: 'Sains & Matematika',
    items: [
      {
        label: 'Kosmos & Astronomi',
        url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
        tag: 'Astronomi'
      },
      {
        label: 'Fisika Kuantum & Cahaya',
        url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
        tag: 'Fisika'
      },
      {
        label: 'Biologi & Alam Semesta',
        url: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=600&auto=format&fit=crop&q=80',
        tag: 'Biologi'
      },
      {
        label: 'Laboratorium & Kimia',
        url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&auto=format&fit=crop&q=80',
        tag: 'Kimia'
      }
    ]
  },
  {
    category: 'Bisnis & Ekonomi',
    items: [
      {
        label: 'Finansial & Grafik',
        url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&auto=format&fit=crop&q=80',
        tag: 'Pasar'
      },
      {
        label: 'Gedung & Korporasi',
        url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80',
        tag: 'Bisnis'
      },
      {
        label: 'Strategi & Kolaborasi',
        url: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80',
        tag: 'Manajemen'
      }
    ]
  },
  {
    category: 'Filosofi & Sejarah',
    items: [
      {
        label: 'Patung Marmer & Filsafat',
        url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
        tag: 'Filsafat'
      },
      {
        label: 'Perpustakaan Antik',
        url: 'https://images.unsplash.com/photo-1507842229451-2f22b7a83d71?w=600&auto=format&fit=crop&q=80',
        tag: 'Arsip'
      },
      {
        label: 'Arkeologi & Manuskrip Kuno',
        url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=600&auto=format&fit=crop&q=80',
        tag: 'Sejarah'
      }
    ]
  }
];

// Generator design palettes
const GENERATOR_THEMES = [
  { id: 'leather-oxblood', name: 'Kulit Mahoni Klasik', bg1: '#4A1510', bg2: '#2B0B08', border: '#D4AF37', foil: '#F6E05E', desc: 'Sastra & Warisan' },
  { id: 'tech-midnight', name: 'Cyber Midnight Blue', bg1: '#0F172A', bg2: '#0284C7', border: '#38BDF8', foil: '#BAE6FD', desc: 'Teknologi & Sains' },
  { id: 'emerald-royal', name: 'Emerald Archival', bg1: '#064E3B', bg2: '#022C22', border: '#34D399', foil: '#A7F3D0', desc: 'Sains & Alam' },
  { id: 'obsidian-gold', name: 'Obsidian & Gold Leaf', bg1: '#18181B', bg2: '#27272A', border: '#F59E0B', foil: '#FCD34D', desc: 'Filosofi & Hukum' },
  { id: 'burgundy-plum', name: 'Burgundy Velvet', bg1: '#581C87', bg2: '#3B0764', border: '#C084FC', foil: '#F3E8FF', desc: 'Sejarah & Budaya' },
  { id: 'sunset-amber', name: 'Golden Sunset Horizon', bg1: '#7C2D12', bg2: '#B45309', border: '#FBBF24', foil: '#FEF3C7', desc: 'Bisnis & Inovasi' }
];

export const BookCoverModal: React.FC<BookCoverModalProps> = ({
  book,
  isOpen,
  onClose,
  onSaveCover
}) => {
  const [activeTab, setActiveTab] = useState<'UPLOAD' | 'GENERATOR' | 'PRESET' | 'URL'>('UPLOAD');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generator state
  const [selectedTheme, setSelectedTheme] = useState(GENERATOR_THEMES[0]);
  const [customTagline, setCustomTagline] = useState('EDISI PERPUSTAKAAN DIGITAL');
  const [emblemType, setEmblemType] = useState<'BOOK' | 'QUILL' | 'COMPASS'>('BOOK');

  // Initialize preview with current book cover
  useEffect(() => {
    if (book && isOpen) {
      const initialCover = book.coverUrl || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
      setPreviewUrl(initialCover);
      setUrlInput(book.coverUrl || '');
      setFileError(null);
      // Auto-select generator theme based on book category
      if (book.category === 'Teknologi & Komputer') {
        setSelectedTheme(GENERATOR_THEMES[1]);
      } else if (book.category === 'Sains & Matematika') {
        setSelectedTheme(GENERATOR_THEMES[2]);
      } else if (book.category === 'Bisnis & Ekonomi') {
        setSelectedTheme(GENERATOR_THEMES[5]);
      } else {
        setSelectedTheme(GENERATOR_THEMES[0]);
      }
    }
  }, [book, isOpen]);

  if (!isOpen || !book) return null;

  // Handle direct file upload from user's device
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);

    // Validate type
    if (!file.type.startsWith('image/')) {
      setFileError('Format file tidak didukung! Mohon pilih gambar (JPG, PNG, WebP).');
      return;
    }

    // Check size limit: max 5MB before canvas compression
    if (file.size > 5 * 1024 * 1024) {
      setFileError('Ukuran file terlalu besar! Maksimal 5MB.');
      return;
    }

    setIsProcessingFile(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress and optimize image to reasonable resolution for book cover (width 600px)
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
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
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setPreviewUrl(compressedDataUrl);
          setIsProcessingFile(false);
        } else {
          setPreviewUrl(event.target?.result as string);
          setIsProcessingFile(false);
        }
      };
      img.onerror = () => {
        setFileError('Gagal memproses gambar. Coba gambar lain.');
        setIsProcessingFile(false);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      setFileError('Gagal membaca file dari perangkat.');
      setIsProcessingFile(false);
    };
    reader.readAsDataURL(file);
  };

  // Generate Bespoke Vector/Canvas Cover Artwork
  const generateBespokeCover = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 900);
    gradient.addColorStop(0, selectedTheme.bg1);
    gradient.addColorStop(1, selectedTheme.bg2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 900);

    // Subtle Vignette Texture
    const vignette = ctx.createRadialGradient(300, 450, 100, 300, 450, 500);
    vignette.addColorStop(0, 'rgba(255,255,255,0.06)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.65)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 600, 900);

    // Decorative Gold Inset Border
    ctx.strokeStyle = selectedTheme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 540, 840);

    // Inner Delicate Filigree Border
    ctx.strokeStyle = `${selectedTheme.border}88`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 40, 520, 820);

    // Corner Ornaments
    const drawCorner = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = selectedTheme.border;
      ctx.fill();
    };
    drawCorner(40, 40, 4);
    drawCorner(560, 40, 4);
    drawCorner(40, 860, 4);
    drawCorner(560, 860, 4);

    // Top Category & Tagline
    ctx.textAlign = 'center';
    ctx.fillStyle = selectedTheme.foil;
    ctx.font = 'bold 16px "Cinzel", "Times New Roman", serif';
    ctx.fillText((book.category || 'KOLEKSI RESMI').toUpperCase(), 300, 100);

    ctx.fillStyle = `${selectedTheme.foil}AA`;
    ctx.font = '12px sans-serif';
    ctx.fillText(customTagline.toUpperCase(), 300, 125);

    // Central Emblem
    ctx.save();
    ctx.translate(300, 240);
    ctx.strokeStyle = selectedTheme.foil;
    ctx.lineWidth = 2.5;

    if (emblemType === 'BOOK') {
      // Draw open book glyph
      ctx.beginPath();
      ctx.arc(0, 0, 45, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-22, -10);
      ctx.quadraticCurveTo(-10, -5, 0, -12);
      ctx.quadraticCurveTo(10, -5, 22, -10);
      ctx.lineTo(22, 16);
      ctx.quadraticCurveTo(10, 20, 0, 14);
      ctx.quadraticCurveTo(-10, 20, -22, 16);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 14);
      ctx.stroke();
    } else if (emblemType === 'QUILL') {
      ctx.beginPath();
      ctx.arc(0, 0, 45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-15, 25);
      ctx.quadraticCurveTo(0, -10, 18, -25);
      ctx.quadraticCurveTo(10, 10, -15, 25);
      ctx.stroke();
    } else {
      // Star / Compass
      ctx.beginPath();
      ctx.arc(0, 0, 45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(8, -8);
      ctx.lineTo(32, 0);
      ctx.lineTo(8, 8);
      ctx.lineTo(0, 32);
      ctx.lineTo(-8, 8);
      ctx.lineTo(-32, 0);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    // Divider Line
    ctx.strokeStyle = `${selectedTheme.border}99`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(150, 330);
    ctx.lineTo(450, 330);
    ctx.stroke();

    // Book Title (Auto wrap lines)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 32px "Playfair Display", "Times New Roman", Georgia, serif';
    ctx.textAlign = 'center';

    const words = book.title.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > 460 && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    // Render title lines (up to 4 lines)
    const titleStartY = 390;
    const lineHeight = 42;
    lines.slice(0, 4).forEach((line, index) => {
      ctx.fillText(line, 300, titleStartY + index * lineHeight);
    });

    // Author
    const authorY = titleStartY + Math.min(lines.length, 4) * lineHeight + 40;
    ctx.fillStyle = selectedTheme.foil;
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText(book.author, 300, authorY);

    // Publisher & Rack Location at bottom
    ctx.fillStyle = `${selectedTheme.foil}CC`;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`${book.publisher || 'Perpustakaan'} • ${book.year || new Date().getFullYear()}`, 300, 780);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px monospace';
    ctx.fillText(`RAK: ${book.rackLocation} | ISBN: ${book.isbn}`, 300, 810);

    // Save as generated data URL
    const generatedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewUrl(generatedDataUrl);
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) {
      setFileError('Masukkan URL gambar terlebih dahulu.');
      return;
    }
    setFileError(null);
    setPreviewUrl(urlInput.trim());
  };

  const handleSave = () => {
    if (!previewUrl) {
      setFileError('Mohon pilih atau unggah sampul terlebih dahulu!');
      return;
    }
    onSaveCover(book.id, previewUrl);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Ganti Sampul Buku Kustom
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  Visual Cover
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                Koleksi: <strong className="text-slate-700 dark:text-slate-200">{book.title}</strong> — {book.author}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Live Book Cover 3D Preview (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full text-center mb-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Pratinjau Sampul Saat Ini
              </span>
            </div>

            {/* Tactile Book Preview Container */}
            <div className="relative group/mockup select-none p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 w-full flex items-center justify-center min-h-[300px]">
              <div 
                className="w-48 h-68 sm:w-52 sm:h-74 rounded-r-lg rounded-l-xs overflow-hidden shadow-2xl relative border-t border-r border-slate-300/40 dark:border-slate-700/60 transition-transform duration-300 hover:scale-[1.02]"
                style={{
                  boxShadow: '8px 14px 28px -4px rgba(0,0,0,0.4), inset 5px 0 8px rgba(0,0,0,0.45)'
                }}
              >
                {/* 3D Spine Crease */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-4 z-20 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(255,255,255,0.2) 40%, rgba(0,0,0,0.45) 85%, transparent 100%)'
                  }}
                />

                {/* Silk Ribbon Bookmark */}
                <div 
                  className="absolute -top-1 right-5 w-3 h-8 z-25 pointer-events-none shadow-md"
                  style={{
                    background: 'linear-gradient(180deg, #B45309 0%, #F59E0B 70%, #92400E 100%)',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 50% 80%, 0% 100%)'
                  }}
                />

                {/* Cover Image */}
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={book.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center p-4 text-center text-slate-400">
                    <BookOpen className="w-8 h-8 mb-2 opacity-50" />
                    <span className="text-xs">Belum Ada Sampul</span>
                  </div>
                )}

                {/* Bottom Spine Dewey Label Badge */}
                <div className="absolute bottom-2 left-2 z-20 pointer-events-none">
                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-black/80 text-amber-300 font-bold backdrop-blur-xs border border-amber-500/30">
                    {book.rackLocation}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions under preview */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  const randomPresets = PRESET_CATEGORIES.flatMap(c => c.items);
                  const random = randomPresets[Math.floor(Math.random() * randomPresets.length)];
                  setPreviewUrl(random.url);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Acak Sampul
              </button>

              <button
                type="button"
                onClick={() => {
                  setPreviewUrl('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80');
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Default
              </button>
            </div>

            {/* Information snippet */}
            <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-left w-full text-[11px] text-slate-500 space-y-1 font-mono">
              <div>ISBN: {book.isbn}</div>
              <div>Kategori: {book.category}</div>
              <div>Lokasi Rak: {book.rackLocation}</div>
            </div>
          </div>

          {/* Right Column: Customization Sources (7 cols) */}
          <div className="md:col-span-7 flex flex-col space-y-4">
            {/* Tabs Selector */}
            <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('UPLOAD')}
                className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'UPLOAD'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Unggah File</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('GENERATOR')}
                className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'GENERATOR'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Desain Otomatis</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('PRESET')}
                className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'PRESET'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Katalog Pilihan</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('URL')}
                className={`flex-1 py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'URL'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Link className="w-3.5 h-3.5" />
                <span>Tautan URL</span>
              </button>
            </div>

            {/* Error Message */}
            {fileError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}

            {/* TAB 1: UPLOAD DARI PERANGKAT */}
            {activeTab === 'UPLOAD' && (
              <div className="space-y-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-indigo-50/30 dark:bg-indigo-950/20 hover:bg-indigo-50/60 transition group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                    {isProcessingFile ? (
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    ) : (
                      <Upload className="w-6 h-6" />
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Klik untuk Memilih File Sampul Buku
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                    Pilih gambar dari galeri HP, tablet, atau folder laptop Anda (Mendukung JPG, PNG, WebP hingga 5MB).
                  </p>
                  <div className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-xs flex items-center gap-2">
                    <FileImage className="w-4 h-4" /> Buka File Browser
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Kompresi Cerdas Otomatis:</strong> Gambar yang Anda unggah otomatis dioptimalkan agar ringan, responsif, dan langsung tersimpan secara permanen di database lokal browser tanpa perlu hosting eksternal.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: GENERATOR DESAIN OTOMATIS */}
            {activeTab === 'GENERATOR' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Pilih Tema Warna & Tekstur Sampul:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {GENERATOR_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setSelectedTheme(theme)}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                          selectedTheme.id === theme.id
                            ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/40'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <div 
                            className="w-4 h-4 rounded-full border border-white/40 shadow-xs"
                            style={{ background: `linear-gradient(135deg, ${theme.bg1}, ${theme.bg2})` }}
                          />
                          <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                            {theme.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 truncate">{theme.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                      Tipe Lambang / Ornamen:
                    </label>
                    <div className="flex gap-1.5">
                      {(['BOOK', 'QUILL', 'COMPASS'] as const).map((emb) => (
                        <button
                          key={emb}
                          type="button"
                          onClick={() => setEmblemType(emb)}
                          className={`flex-1 py-1.5 px-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                            emblemType === emb
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {emb === 'BOOK' ? 'Buku' : emb === 'QUILL' ? 'Pena' : 'Kompas'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                      Teks Tagline Tambahan:
                    </label>
                    <input
                      type="text"
                      value={customTagline}
                      onChange={(e) => setCustomTagline(e.target.value)}
                      placeholder="Contoh: EDISI RESMI PERPUSTAKAAN"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={generateBespokeCover}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 hover:from-indigo-700 hover:to-violet-800 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Hasilkan Desain Sampul Sekarang
                </button>
              </div>
            )}

            {/* TAB 3: KATALOG PILIHAN PRESET */}
            {activeTab === 'PRESET' && (
              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {PRESET_CATEGORIES.map((catGroup, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {catGroup.category}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {catGroup.items.length} opsi
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {catGroup.items.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          onClick={() => setPreviewUrl(item.url)}
                          className={`group/preset relative rounded-xl overflow-hidden border cursor-pointer transition-all ${
                            previewUrl === item.url
                              ? 'border-indigo-600 ring-2 ring-indigo-500 shadow-md scale-[1.02]'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="h-24 sm:h-28 overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={item.url}
                              alt={item.label}
                              className="w-full h-full object-cover group-hover/preset:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="p-1.5 bg-white dark:bg-slate-800 text-[10px] flex items-center justify-between">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {item.label}
                            </span>
                            {previewUrl === item.url && (
                              <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: URL GAMBAR */}
            {activeTab === 'URL' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Masukkan URL Tautan Gambar Eksternal:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Link className="w-3.5 h-3.5 text-indigo-600" />
                    Sumber Rekomendasi Bebas Lisensi:
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <li>Unsplash (https://unsplash.com)</li>
                    <li>Pexels & Pixabay</li>
                    <li>Wikimedia Commons Perpustakaan</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center gap-2 transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Simpan Sampul Kustom
          </button>
        </div>
      </div>
    </div>
  );
};
