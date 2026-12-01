# PustakaDigital — Sistem Perpustakaan Sekolah Modern

Aplikasi web manajemen perpustakaan sekolah berbasis React, TypeScript, Tailwind CSS, dan Vite. Mendukung tampilan Landing Page, multi-role (**Admin**, **Murid**, **Kepala Sekolah**), katalog buku, sirkulasi peminjaman & pengembalian, booking buku, usulan pengadaan, kartu anggota digital, dan ekspor laporan Excel.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

## Build Produksi

```bash
npm run build
```

Output build tersimpan di folder `dist/`.

## Cara Host di GitHub & GitHub Pages

Proyek ini sudah dilengkapi workflow GitHub Actions di `.github/workflows/deploy.yml` untuk deploy otomatis ke **GitHub Pages**.

1. Buat repository baru di GitHub (misalnya `pustaka-digital`).
2. Unduh / ekspor kode proyek ini ke komputer Anda, lalu jalankan di folder proyek:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
3. Di repository GitHub, buka **Settings → Pages**.
4. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
5. Setelah workflow selesai berjalan di tab **Actions**, situs Anda akan langsung aktif di `https://<USERNAME>.github.io/<REPO>/`.
