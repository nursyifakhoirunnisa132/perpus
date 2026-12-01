import React from 'react';
import { Trash2, AlertOctagon, X, CheckSquare } from 'lucide-react';

interface BulkDeleteItem {
  id: string;
  title: string;
  subtitle?: string;
}

interface BulkDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedItems: BulkDeleteItem[];
  itemTypeLabel: string; // e.g. "Buku", "Transaksi Peminjaman", "Anggota", "Usulan Buku"
  isDeleting?: boolean;
}

export const BulkDeleteModal: React.FC<BulkDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  selectedItems,
  itemTypeLabel,
  isDeleting = false
}) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Hapus Massal (Multi-Delete)
                <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300 font-bold">
                  {selectedItems.length} {itemTypeLabel}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Konfirmasi penghapusan beberapa data terpilih sekaligus
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body & Selected Items Preview */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            <strong>Peringatan Penting:</strong> Anda akan menghapus <strong>{selectedItems.length}</strong> data {itemTypeLabel.toLowerCase()} secara bersamaan. Data yang terhapus tidak dapat dikembalikan lagi.
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
              Daftar {itemTypeLabel} yang Akan Dihapus ({selectedItems.length}):
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 max-h-52 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50 p-1">
              {selectedItems.map((item, index) => (
                <div key={item.id} className="p-2.5 flex items-start gap-2.5 hover:bg-white dark:hover:bg-slate-800/60 rounded-lg transition-colors">
                  <span className="text-[11px] font-mono text-slate-400 font-semibold w-5 text-right shrink-0 mt-0.5">
                    {index + 1}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Total: <strong>{selectedItems.length}</strong> data akan dihapus permanen
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-xl transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting || selectedItems.length === 0}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-sm shadow-rose-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isDeleting ? 'Menghapus...' : `Hapus ${selectedItems.length} Data Terpilih`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
