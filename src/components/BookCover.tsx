import React from 'react';
import { BookCategory } from '../types/index.ts';

interface BookCoverProps {
  title: string;
  author: string;
  category: BookCategory | string;
  coverUrl?: string;
  rackLocation?: string;
  isbn?: string;
  size?: 'sm' | 'md' | 'lg' | 'shelf';
  className?: string;
  showRibbon?: boolean;
}

// Category palette styling for procedural book covers
const CATEGORY_STYLES: Record<string, { bg: string; border: string; accent: string; foil: string; texture: string }> = {
  'Fiksi & Sastra': {
    bg: 'bg-[#5C241C]', // Deep Oxblood / Mahogany leather
    border: 'border-[#8A372A]',
    accent: 'text-amber-200',
    foil: 'text-[#E8C37B] border-[#D4AF37]/40',
    texture: 'from-amber-900/30 via-transparent to-black/40'
  },
  'Teknologi & Komputer': {
    bg: 'bg-[#182635]', // Midnight Slate Blue
    border: 'border-[#29425C]',
    accent: 'text-cyan-200',
    foil: 'text-[#7DD3FC] border-[#38BDF8]/40',
    texture: 'from-cyan-950/30 via-transparent to-black/50'
  },
  'Sains & Matematika': {
    bg: 'bg-[#1E3128]', // Deep Forest Mineral
    border: 'border-[#2F4D3F]',
    accent: 'text-emerald-200',
    foil: 'text-[#A7F3D0] border-[#34D399]/40',
    texture: 'from-emerald-950/30 via-transparent to-black/50'
  },
  'Bisnis & Ekonomi': {
    bg: 'bg-[#2B231D]', // Roasted Walnut & Gold
    border: 'border-[#4A3C32]',
    accent: 'text-amber-100',
    foil: 'text-[#FCD34D] border-[#F59E0B]/40',
    texture: 'from-amber-950/30 via-transparent to-black/40'
  },
  'Sejarah & Budaya': {
    bg: 'bg-[#3A2234]', // Antique Plum / Burgundy
    border: 'border-[#5A3551]',
    accent: 'text-rose-100',
    foil: 'text-[#FBCFE8] border-[#F472B6]/40',
    texture: 'from-purple-950/30 via-transparent to-black/50'
  },
  'Filosofi & Psikologi': {
    bg: 'bg-[#23252A]', // Deep Obsidian Ink
    border: 'border-[#383B43]',
    accent: 'text-stone-200',
    foil: 'text-[#E2E8F0] border-[#94A3B8]/40',
    texture: 'from-stone-800/30 via-transparent to-black/60'
  },
  'Pendidikan & Referensi': {
    bg: 'bg-[#1E293B]', // Classic Oxford Navy
    border: 'border-[#334155]',
    accent: 'text-indigo-100',
    foil: 'text-[#C7D2FE] border-[#818CF8]/40',
    texture: 'from-blue-950/30 via-transparent to-black/50'
  }
};

export const BookCover: React.FC<BookCoverProps> = ({
  title,
  author,
  category,
  coverUrl,
  rackLocation = 'RAK-01',
  isbn = '',
  size = 'md',
  className = '',
  showRibbon = true
}) => {
  const [hasImageError, setHasImageError] = React.useState(false);
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES['Fiksi & Sastra'];

  // Size mapping
  const sizeClasses = {
    sm: 'w-20 h-28 text-[9px]',
    md: 'w-28 sm:w-32 h-40 sm:h-46 text-[10px]',
    lg: 'w-48 sm:w-56 h-68 sm:h-80 text-xs',
    shelf: 'w-10 sm:w-11 h-44 sm:h-48 text-[9px]'
  }[size];

  // Dewey call number simulation
  const deweyCode = React.useMemo(() => {
    switch (category) {
      case 'Teknologi & Komputer': return '004.1';
      case 'Sains & Matematika': return '510.3';
      case 'Fiksi & Sastra': return '813.5';
      case 'Bisnis & Ekonomi': return '330.1';
      case 'Sejarah & Budaya': return '909.8';
      case 'Filosofi & Psikologi': return '150.2';
      default: return '370.1';
    }
  }, [category]);

  const authorInitials = React.useMemo(() => {
    const parts = author.trim().split(' ');
    const last = parts[parts.length - 1] || 'LIB';
    return last.substring(0, 4).toUpperCase();
  }, [author]);

  // Special Shelf Spine View (vertical standing spine on bookshelf)
  if (size === 'shelf') {
    return (
      <div 
        className={`relative ${sizeClasses} ${style.bg} rounded-t-sm shadow-md border-t border-r ${style.border} select-none flex flex-col justify-between py-2.5 px-1 overflow-hidden transition-all duration-300 hover:-translate-y-3 hover:shadow-xl cursor-pointer ${className}`}
        style={{
          boxShadow: 'inset 3px 0 5px rgba(0,0,0,0.5), inset -2px 0 3px rgba(255,255,255,0.1), 2px 4px 8px rgba(0,0,0,0.3)'
        }}
        title={`${title} - ${author}`}
      >
        {/* Top Gold Headband */}
        <div className="w-full h-1 bg-amber-500/40 rounded-xs mb-1" />

        {/* Vertical Title (Text runs vertically down the spine) */}
        <div className="flex-1 flex items-center justify-center overflow-hidden py-1">
          <span 
            className="font-serif font-bold text-[10px] tracking-wide text-amber-100/90 whitespace-nowrap truncate -rotate-90 origin-center max-w-[120px] drop-shadow-xs"
            style={{ textOrientation: 'mixed' }}
          >
            {title}
          </span>
        </div>

        {/* Bottom Spine Dewey Label (Authentic library sticker) */}
        <div className="bg-white/95 text-stone-900 rounded-[2px] p-0.5 text-[8px] font-mono font-bold leading-tight text-center shadow-xs border border-stone-300/80">
          <div>{deweyCode}</div>
          <div className="text-[7px] text-stone-600">{authorInitials}</div>
        </div>
      </div>
    );
  }

  const showImage = Boolean(coverUrl && !hasImageError);

  return (
    <div 
      className={`relative ${sizeClasses} rounded-r-md rounded-l-xs select-none overflow-hidden shrink-0 transition-transform duration-300 group/cover ${className}`}
      style={{
        boxShadow: '3px 6px 16px -2px rgba(0,0,0,0.35), 0 2px 6px rgba(0,0,0,0.2), inset 4px 0 7px rgba(0,0,0,0.5)'
      }}
    >
      {/* 3D Spine Crease Highlight & Left Hinged Shadow (Tactile Physical Book Spine) */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-3.5 z-20 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, rgba(0,0,0,0.6) 0%, rgba(255,255,255,0.15) 40%, rgba(0,0,0,0.45) 85%, transparent 100%)'
        }}
      />

      {/* Subtle Right Edge Paper Block Deckle */}
      <div 
        className="absolute right-0 top-0 bottom-0 w-1 z-20 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 70%, rgba(0,0,0,0.4) 100%)'
        }}
      />

      {/* Hanging Silk Ribbon Bookmark (Pita Pembatas Buku) */}
      {showRibbon && (
        <div 
          className="absolute -top-0.5 right-3 w-2.5 h-6 z-25 pointer-events-none shadow-sm"
          style={{
            background: 'linear-gradient(180deg, #B45309 0%, #D97706 70%, #92400E 100%)',
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 50% 80%, 0% 100%)'
          }}
        />
      )}

      {/* Content Rendering: Custom Image OR Handcrafted Leatherette Cover */}
      {showImage ? (
        <div className="relative w-full h-full">
          <img 
            src={coverUrl} 
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover/cover:scale-105"
            onError={() => setHasImageError(true)}
            referrerPolicy="no-referrer"
          />
          {/* Subtle textured overlay over image to unify book jacket look */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10 z-10 pointer-events-none" />
          
          {/* Bottom Title on Image */}
          <div className="absolute bottom-2 left-3 right-2 z-15 pointer-events-none">
            <p className="font-serif font-bold text-white leading-tight drop-shadow-md line-clamp-2 text-[10px] sm:text-xs">
              {title}
            </p>
            <p className="text-[9px] text-stone-300 font-sans truncate drop-shadow-xs mt-0.5">
              {author}
            </p>
          </div>
        </div>
      ) : (
        /* Bespoke Handcrafted Foil-Stamped Archival Cover */
        <div className={`w-full h-full ${style.bg} p-2.5 flex flex-col justify-between relative`}>
          {/* Leatherette & Foil Gradient texture */}
          <div className={`absolute inset-0 bg-gradient-to-br ${style.texture} pointer-events-none`} />

          {/* Ornamental Archival Gold Inset Border */}
          <div className={`absolute inset-1.5 border rounded-xs ${style.foil} pointer-events-none`} />

          {/* Top Category Header */}
          <div className="relative z-10 pt-1 pl-1">
            <span className="text-[8px] font-sans font-bold tracking-widest uppercase text-amber-200/80 block truncate">
              {category}
            </span>
          </div>

          {/* Center Title & Author (Embossed Foil Typography) */}
          <div className="relative z-10 text-center px-1 my-auto space-y-1">
            <h4 className="font-serif font-bold text-amber-100 leading-snug line-clamp-3 drop-shadow-sm text-[11px] sm:text-xs tracking-tight">
              {title}
            </h4>
            <div className="w-6 h-px bg-amber-400/50 mx-auto" />
            <p className="text-[9px] font-sans font-medium text-amber-200/90 truncate italic">
              {author}
            </p>
          </div>

          {/* Bottom Call Number Sticker (Official Library Tag) */}
          <div className="relative z-10 flex items-center justify-between text-[8px] font-mono text-amber-200/70 pt-1">
            <span className="px-1 py-0.5 bg-black/40 rounded-xs border border-amber-500/30 text-amber-200">
              {deweyCode}
            </span>
            <span className="truncate max-w-[60px] text-stone-300">
              {rackLocation}
            </span>
          </div>
        </div>
      )}

      {/* Library Spine Call Number Tag on Bottom Left Corner */}
      <div className="absolute bottom-1.5 left-2 z-20 pointer-events-none">
        <div className="bg-stone-900/90 text-amber-200 border border-stone-700/80 px-1 py-0.2 rounded-xs font-mono text-[7px] tracking-tighter backdrop-blur-xs font-bold">
          {deweyCode}
        </div>
      </div>
    </div>
  );
};
