# Changelog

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