# Refleksi Tahap 5 — VoltStore (Kelompok TEPRESAK)

Dokumen ini menjawab pertanyaan refleksi Tahap 5: perubahan dari masalah awal hingga produk
akhir, apa yang berhasil dan belum berhasil, pemenuhan empat Sub-CPMK dan kebutuhan pengguna,
rencana rilis/keberlanjutan, serta pembelajaran tim.

## 1. Perubahan dari masalah awal hingga produk akhir

Masalah awal (SRS/Proposal): stok sering selisih dan sulit diketahui kapan restok; kesalahan
harga dan hitung total saat kasir melayani; produk (merek, spesifikasi, barcode) sulit dicari;
pemilik tidak dapat memantau toko dari luar; tidak ada pembatasan akses maupun jejak audit.

| Masalah awal | Solusi pada produk akhir | Bukti |
| --- | --- | --- |
| Stok selisih, restok tidak terpantau | `stock_movements` mencatat setiap perubahan; transaksi & penerimaan barang atomik; badge stok kritis; stock opname + approval koreksi | `complete_sale`, `receive_purchase`, `adjust_stock`; layar gudang |
| Kesalahan harga dan total | Harga, diskon, dan stok divalidasi ulang di database; klien hanya mengirim `product_id` + `quantity` | RPC `complete_sale`; 79 test service/API |
| Produk sulit dicari | Pencarian 4 kolom (nama, merek, spesifikasi, barcode) dengan filter `.or()` tersanitasi; scan barcode kamera | `productService.listProducts`; BUG-T4-01 |
| Owner tidak bisa memantau dari luar | Dashboard mobile: omzet, estimasi laba kotor, transaksi, produk terlaris, stok kritis; laporan 7/30 hari & bulanan | `owner/index`, `owner/reports`, `reportService` |
| Tidak ada pembatasan akses & audit | RBAC 3 role ditegakkan RLS 14 tabel + 7 RPC berizin peran; `audit_logs` hanya bisa dibaca klien; perubahan harga tercatat otomatis | Audit keamanan statis 100/100 (10/10 kontrol) |
| Pembatalan/koreksi tanpa jejak persetujuan | Alur approval: kasir mengajukan pembatalan, gudang mengajukan koreksi stok, owner menyetujui/menolak dengan alasan | `request/review_cancellation`, `request/review_stock_correction` |
| Belum teruji/terukur | 210 test otomatis, 10 bug Tahap 4 diperbaiki, audit keamanan & aksesibilitas, profiling, optimasi Tahap 5 | `docs/evidence/*.json` |

**Evolusi per tahap**

1. **Tahap 1** — analisis kebutuhan, SRS, ERD 14 tabel, rancangan UI/UX.
2. **Tahap 2** — backend Supabase (RLS + 7 RPC atomik), autentikasi 3 role, 35 berkas rute layar.
3. **Tahap 3** — service layer + TanStack Query, offline/timeout/retry/error, barcode, LBS,
   sensor, telephony, notifikasi lokal + in-app, lifecycle AppState.
4. **Tahap 4** — 210 test (30 suite), 10 bug diperbaiki, audit keamanan 100/100,
   audit aksesibilitas 0 pelanggaran, profiling bundle dan benchmark.
5. **Tahap 5** — optimasi (bundle −44,5%, formatter 9,5–26,6× lebih cepat, `select('*')` 8 → 0,
   `React.memo`), web statis final, rilis v1.2.0, poster, skrip video, refleksi.

## 2. Apa yang berhasil dan apa yang belum berhasil

### Berhasil

| Aspek | Hasil | Bukti angka |
| --- | --- | --- |
| Fungsionalitas | 3 role, 8 modul inti, 35 berkas rute layar, fitur perangkat | RTM: seluruh kebutuhan MVP terpenuhi; 14 tabel; 7 RPC bisnis |
| Keamanan | Audit keamanan statis sempurna | 100/100, 10/10 kontrol, 0 secret hardcoded |
| Kualitas kode | Test lulus, typecheck & lint bersih | 30 suite / 210 test; statements 93,2%; branches 79,95%; functions 90,71%; lines 93,15%; tsc 0 error; eslint 0 error; expo-doctor 20/20 |
| Aksesibilitas | Kontras & atribut aksesibilitas memenuhi target | 27/27 kontras WCAG AA; 23/23 Pressable ber-role; 0 pelanggaran; touch target 44 dp |
| Performa | Bundle & formatter dioptimalkan | Bundle 8,64 → 4,80 MB (−44,5%); aset 46 → 28 berkas (−89,9%); HBC 4,73 → 4,40 MB; formatter 9,46–26,57×; `select('*')` 8 → 0 |
| Rilis & dokumentasi | Web statis final, repositori, laporan, poster, skrip video, refleksi | `dist-web` 101 berkas / 3,82 MB / 37 HTML; 25+ dokumen; poster 2480×3508; tag v1.2.0 |

### Belum berhasil / keterbatasan

| Aspek | Status | Alasan | Mitigasi / rencana |
| --- | --- | --- | --- |
| CPU, memori, baterai, FPS di perangkat fisik | Belum terukur | Tidak ada perangkat Android via ADB saat pengukuran | Protokol + template di `docs/PROFILING_REPORT.md` bagian 4–5; benchmark mikro & bundle sudah terukur |
| TalkBack, font scale 200%, buta warna di perangkat | Belum teruji | Keterbatasan perangkat | Protokol di `docs/SECURITY_ACCESSIBILITY.md`; audit statis 0 pelanggaran |
| Eksekusi SQL RLS/RPC di Supabase live | Belum dieksekusi | Kredensial admin Supabase tidak tersedia | `supabase/tests/rls_security_tests.sql` siap dijalankan di SQL Editor |
| APK native bertanda tangan | Belum dibangun | Butuh JDK, Android SDK/NDK, keystore, dan/atau akun EAS | Web statis final (`dist-web`) + bundle Android berhasil diekspor; langkah build ada di `docs/RELEASE_NOTES.md` |
| Demo video & unggahan YouTube | Belum direkam/diunggah | Butuh perekaman perangkat dan akun YouTube tim | Skrip, storyboard, narasi, judul, deskripsi, tag siap pakai di `docs/DEMO_VIDEO_SCRIPT.md` |
| Remote push notification & antrean offline multi-perangkat | Di luar MVP | Remote push butuh FCM/APNs + dev build; antrean offline butuh arsitektur sinkronisasi | Notifikasi lokal + in-app dan banner offline sudah berjalan |
| Advisory dependensi tooling (`npm audit`) | Masih ada | Advisory transitif cross-spawn, minimatch/glob, rantai Jest/bundler | Tidak masuk bundle runtime; dependensi SDK 58 sudah diperbarui; dipantau berkala |

## 3. Pemenuhan empat Sub-CPMK dan kebutuhan pengguna

Rumusan Sub-CPMK mengacu pada rangkaian kompetensi mata kuliah: (1) analisis & perancangan,
(2) implementasi antarmuka & fitur, (3) integrasi API/backend/perangkat dengan keamanan dan
penanganan error, (4) pengujian, profiling, optimasi, publikasi, dan refleksi.

| Sub-CPMK | Fokus | Bukti pemenuhan |
| --- | --- | --- |
| 1 | Analisis kebutuhan & perancangan aplikasi mobile | Proposal, SRS, ERD 14 tabel, RTM, design system & UI kit, persona 3 role (`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `UI_UX_DESIGN.md`, `SRS_IMPLEMENTATION.md`) |
| 2 | Implementasi antarmuka & fitur | React Native + Expo SDK 58 + Expo Router + TypeScript; 35 rute layar; POS; keranjang Zustand; React Hook Form + Zod; 23/23 Pressable ber-role |
| 3 | Integrasi API/backend, fitur perangkat, keamanan & error | Supabase Auth + RLS 14 tabel + 7 RPC atomik; service layer + TanStack Query; pemetaan error; banner offline; barcode, LBS, sensor, telephony, notifikasi, lifecycle; audit 100/100 |
| 4 | Pengujian, profiling, optimasi, publikasi & refleksi | 210 test, 10 bug diperbaiki, audit a11y 0 pelanggaran, profiling, optimasi bundle −44,5% & formatter 9,5–26,6×, web statis final, repo publik, poster, skrip video, refleksi |

| Pengguna | Kebutuhan utama | Fitur yang memenuhi |
| --- | --- | --- |
| Owner | Memantau toko dari luar, mengelola produk/harga/akun, menyetujui pembatalan & koreksi, melihat audit | Dashboard omzet/laba kotor/transaksi/produk terlaris; laporan 7/30 hari/bulanan; CRUD produk & kategori; karyawan; supplier & pembelian; approval; audit log |
| Kasir | Melayani cepat & akurat, mencari produk, nota digital, mengajukan pembatalan | POS dengan cari + scan barcode, keranjang, diskon, 4 metode bayar, nota digital, riwayat sendiri, pengajuan pembatalan; harga & stok divalidasi DB |
| Petugas Gudang | Mengetahui stok & stok kritis, mencatat barang masuk, opname, koreksi | Dashboard stok kritis, daftar stok dengan filter, penerimaan barang, stock opname, pengajuan koreksi, riwayat pergerakan stok, scan barcode |

## 4. Rilis, distribusi, dan keberlanjutan

- **Versi 1.2.0** di repositori publik GitHub berlisensi MIT, tag `v1.2.0`, catatan rilis di
  `docs/RELEASE_NOTES.md`, riwayat perubahan di `docs/CHANGELOG.md`.
- **Kanal distribusi**: (a) kode sumber + `npx expo start` untuk Expo Go; (b) **web statis final**
  `dist-web` (101 berkas, 3,82 MB, 37 HTML) hasil `npx expo export --platform web --output-dir dist-web`
  yang dapat diunggah ke Netlify/Vercel/GitHub Pages/Cloudflare Pages; (c) bundle Android
  hasil `npx expo export --platform android` (HBC 4,40 MB) untuk Expo Go/dasar build APK.
- **APK native**: `npx expo prebuild --platform android` atau EAS Build
  (`eas build -p android --profile production`) dengan keystore; belum dieksekusi di lingkungan
  ini karena JDK/keystore/akun EAS tidak tersedia.
- **Pemeliharaan**: SemVer + CHANGELOG; sebelum rilis jalankan `npm test`, `npm run typecheck`,
  `npm run lint`, `npx expo-doctor`, `npm run audit:security`, `npm run audit:a11y`; pantau
  advisory dependensi tooling; pelihara migrasi SQL Supabase dan backup basis data.
- **Rencana lanjutan**: pengukuran perangkat fisik, uji RLS live, remote push notification,
  antrean offline multi-perangkat, CI otomatis, dan uji end-to-end.

## 5. Refleksi tim, pembelajaran, dan kontribusi

**Kekuatan.** Aturan bisnis ditegakkan di database (RLS + fungsi `SECURITY DEFINER`) sehingga
aman walau UI dimanipulasi; kebiasaan mengukur sebelum mengoptimalkan (profiling Tahap 4
menunjukkan formatter tanggal dan 18 font ikon sebagai pemborosan, hasil optimasi terukur di
Tahap 5); kejujuran terhadap batasan (yang belum dapat diukur/dieksekusi dicatat dengan
protokol dan langkah lanjutan).

**Pembelajaran.** (1) Bug nyata seperti sanitasi karakter filter `.or()` dan pengelompokan
tanggal UTC hanya tertangkap lewat test kasus tepi; (2) aksesibilitas adalah proses (8 pasangan
kontras dan 24 pelanggaran role/label diperbaiki); (3) optimasi berdampak besar sering berasal
dari perubahan sederhana yang tepat sasaran (cache Intl, `React.memo`, kolom eksplisit, impor
ikon langsung); (4) skrip yang dapat dijalankan ulang membuat setiap klaim dapat direproduksi.

**Kontribusi Tahap 5.**

| Anggota | Peran | Kontribusi Tahap 5 | Porsi |
| --- | --- | --- | --- |
| Muhammad Ariel Syaputra (202410370110480) | Ketua | Optimasi kolom eksplisit di 8 service, benchmark formatter, verifikasi bundle & ekspor web/Android, validasi ulang test/typecheck/lint/expo-doctor, rilis v1.2.0, generator laporan & refleksi | 55% |
| I An H Kurnia (202410370110466) | Anggota I | `React.memo` ProductCard, perbaikan impor ikon (pengurangan aset), verifikasi visual & aksesibilitas, desain poster & aset publikasi, skrip demo video, pembaruan dokumentasi | 45% |

Skor kontribusi yang diusulkan: **Ketua 55, Anggota I 45** (sama dengan Tahap 3–4; dapat
disesuaikan dengan kesepakatan kelompok).
