import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types/index.ts';
import { INITIAL_USERS } from '../utils/initialData.ts';
import { generateJWT, decodeJWT } from '../utils/crypto.ts';
import { 
  KeyRound, 
  X, 
  Shield, 
  Check, 
  Lock, 
  Code2, 
  LogOut, 
  UserCheck, 
  Edit3, 
  UserPlus, 
  Trash2, 
  Sparkles, 
  Camera, 
  Save,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Building,
  Briefcase,
  Phone,
  Link,
  CheckCircle2
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  currentUser: User | null;
  onClose: () => void;
  onLogin: (user: User) => void;
  onLogout: () => void;
  initialMode?: 'LOGIN' | 'CUSTOM_NAME';
}

const PRESET_REALISTIC_AVATARS = [
  { label: 'Pria Profesional', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { label: 'Wanita Profesional', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80' },
  { label: 'Pria Kreatif', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { label: 'Wanita Ceria', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80' },
  { label: 'Akademisi Pria', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
  { label: 'Pustakawan Wanita', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80' },
  { label: 'Mahasiswa Muda', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80' },
  { label: 'Pustakawan Senior', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80' }
];

const PRESET_ILLUSTRATED_AVATARS = [
  { label: 'Kartun Notion', url: 'https://api.dicebear.com/7.x/notionists/svg?seed=Malfan' },
  { label: 'Avatar Bottts', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=PustakaAdmin' },
  { label: 'Petualang Buku', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=BookLover' },
  { label: 'Karakter Ceria', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LibraryHero' },
  { label: 'Pixel Reader', url: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Reader' },
  { label: 'Miniavs Cerdas', url: 'https://api.dicebear.com/7.x/miniavs/svg?seed=Pustaka' }
];

// Generate an SVG monogram avatar based on user initials and background color
const generateInitialAvatar = (name: string, bgGradient: string = '#6366f1') => {
  const words = (name.trim() || 'User').split(/\s+/).filter(Boolean);
  const initials = words.length >= 2 
    ? (words[0][0] + words[1][0]).toUpperCase() 
    : (words[0]?.slice(0, 2) || 'PD').toUpperCase();
    
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" rx="100" fill="${bgGradient}"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="76" font-weight="700" letter-spacing="1">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const MONOGRAM_COLORS = [
  { label: 'Indigo', color: '#4f46e5' },
  { label: 'Emerald', color: '#059669' },
  { label: 'Violet', color: '#7c3aed' },
  { label: 'Rose', color: '#e11d48' },
  { label: 'Amber', color: '#d97706' },
  { label: 'Ocean', color: '#0284c7' }
];

export const AuthModal: React.FC<Props> = ({ 
  isOpen, 
  currentUser, 
  onClose, 
  onLogin, 
  onLogout,
  initialMode = 'LOGIN'
}) => {
  const [activeTab, setActiveTab] = useState<'LOGIN' | 'CUSTOM_NAME' | 'JWT_INSPECT'>('LOGIN');
  const [avatarCategory, setAvatarCategory] = useState<'REALISTIC' | 'ILLUSTRATION' | 'MONOGRAM'>('REALISTIC');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Custom users saved in localStorage
  const [customUsers, setCustomUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('pustaka_custom_users');
    return saved ? JSON.parse(saved) : [];
  });

  // State for Custom Name & Profile Form
  const [customFullName, setCustomFullName] = useState('');
  const [customUsername, setCustomUsername] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customBio, setCustomBio] = useState('');
  const [customInstitution, setCustomInstitution] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customRole, setCustomRole] = useState<UserRole>('admin');
  const [customAvatarUrl, setCustomAvatarUrl] = useState(PRESET_REALISTIC_AVATARS[0].url);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Sync initial mode
  useEffect(() => {
    if (isOpen) {
      setUploadError(null);
      if (initialMode === 'CUSTOM_NAME') {
        setActiveTab('CUSTOM_NAME');
        if (currentUser) {
          setCustomFullName(currentUser.fullName);
          setCustomUsername(currentUser.username);
          setCustomEmail(currentUser.email);
          setCustomBio(currentUser.bio || '');
          setCustomInstitution(currentUser.institution || '');
          setCustomPhone(currentUser.phone || '');
          setCustomRole(currentUser.role);
          setCustomAvatarUrl(currentUser.avatarUrl || PRESET_REALISTIC_AVATARS[0].url);
          setEditingUserId(currentUser.id);
        }
      } else {
        setActiveTab('LOGIN');
      }
    }
  }, [isOpen, initialMode, currentUser]);

  // Save custom users to localStorage
  const saveCustomUsers = (users: User[]) => {
    setCustomUsers(users);
    localStorage.setItem('pustaka_custom_users', JSON.stringify(users));
  };

  if (!isOpen) return null;

  const currentToken = currentUser?.token || (currentUser ? generateJWT({
    sub: currentUser.id,
    name: currentUser.fullName,
    username: currentUser.username,
    role: currentUser.role,
    email: currentUser.email
  }) : '');

  const decoded = currentToken ? decodeJWT(currentToken) : null;

  const handleSelectUser = (user: User) => {
    const token = generateJWT({
      sub: user.id,
      name: user.fullName,
      username: user.username,
      role: user.role,
      email: user.email
    });
    onLogin({ ...user, token });
    onClose();
  };

  const handleStartEditUser = (user: User, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCustomFullName(user.fullName);
    setCustomUsername(user.username);
    setCustomEmail(user.email);
    setCustomBio(user.bio || '');
    setCustomInstitution(user.institution || '');
    setCustomPhone(user.phone || '');
    setCustomRole(user.role);
    setCustomAvatarUrl(user.avatarUrl || PRESET_REALISTIC_AVATARS[0].url);
    setEditingUserId(user.id);
    setActiveTab('CUSTOM_NAME');
  };

  const handleStartCreateCustom = () => {
    setCustomFullName('');
    setCustomUsername('');
    setCustomEmail('');
    setCustomBio('');
    setCustomInstitution('');
    setCustomPhone('');
    setCustomRole('admin');
    setCustomAvatarUrl(PRESET_REALISTIC_AVATARS[0].url);
    setEditingUserId(null);
    setActiveTab('CUSTOM_NAME');
  };

  const handleDeleteCustomUser = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Hapus profil akun kustom ini?')) {
      const updated = customUsers.filter(u => u.id !== id);
      saveCustomUsers(updated);
      if (currentUser?.id === id) {
        // Fallback to first demo user
        handleSelectUser(INITIAL_USERS[0]);
      }
    }
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Harap pilih file gambar (JPG, PNG, WebP, GIF)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Ukuran gambar maksimal 5MB');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Gagal membaca file gambar.');
    };
    reader.readAsDataURL(file);
  };

  const handleApplyMonogram = (colorHex: string) => {
    const monogramDataUri = generateInitialAvatar(customFullName || 'Pustaka', colorHex);
    setCustomAvatarUrl(monogramDataUri);
  };

  const handleSubmitCustomProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFullName.trim()) {
      alert('Nama lengkap tidak boleh kosong!');
      return;
    }

    const cleanUsername = (customUsername.trim() || customFullName.toLowerCase().replace(/[^a-z0-9]/g, '_')).slice(0, 30);
    const cleanEmail = customEmail.trim() || `${cleanUsername}@pustakadigital.id`;

    if (editingUserId) {
      // Editing existing user
      const updatedUser: User = {
        id: editingUserId,
        fullName: customFullName.trim(),
        username: cleanUsername,
        email: cleanEmail,
        bio: customBio.trim(),
        institution: customInstitution.trim(),
        phone: customPhone.trim(),
        role: customRole,
        avatarUrl: customAvatarUrl,
        isCustom: true
      };

      // If it was in customUsers, update it there
      const existingInCustom = customUsers.some(u => u.id === editingUserId);
      if (existingInCustom) {
        saveCustomUsers(customUsers.map(u => u.id === editingUserId ? updatedUser : u));
      } else {
        // If it was a demo user being customized, save as custom
        saveCustomUsers([updatedUser, ...customUsers.filter(u => u.id !== editingUserId)]);
      }

      const token = generateJWT({
        sub: updatedUser.id,
        name: updatedUser.fullName,
        username: updatedUser.username,
        role: updatedUser.role,
        email: updatedUser.email
      });

      onLogin({ ...updatedUser, token });
    } else {
      // Creating new custom user
      const newId = `usr-custom-${Date.now().toString(36)}`;
      const newUser: User = {
        id: newId,
        fullName: customFullName.trim(),
        username: cleanUsername,
        email: cleanEmail,
        bio: customBio.trim(),
        institution: customInstitution.trim(),
        phone: customPhone.trim(),
        role: customRole,
        avatarUrl: customAvatarUrl,
        isCustom: true
      };

      saveCustomUsers([newUser, ...customUsers]);

      const token = generateJWT({
        sub: newUser.id,
        name: newUser.fullName,
        username: newUser.username,
        role: newUser.role,
        email: newUser.email
      });

      onLogin({ ...newUser, token });
    }

    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Manajemen Profil & Autentikasi
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/60 text-violet-700 dark:text-violet-300 font-semibold">
                  JWT HS256
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah foto profil, nama kustom, jabatan, atau pilih akun pengguna demo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 px-5 sm:px-6 pt-3 gap-4 text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveTab('LOGIN')}
            className={`pb-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'LOGIN'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <UserCheck className="w-4 h-4" /> Daftar Akun
          </button>

          <button
            onClick={() => {
              if (currentUser) {
                handleStartEditUser(currentUser);
              } else {
                handleStartCreateCustom();
              }
            }}
            className={`pb-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'CUSTOM_NAME'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Edit3 className="w-4 h-4 text-amber-500" />
            <span>Ganti Profil Kustom</span>
            {currentUser?.isCustom && (
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300 font-bold">
                Aktif
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('JWT_INSPECT')}
            className={`pb-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'JWT_INSPECT'
                ? 'border-violet-600 text-violet-600 dark:text-violet-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Code2 className="w-4 h-4" /> Debugger JWT
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {/* TAB 1: LIST AKUN */}
          {activeTab === 'LOGIN' && (
            <div className="space-y-4">
              {/* Active User Card with Edit Button */}
              {currentUser && (
                <div className="p-4 rounded-xl bg-violet-50/70 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={currentUser.avatarUrl || PRESET_REALISTIC_AVATARS[0].url}
                      alt={currentUser.fullName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-violet-400 shrink-0 shadow-xs"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {currentUser.fullName}
                        </p>
                        {currentUser.isCustom && (
                          <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                            Kustom
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        @{currentUser.username} • Role: <span className="uppercase font-semibold text-violet-600 dark:text-violet-400">{currentUser.role}</span>
                      </p>
                      {currentUser.bio && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                          {currentUser.bio} {currentUser.institution ? `• ${currentUser.institution}` : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleStartEditUser(currentUser)}
                      title="Ganti Foto & Data Profil Ini"
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer shadow-2xs"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-500" />
                      <span>Ganti Profil</span>
                    </button>
                    <button
                      onClick={() => {
                        onLogout();
                        onClose();
                      }}
                      title="Keluar dari Sesi"
                      className="p-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 text-xs transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Custom Accounts Section (if any) */}
              {customUsers.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Akun Profil Kustom Buatan Anda:
                    </label>
                    <span className="text-[10px] text-slate-400">{customUsers.length} akun tersimpan</span>
                  </div>
                  <div className="space-y-2">
                    {customUsers.map((user) => {
                      const isCurrent = currentUser?.id === user.id;
                      return (
                        <div
                          key={user.id}
                          onClick={() => handleSelectUser(user)}
                          className={`cursor-pointer p-3 rounded-xl border transition flex items-center justify-between group ${
                            isCurrent
                              ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 ring-1 ring-amber-400'
                              : 'border-slate-200 dark:border-slate-800 hover:border-amber-300 hover:bg-amber-50/30 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={user.avatarUrl || PRESET_REALISTIC_AVATARS[0].url}
                              alt={user.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-amber-300 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {user.fullName}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                                @{user.username} • {user.role === 'admin' ? 'Admin' : user.role === 'librarian' ? 'Pustakawan' : 'Anggota'} {user.bio ? `• ${user.bio}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => handleStartEditUser(user, e)}
                              title="Edit Foto & Profil Kustom"
                              className="p-1 rounded text-slate-400 hover:text-amber-600 hover:bg-amber-100 transition cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCustomUser(user.id, e)}
                              title="Hapus Akun Kustom"
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                              {isCurrent ? 'Aktif' : 'Pilih'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Demo Accounts List */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Pilih Akun Demo Default (1-Klik Autentikasi):
                </label>
                <div className="space-y-2">
                  {INITIAL_USERS.map((user) => {
                    const isCurrent = currentUser?.id === user.id;
                    return (
                      <div
                        key={user.id}
                        onClick={() => handleSelectUser(user)}
                        className={`cursor-pointer p-3 rounded-xl border transition flex items-center justify-between ${
                          isCurrent
                            ? 'border-violet-600 bg-violet-50/50 dark:bg-violet-950/20 ring-1 ring-violet-500'
                            : 'border-slate-200 dark:border-slate-800 hover:border-violet-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={user.avatarUrl}
                            alt={user.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {user.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                              @{user.username} • {user.role === 'admin' ? 'Akses Penuh (Admin)' : user.role === 'librarian' ? 'Pustakawan Sirkulasi' : 'Anggota Pembaca'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleStartEditUser(user, e)}
                            title="Ganti Foto & Profil Ini"
                            className="p-1 rounded text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                            user.role === 'admin' 
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300'
                              : user.role === 'librarian'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
                          }`}>
                            {isCurrent ? 'Aktif' : 'Pilih Masuk'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Big CTA to Add/Customize Profile */}
              <button
                type="button"
                onClick={handleStartCreateCustom}
                className="w-full py-3 px-4 rounded-xl border border-dashed border-violet-300 dark:border-violet-700 hover:border-violet-500 bg-violet-50/50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-300 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer hover:bg-violet-50"
              >
                <UserPlus className="w-4 h-4 text-violet-600" />
                <span>+ Buat Profil Pengguna Kustom Baru (Foto & Nama Sendiri)</span>
              </button>
            </div>
          )}

          {/* TAB 2: GANTI PROFIL KUSTOM (FOTO, NAMA, JABATAN, DSB) */}
          {activeTab === 'CUSTOM_NAME' && (
            <form onSubmit={handleSubmitCustomProfile} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 text-xs text-violet-900 dark:text-violet-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">
                    {editingUserId ? 'Ubah Profil & Foto Kustom' : 'Buat Profil Pengguna Kustom Baru'}
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Anda dapat mengunggah foto sendiri dari perangkat, memilih karakter ilustrasi, membuat monogram inisial, dan mengubah nama lengkap beserta jabatan.
                  </p>
                </div>
              </div>

              {/* SECTION: FOTO PROFIL KUSTOM */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 space-y-3.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-violet-600" />
                    Foto Profil Kustom:
                  </label>
                  <span className="text-[10px] text-slate-400">File lokal, Preset, atau Inisial</span>
                </div>

                {/* Avatar Preview & Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  {/* Avatar circle with click to upload */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    title="Klik untuk memilih foto dari galeri / komputer"
                    className="relative group cursor-pointer w-20 h-20 rounded-full overflow-hidden border-3 border-violet-500 shadow-md shrink-0 select-none"
                  >
                    <img
                      src={customAvatarUrl || PRESET_REALISTIC_AVATARS[0].url}
                      alt="Preview Avatar"
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = PRESET_REALISTIC_AVATARS[0].url;
                      }}
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity">
                      <Camera className="w-5 h-5 mb-0.5" />
                      <span className="text-[9px] font-bold">Ubah Foto</span>
                    </div>
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {/* Hidden File Input */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />

                      {/* Primary Upload Button */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Unggah Foto dari Perangkat</span>
                      </button>

                      {/* Reset Button */}
                      <button
                        type="button"
                        onClick={() => setCustomAvatarUrl(PRESET_REALISTIC_AVATARS[0].url)}
                        title="Kembalikan ke foto default"
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs transition cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>

                    {/* URL Input */}
                    <div className="relative">
                      <Link className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        placeholder="Atau tempel URL gambar langsung (https://...)"
                        value={customAvatarUrl.startsWith('data:') ? '' : customAvatarUrl}
                        onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                      />
                    </div>

                    {uploadError && (
                      <p className="text-[11px] text-rose-600 font-semibold">{uploadError}</p>
                    )}
                  </div>
                </div>

                {/* Avatar Source Switcher: Realistis vs Ilustrasi vs Monogram */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Pilihan Galeri Avatar Cepat:
                    </span>
                    <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setAvatarCategory('REALISTIC')}
                        className={`px-2 py-0.5 rounded transition ${
                          avatarCategory === 'REALISTIC'
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Foto Orang
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarCategory('ILLUSTRATION')}
                        className={`px-2 py-0.5 rounded transition ${
                          avatarCategory === 'ILLUSTRATION'
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Ilustrasi 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => setAvatarCategory('MONOGRAM')}
                        className={`px-2 py-0.5 rounded transition ${
                          avatarCategory === 'MONOGRAM'
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Inisial Monogram
                      </button>
                    </div>
                  </div>

                  {/* 1. Realistic Photos Grid */}
                  {avatarCategory === 'REALISTIC' && (
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {PRESET_REALISTIC_AVATARS.map((av, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCustomAvatarUrl(av.url)}
                          title={av.label}
                          className={`relative rounded-xl overflow-hidden border-2 transition cursor-pointer aspect-square ${
                            customAvatarUrl === av.url
                              ? 'border-violet-600 ring-2 ring-violet-400 scale-105 shadow-sm'
                              : 'border-slate-200 dark:border-slate-700 hover:border-violet-300'
                          }`}
                        >
                          <img src={av.url} alt={av.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 2. Illustrated Avatars Grid */}
                  {avatarCategory === 'ILLUSTRATION' && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {PRESET_ILLUSTRATED_AVATARS.map((av, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCustomAvatarUrl(av.url)}
                          title={av.label}
                          className={`relative rounded-xl p-1 bg-white dark:bg-slate-800 border-2 transition cursor-pointer aspect-square flex items-center justify-center ${
                            customAvatarUrl === av.url
                              ? 'border-violet-600 ring-2 ring-violet-400 scale-105 shadow-sm'
                              : 'border-slate-200 dark:border-slate-700 hover:border-violet-300'
                          }`}
                        >
                          <img src={av.url} alt={av.label} className="w-full h-full object-contain" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 3. Monogram generator buttons */}
                  {avatarCategory === 'MONOGRAM' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-slate-500">
                        Buat avatar inisial otomatis dari nama <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">"{customFullName || 'Pustaka'}"</span>:
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {MONOGRAM_COLORS.map((item, idx) => {
                          const previewUri = generateInitialAvatar(customFullName || 'PD', item.color);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleApplyMonogram(item.color)}
                              className="p-1 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 flex flex-col items-center gap-1 bg-white dark:bg-slate-800 transition cursor-pointer group"
                            >
                              <img src={previewUri} alt={item.label} className="w-10 h-10 rounded-full" />
                              <span className="text-[10px] text-slate-500 group-hover:text-violet-600 font-medium">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION: DATA INFORMASI PROFIL */}
              <div className="space-y-3.5">
                {/* Nama Lengkap Custom Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Lengkap Profil <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Malfan Ali, S.Kom / Drs. Budi Santoso"
                    value={customFullName}
                    onChange={(e) => setCustomFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                {/* Jabatan & Instansi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      Jabatan / Gelar Kustom
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Kepala Perpustakaan"
                      value={customBio}
                      onChange={(e) => setCustomBio(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      Instansi / Unit Kerja
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Perpustakaan Daerah"
                      value={customInstitution}
                      onChange={(e) => setCustomInstitution(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Username Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Username Sistem
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: malfan_admin"
                      value={customUsername}
                      onChange={(e) => setCustomUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  {/* Role / Hak Akses Select */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Peran / Hak Akses
                    </label>
                    <select
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium"
                    >
                      <option value="admin">Admin (Akses Penuh Seluruh Sistem)</option>
                      <option value="librarian">Pustakawan (Kelola Buku & Sirkulasi)</option>
                      <option value="member">Anggota (Membaca & Meminjam Buku)</option>
                    </select>
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Akun
                    </label>
                    <input
                      type="email"
                      placeholder="nama@perpustakaan.id"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      Nomor Telepon / WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="0812-xxxx-xxxx"
                      value={customPhone}
                      onChange={(e) => setCustomPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('LOGIN')}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Batal / Kembali
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingUserId ? 'Simpan Perubahan Profil' : 'Buat Profil & Masuk'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: DEBUGGER JWT */}
          {activeTab === 'JWT_INSPECT' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Raw Bearer Token (Base64Url):
                </label>
                <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-[11px] break-all select-all border border-slate-800">
                  {currentToken || 'Tidak ada token aktif'}
                </div>
              </div>

              {decoded && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                      <span className="text-slate-500">Subject (ID):</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{decoded.header?.sub || currentUser?.id}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                      <span className="text-slate-500">Nama Lengkap:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{currentUser?.fullName}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                      <span className="text-slate-500">Hak Akses (Role):</span>
                      <span className="font-mono uppercase font-bold text-violet-600 dark:text-violet-400">{currentUser?.role}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Algoritma:</span>
                      <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">HMAC-SHA256 (RFC 7519 Standard)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
