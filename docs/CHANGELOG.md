# Changelog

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