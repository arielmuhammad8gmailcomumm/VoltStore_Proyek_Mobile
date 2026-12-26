# Changelog

## [Unreleased] — Video Explainer Interaktif

### Ditambahkan
- **Video explainer final** 1920×1080 30 fps (03:25,23 · 6.157 frame · H.264 High + AAC-LC 192 kbps,
  61,0 MB) di `D:\VoltStore_Explainer_1080p.mp4` dan `docs/VoltStore_Explainer_1080p.mp4`:
  11 bab bergaya papan tulis elektrik dengan narasi TTS Indonesia, musik latar & SFX, karakter
  paper-cut, dan screenshot UI asli VoltStore.
- **Halaman interaktif mandiri** satu berkas (7,96 MB) di `D:\VoltStore_Interactive_Explainer.html`
  dan `docs/VoltStore_Interactive_Explainer.html`: play/pause, scrubber, 11 bab yang bisa diklik,
  panel **Detail Teknologi** per bab (frontend, backend, keamanan, perangkat, kualitas), tanpa
  server/internet (font, screenshot, audio tertanam sebagai data URI).
- **Sumber & pipeline** di `media/explainer/` (stage deterministik `VS.seek(t)`, 11 scene,
  karakter, font lokal, `audio/mix.m4a`) dan `scripts/explainer/` (`tts.py`, `build-timeline.cjs`,
  `make-audio.cjs`, `preview.cjs`, `probe.cjs`, `check-beats.cjs`, `check-interactive.cjs`,
  `check-bundle.cjs`, `check-sync.cjs`, `render.cjs`, `bundle-standalone.cjs`).
- **Dokumentasi**: `docs/EXPLAINER_VIDEO.md` (spesifikasi, peta bab, kontrol, perintah, verifikasi).

### Diverifikasi
- QA geometri `preview.cjs all`: 35 titik waktu, 0 isu; `check-beats.cjs`: 253 animasi, 0 beat hilang.
- `check-interactive.cjs` & `check-bundle.cjs` (file:// tanpa jaringan): 0 error, audio & 11 bab sinkron.
- `render.cjs --workers 5`: 6.157 frame dalam 4 menit 9 detik; `ffprobe` 1920×1080 30 fps
  `yuv420p` BT.709 + AAC 48 kHz stereo, 205,23 detik; `blackdetect`/`silencedetect` bersih;
  `volumedetect` mean −18,1 dB / max −2,7 dB; SSIM frame video vs stage 0,921–0,926 di semua batas segmen.
- `npx tsc --noEmit` 0 error, `npx eslint .` 0 error/0 warning, `npm test` 30 suite / 210 test lulus.

## [1.2.0] — Tahap 5: Final Product, Optimasi, dan Refleksi

### Dioptimalkan
- **Formatter Intl di-cache** di `src/lib/utils.ts` (`formatCurrency`, `formatNumber`,
  `formatDate`, `formatDateTime`, `formatTime`): benchmark satu proses menunjukkan
  **9,46–26,57× lebih cepat** dengan keluaran identik (`docs/evidence/optimization-benchmark.json`).
- **`React.memo` pada `ProductCard`** (`src/features/products/common.tsx`).
- **Kolom eksplisit** menggantikan seluruh **8** query `select('*')` di `authService`,
  `employeeService`, `notificationService`, `productService`, `salesService`, `supplierService`,
  `auditService` (audit statis: `select('*')` 8 → 0).
- **Impor ikon langsung** `@expo/vector-icons/Ionicons` di 29 berkas layar/komponen: 18 berkas
  font ikon tidak terpakai hilang dari bundle.
- **Bundle Android:** total 8,64 MB (47 berkas) → **4,80 MB (29 berkas) = −44,5 %**; bytecode HBC
  4,73 → **4,40 MB** (−6,9 %); aset 46 berkas 4.003,5 KB → **28 berkas 404,6 KB** (−89,9 %).
- Pengujian diperbarui untuk mengunci pemakaian kolom eksplisit; coverage statements naik
  menjadi **93,2 %** (lines 93,15 %).

### Ditambahkan
- **Web statis final** `dist-web/` (hasil `npx expo export --platform web`): 101 berkas, 3,82 MB,
  37 berkas HTML untuk seluruh rute.
- **Dokumen Tahap 5**: `docs/REFLECTION.md`, `docs/RELEASE_NOTES.md`,
  `docs/DEMO_VIDEO_SCRIPT.md` (skrip, storyboard, judul/deskripsi/tag YouTube), `docs/POSTER.md`,
  `docs/poster.html`, `docs/Poster_Tahap5_VoltStore.png` (2480×3508), laporan
  `docs/Laporan_Tahap5_VoltStore.docx`/`.pdf` (+ salinan `D:\`).
- **Skrip**: `scripts/benchmark-optimization-tahap5.cjs` (benchmark lama vs baru dalam satu
  proses), `scripts/generate-report-tahap5.cjs` (generator laporan Tahap 5).
- **Bukti**: `docs/evidence/optimization-benchmark.json`, baseline Tahap 4
  (`*-tahap4.json`), `jest-results.json`, `profiling-bundle.json`, `profiling-benchmark.json`,
  `accessibility-audit.json`, `security-audit.json`.
- **Rilis**: tag `v1.2.0`, catatan rilis `docs/RELEASE_NOTES.md`.

### Diverifikasi
- `npx tsc --noEmit` 0 error; `npx eslint .` 0 error/0 warning; `expo-doctor` **20/20**.
- Jest **30 suite / 210 test lulus**; coverage **93,2 %** statements (549/589), 79,95 % branches,
  90,71 % functions, **93,15 %** lines (490/526).
- Audit keamanan statis **100/100 (10/10 kontrol)**; audit aksesibilitas **27/27 kontras, 23/23
  Pressable ber-role, 0 pelanggaran**.
- Export Android sukses (HBC 4,40 MB, 28 aset); export web statis sukses (101 berkas, 3,82 MB).

### Belum / Catatan
- APK native bertanda tangan belum dibangun (butuh JDK/keystore/akun EAS); langkah ada di
  `docs/RELEASE_NOTES.md`.
- Demo video belum direkam/diunggah ke YouTube (butuh perangkat & akun YouTube tim); skrip dan
  metadata siap pakai di `docs/DEMO_VIDEO_SCRIPT.md`.
- Pengukuran perangkat fisik, uji TalkBack/font scale, eksekusi SQL RLS live, remote push, dan
  antrean offline multi-perangkat masih berstatus keterbatasan (lihat `docs/REFLECTION.md`).

## [1.1.0] — Tahap 4: Testing dan Profiling

### Ditambahkan
- **Infrastruktur test**: Jest 30 + `jest-expo` + `@testing-library/react-native` v14 +
  `test-renderer`; konfigurasi di `package.json`, `jest.setup.js`, script `test`,
  `test:coverage`, `audit:a11y`, `audit:security`, `benchmark`.
- **210 test otomatis (30 suite)**: unit util & warna WCAG, matriks izin role, navigasi,
  store keranjang & toast, seluruh service Supabase (mock), hook async/offline/lifecycle,
  komponen UI + accessibility, kontras tema.
- **`src/lib/color.ts`**: utilitas kontras WCAG 2.1 (`hexToRgb`, `relativeLuminance`,
  `contrastRatio`, `meetsWCAG`).
- **Audit otomatis**: `scripts/audit-accessibility.cjs` (kontras + Pressable + touch target),
  `scripts/audit-security.cjs` (10 kontrol RLS/fungsi/secret), `scripts/profile-benchmark.cjs`
  (12 benchmark mikro), `scripts/profile-bundle.cjs` (ukuran bundle + audit statis source).
- **Bukti**: `docs/evidence/*.json` (Jest, audit aksesibilitas sebelum/sesudah, keamanan,
  benchmark, bundle).
- **Dokumentasi Tahap 4**: `docs/TESTING_TAHAP4.md`, `docs/TEST_CASES.md`,
  `docs/BUG_LOG.md`, `docs/PROFILING_REPORT.md`, `docs/SECURITY_ACCESSIBILITY.md`,
  `supabase/tests/rls_security_tests.sql`; laporan `.docx`/`.pdf` di `D:\` dan `docs/`.

### Diperbaiki
- **BUG-T4-01** `productService.listProducts`: sanitasi karakter `, ( )` pada pencarian agar
  filter `.or()` PostgREST tidak rusak.
- **BUG-T4-02** `reportService.getSalesReport`: pengelompokan tanggal memakai tanggal lokal
  (bukan UTC `slice(0,10)`).
- **BUG-T4-03** `_helpers.mapError`: `Invalid login credentials` dan `invalid jwt` tidak lagi
  tertimpa pesan generik "Data tidak valid".
- **BUG-T4-04** `utils.initials`: input spasi saja mengembalikan `?`.
- **BUG-T4-05** Kontras tema: `textMuted #5F6C80`, `success #15803D`, `danger #B91C1C`,
  `primaryLight #E8F1FF`, token baru `warningDark` & `infoDark` → 27/27 pasangan WCAG AA.
- **BUG-T4-06/07** Aksesibilitas: role/label seluruh Pressable, toggle sandi berlabel dinamis,
  error & toast sebagai live region, struktur Modal/Select (`accessibilityViewIsModal`,
  backdrop sibling), state Select/SegmentedControl, `hitSlop` tombol kecil.
- **BUG-T4-08** `useAppState`: initializer aman untuk nilai `AppState.currentState` non-string.
- **BUG-T4-09/10** `tsconfig` menyertakan tipe Jest; `npx expo install --fix` memperbarui 14
  paket SDK 58 (`expo-doctor` 20/20) dan menambahkan plugin `expo-image`, `expo-status-bar`.

### Diverifikasi
- Jest **30 suite / 210 test lulus**; coverage **93,11 %** statements, **79,95 %** branches,
  **90,71 %** functions, **93,05 %** lines.
- `tsc --noEmit` 0 error; `eslint .` 0 error/0 warning; `expo-doctor` 20/20; export Android
  sukses (8,64 MB total, bytecode HBC 4,73 MB).
- Audit keamanan statis **100/100 (10/10 kontrol)**; audit aksesibilitas **27/27 kontras,
  23/23 Pressable, 0 pelanggaran**.

### Belum / Catatan
- Pengukuran CPU/memori/baterai/FPS per perangkat fisik dan uji TalkBack/font scale belum
  dijalankan (tidak ada perangkat ADB); protokol + template tersedia di `docs/`.
- Eksekusi `supabase/tests/rls_security_tests.sql` menunggu project Supabase live.

## [1.0.0] — VoltStore MVP

### Ditambahkan
- **Fondasi**: Expo SDK 58 + TypeScript + Expo Router + Supabase; design system
  (`src/constants/theme.ts`) dan UI kit (`src/components/ui`).
- **Backend Supabase**:
  - Migrasi `0001_schema.sql`: 9 enum, 14 tabel, index, trigger `updated_at` &
    `handle_new_user`.
  - Migrasi `0002_rls.sql`: RLS seluruh tabel + helper `get_user_role()`.
  - Migrasi `0003_functions.sql`: `complete_sale`, `receive_purchase`,
    `request/review_cancellation`, `request/review_stock_correction`, `adjust_stock`,
    helper audit/notifikasi (execute di-revoke), trigger audit perubahan harga.
  - `seed.sql`: 6 kategori, 3 supplier, 16 produk (barcode EAN-13), stok awal +
    movement `initial`.
  - `scripts/seed-users.mjs`: pembuatan akun demo Owner/Kasir/Gudang.
- **Autentikasi & RBAC**: Supabase Auth,SecureStore session, AuthContext, RootGuard,
  pemetaan izin role.
- **Owner**: dashboard (omzet, transaksi, estimasi laba kotor, stok kritis, produk
  terlaris), produk CRUD, laporan (7/30/bulan), approval, penjualan, supplier,
  pembelian, karyawan, audit log.
- **Kasir**: POS (cari + barcode + keranjang + diskon + metode bayar), nota digital,
  riwayat, ajukan pembatalan.
- **Gudang**: dashboard, stok, penerimaan barang, stock opname, koreksi stok,
  riwayat pergerakan stok.
- **Tahap 3**:
  - API terpusat via service layer + TanStack Query.
  - Penanganan error terpusat, offline banner (expo-network).
  - Barcode scanner (expo-camera).
  - LBS (expo-location), sensor (expo-sensors).
  - Telephony/SMS supplier (Linking).
  - Notifikasi lokal (expo-notifications) + notifikasi in-app dari DB.
  - App lifecycle (AppState) + cleanup.
- **Dokumentasi**: README + 20 dokumen di `docs/`.

### Diverifikasi
- `tsc --noEmit` 0 error; `eslint` 0 masalah; `expo-doctor` 20/20.

### Belum / Catatan
- Integrasi runtime ke Supabase live belum diuji (butuh project pengguna).
- Remote push notification belum dikonfigurasi (butuh dev build + server).
- Antrean transaksi offline multi-perangkat tidak diimplementasikan (di luar MVP).