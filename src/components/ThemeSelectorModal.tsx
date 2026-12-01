import React, { useEffect } from 'react';
import { THEMES_LIST } from '../utils/initialData.ts';
import { ThemeId } from '../types/index.ts';
import { Palette, Check, Sparkles, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  currentTheme: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<Props> = ({ isOpen, currentTheme, onSelectTheme, onClose }) => {
  // Listen for Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 rounded-2xl max-w-2xl w-full border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-white flex items-center gap-2">
                Pilihan Suasana & Template UI/UX
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-bold">
                  5 Karakter
                </span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Pilih karakter visual perpustakaan: kuratorial, akademik Oxford, botani alami, nordik minimal, atau obsidian malam.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-6 overflow-y-auto space-y-4">
          {THEMES_LIST.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <div
                key={theme.id}
                onClick={() => onSelectTheme(theme.id)}
                className={`group cursor-pointer rounded-xl border p-4.5 transition-all duration-200 flex items-start gap-4 ${
                  isSelected
                    ? 'border-amber-700 bg-amber-50/60 dark:bg-amber-950/30 shadow-sm ring-1 ring-amber-600'
                    : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 hover:bg-stone-50/60 dark:hover:bg-stone-800/40'
                }`}
              >
                {/* Visual color swatches */}
                <div className="flex flex-col gap-1.5 shrink-0 pt-0.5">
                  <div className="flex gap-1.5 p-1 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700">
                    {theme.previewColors.map((col, idx) => (
                      <span
                        key={idx}
                        className="w-4.5 h-6 rounded-md shadow-xs border border-black/10"
                        style={{ backgroundColor: col }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-center font-mono text-stone-400">
                    Palet Warna
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                      {theme.name}
                    </h3>
                    <span className="text-xs text-stone-500 dark:text-stone-400 font-sans">
                      · {theme.tagline}
                    </span>
                    {isSelected && (
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full">
                        <Check className="w-3.5 h-3.5" /> Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
                    {theme.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 dark:bg-stone-950/50 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Tema disimpan otomatis ke preferensi sesi Anda.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold text-xs hover:opacity-90 transition cursor-pointer shadow-sm"
          >
            Tutup & Terapkan
          </button>
        </div>
      </div>
    </div>
  );
};
