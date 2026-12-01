import React, { useState, useEffect } from 'react';
import { Member } from '../types/index.ts';
import { User, X, Check, Lock, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { encryptSensitiveData, decryptSensitiveData } from '../utils/crypto.ts';

interface Props {
  member?: Member | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (memberData: Omit<Member, 'id' | 'joinedDate' | 'totalBorrowed'> & { id?: string }) => void;
}

export const MemberModal: React.FC<Props> = ({ member, isOpen, onClose, onSave }) => {
  const [memberCode, setMemberCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [plainIdentity, setPlainIdentity] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<'AKTIF' | 'NONAKTIF' | 'SUSPENDED'>('AKTIF');

  useEffect(() => {
    if (member) {
      setMemberCode(member.memberCode);
      setFullName(member.fullName);
      setEmail(member.email);
      setPhone(member.phone);
      setPlainIdentity(decryptSensitiveData(member.encryptedIdentity));
      setAddress(member.address);
      setStatus(member.status);
    } else {
      const randomCode = `LIB-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      setMemberCode(randomCode);
      setFullName('');
      setEmail('');
      setPhone('');
      setPlainIdentity('');
      setAddress('');
      setStatus('AKTIF');
    }
  }, [member, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      alert('Nama lengkap dan email anggota wajib diisi!');
      return;
    }

    const encrypted = encryptSensitiveData(plainIdentity.trim() || '3201010000000000');

    onSave({
      id: member?.id,
      memberCode,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || '0812-0000-0000',
      encryptedIdentity: encrypted,
      address: address.trim(),
      status
    });
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          {/* Header with Quick Save Button */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                  {member ? 'Edit Data Anggota' : 'Daftarkan Anggota Baru'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {member ? 'Perbarui informasi profil dan keanggotaan' : 'Registrasi anggota baru'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-emerald-600/25 flex items-center gap-1.5 transition cursor-pointer"
                title="Simpan data anggota"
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

          {/* Form Body - Scrollable */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ID / Nomor Anggota
              </label>
              <input
                type="text"
                readOnly
                value={memberCode}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 text-xs font-mono font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Status Keanggotaan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              >
                <option value="AKTIF">🟢 AKTIF</option>
                <option value="NONAKTIF">⚪ NONAKTIF</option>
                <option value="SUSPENDED">🔴 DITANGGUHKAN</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nama Lengkap Anggota <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Muhammad Farhan"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Nomor Telepon / WA
              </label>
              <input
                type="text"
                placeholder="0812-xxxx-xxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Sensitive Identity Data with AES-256 Encryption */}
          <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                NIK / No. KTP (Data Sensitif Terenkripsi)
              </label>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" /> AES-256 GCM
              </span>
            </div>
            <input
              type="text"
              maxLength={16}
              placeholder="16 Digit NIK Kependudukan"
              value={plainIdentity}
              onChange={(e) => setPlainIdentity(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <p className="text-[11px] text-amber-700 dark:text-amber-400/90 leading-tight">
              Data NIK otomatis dienkripsi dengan standar AES-256 sebelum disimpan ke dalam sistem. Hanya pengguna berwenang yang dapat melihat data terdekripsi.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" /> Alamat Domisili
            </label>
            <textarea
              rows={2}
              placeholder="Alamat lengkap tempat tinggal anggota..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          </div>

          {/* Footer Buttons (Always Sticky / Fixed at Bottom) */}
          <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-50/95 dark:bg-slate-950/80 backdrop-blur z-10">
            <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Data tersimpan dengan enkripsi otomatis</span>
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
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-sm font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition cursor-pointer ring-2 ring-emerald-500/20"
              >
                <Check className="w-4 h-4" />
                <span>{member ? 'Simpan Data Anggota' : 'Daftarkan Anggota'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
