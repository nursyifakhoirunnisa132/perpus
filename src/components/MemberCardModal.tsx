import React from 'react';
import { Member } from '../types/index.ts';
import { maskIdentity, decryptSensitiveData } from '../utils/crypto.ts';
import { X, ShieldCheck, Printer, CheckCircle, QrCode } from 'lucide-react';

interface MemberCardModalProps {
  member: Member | null;
  isOpen: boolean;
  isAdmin: boolean;
  onClose: () => void;
}

export const MemberCardModal: React.FC<MemberCardModalProps> = ({
  member,
  isOpen,
  isAdmin,
  onClose
}) => {
  if (!isOpen || !member) return null;

  const decryptedNIK = isAdmin ? decryptSensitiveData(member.encryptedIdentity) : maskIdentity(member.encryptedIdentity);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 rounded-2xl max-w-lg w-full border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-950/30">
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm font-bold text-stone-900 dark:text-white">
              Kartu Anggota Perpustakaan Resmi
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
              AKTIF
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tactile Plastic ID Card Canvas */}
        <div className="p-6">
          <div 
            className="relative rounded-2xl overflow-hidden p-6 text-stone-900 border border-stone-300 shadow-xl select-none"
            style={{
              background: 'linear-gradient(135deg, #FDFBF7 0%, #F5EFEB 50%, #E8DFD8 100%)',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15), inset 0 1px 2px rgba(255,255,255,0.8)'
            }}
          >
            {/* Hologram / Security Chip Emulation */}
            <div className="flex items-start justify-between border-b border-stone-300/80 pb-3">
              <div className="space-y-0.5">
                <span className="text-[9px] uppercase tracking-widest text-stone-500 font-sans font-semibold block">
                  REPUBLIK INDONESIA · SISTEM ARSIP
                </span>
                <h4 className="font-serif text-base font-bold text-stone-900 tracking-tight">
                  PERPUSTAKAAN DIGITAL RESMI
                </h4>
              </div>

              {/* Gold Security Chip Graphic */}
              <div 
                className="w-10 h-8 rounded-md border border-amber-500/60 shadow-inner flex flex-col justify-between p-1 shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #FBBF24 0%, #D97706 50%, #B45309 100%)'
                }}
                title="Smart Chip AES-256"
              >
                <div className="h-0.5 w-full bg-amber-900/30 rounded-xs" />
                <div className="flex justify-between">
                  <div className="w-1.5 h-3 bg-amber-900/30 rounded-xs" />
                  <div className="w-1.5 h-3 bg-amber-900/30 rounded-xs" />
                </div>
                <div className="h-0.5 w-full bg-amber-900/30 rounded-xs" />
              </div>
            </div>

            {/* Member Details & Portrait */}
            <div className="py-4 flex gap-4 items-center">
              {/* Photo Avatar */}
              <div className="w-20 h-24 rounded-lg overflow-hidden border-2 border-stone-400/80 shadow-md bg-stone-200 shrink-0 relative">
                <img
                  src={`https://api.dicebear.com/7.x/micah/svg?seed=${encodeURIComponent(member.fullName)}`}
                  alt={member.fullName}
                  className="w-full h-full object-cover grayscale contrast-125"
                />
                <div className="absolute bottom-0 inset-x-0 bg-stone-900/70 text-white text-[7px] text-center font-mono py-0.5">
                  RESMI
                </div>
              </div>

              <div className="space-y-1.5 flex-1 min-w-0 text-xs">
                <div>
                  <span className="text-[9px] text-stone-500 uppercase tracking-wider block">
                    Nama Anggota
                  </span>
                  <p className="font-serif font-bold text-sm text-stone-900 truncate">
                    {member.fullName}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[9px] text-stone-500 block">Nomor ID:</span>
                    <strong className="font-mono text-stone-900">{member.memberCode}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-stone-500 block">Tgl Bergabung:</span>
                    <span className="font-mono text-stone-700">{member.joinedDate}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] text-stone-500 block">Identitas KTP/NIK (AES-256):</span>
                  <span className="font-mono text-[10px] text-stone-800 bg-stone-200/70 px-1.5 py-0.5 rounded">
                    {decryptedNIK}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Barcode Strip (Simulated Authentic Barcode) */}
            <div className="border-t border-stone-300/80 pt-3 flex items-end justify-between">
              <div>
                <div className="flex gap-0.5 h-6 items-end">
                  {[3,1,4,2,1,5,2,3,1,4,2,3,5,1,2,4,3,1,2,4,1,3,2,5,1,3].map((w, i) => (
                    <div 
                      key={i} 
                      className="bg-stone-900" 
                      style={{ width: `${w * 1.5}px`, height: '100%' }} 
                    />
                  ))}
                </div>
                <div className="font-mono text-[9px] text-stone-600 tracking-widest mt-0.5">
                  *{member.memberCode}*
                </div>
              </div>

              <div className="text-right">
                <span className="text-[8px] text-stone-500 font-mono block">
                  STATUS KEANGGOTAAN
                </span>
                <span className="text-[10px] font-bold text-emerald-800 font-serif">
                  BERLAKU NASIONAL
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/50 flex items-center justify-between text-xs">
          <span className="text-stone-500 text-[11px]">
            Total Buku Pernah Dipinjam: <strong className="text-stone-800 dark:text-stone-200">{member.totalBorrowed} buku</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 font-medium transition cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Kartu</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-medium transition cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
