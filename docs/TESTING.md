# Laporan Pengujian

> **Tahap 4 (Testing dan Profiling)** telah menambahkan 30 suite / **210 test otomatis**
> (Jest + React Native Testing Library), audit keamanan (100/100), audit aksesibilitas
> (0 pelanggaran, 27/27 kontras), serta profiling benchmark & bundle. Lihat
> `docs/TESTING_TAHAP4.md`, `docs/TEST_CASES.md`, `docs/BUG_LOG.md`,
> `docs/PROFILING_REPORT.md`, dan `docs/SECURITY_ACCESSIBILITY.md`.

## Yang Sudah Diverifikasi (otomatis, di lingkungan build)

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Unit/service/UI test (Jest) | `npm test` | **30 suite, 210 test lulus** ✅ |
| Coverage | `npm run test:coverage` | **93,11 %** statements, 93,05 % lines ✅ |
| TypeScript typecheck | `npm run typecheck` (`tsc --noEmit`) | **0 error** ✅ |
| Lint | `npm run lint` (`eslint .`) | **0 error, 0 warning** ✅ |
| Kesehatan project | `npx expo-doctor` | **20/20 lulus** ✅ |
| Audit keamanan statis | `npm run audit:security` | **100/100 (10/10 kontrol)** ✅ |
| Audit aksesibilitas | `npm run audit:a11y` | **27/27 kontras, 23/23 Pressable, 0 pelanggaran** ✅ |
| Benchmark mikro | `npm run benchmark` | 12 operasi terukur ✅ |
| Export Android | `npx expo export --platform android` | 8,64 MB (HBC 4,73 MB) ✅ |
| Instalasi dependensi | `npm install` | sukses ✅ |

## Belum Dapat Diverifikasi di Sini
Integrasi **runtime** ke Supabase (login nyata, RLS, RPC, transaksi end-to-end) **belum
diuji** karena memerlukan project Supabase + credential milik pengguna dan perangkat
Expo Go. Semua SQL (migrasi/seed/functions) dan kode tersedia; pengujian runtime perlu
dilakukan pengguna mengikuti `docs/SUPABASE_SETUP.md`.

## Rencana Uji Manual (setelah setup Supabase)

### Owner
1. Login `owner@voltstore.id`.
2. Dashboard menampilkan omzet, transaksi, estimasi laba kotor, stok kritis, produk terlaris.
3. Produk: tambah/edit produk (harga modal & jual), cari, filter stok kritis.
4. Supplier: tambah/edit; tombol Telepon/SMS membuka aplikasi terkait.
5. Pembelian: buat pembelian → status pending.
6. Approval: setujui/tolak pembatalan & koreksi (setelah dibuat oleh kasir/gudang).
7. Audit log menampilkan aktivitas.
8. Karyawan: ubah role karyawan (role self terkunci).

### Kasir
1. Login `kasir@voltstore.id`.
2. POS: cari produk, scan barcode (`8992755120004`), tambah ke keranjang.
3. Ubah qty, diskon, pilih metode bayar, konfirmasi → nota tampil.
4. Stok produk berkurang; `sales`/`sale_items`/`stock_movements` bertambah di DB.
5. Coba jual melebihi stok → ditolak dengan pesan "stok tidak cukup".
6. Riwayat: transaksi milik sendiri. Ajukan pembatalan dari nota (alasan wajib).
7. Tidak dapat mengakses menu Owner/Gudang (guard + RLS).

### Petugas Gudang
1. Login `gudang@voltstore.id`.
2. Stok: lihat daftar & stok kritis; scan barcode membuka detail.
3. Penerimaan: buka pembelian pending → "Terima Barang" → stok bertambah.
4. Stock Opname: pilih produk, isi jumlah fisik, kirim pengajuan koreksi.
5. Koreksi: lihat status pengajuan (menunggu/disetujui/ditolak).
6. Riwayat Stok: pergerakan masuk/keluar.
7. Tidak dapat mengubah harga atau membuat transaksi (RLS/function menolak).

### Uji Keamanan (RLS)
- Kasir mencoba `UPDATE products SET sale_price=...` → ditolak.
- Gudang mencoba membuat `sales` → ditolak (tidak ada policy + function menolak).
- Pengguna mencoba menulis `audit_logs` → ditolak.
- Pengguna mencoba mengubah `profiles.role` miliknya → ditolak (policy self).

### Uji Keamanan Runtime (SQL)
- Jalankan `supabase/tests/rls_security_tests.sql` di Supabase SQL Editor. Bagian A memeriksa
  katalog policy/fungsi; Bagian B menguji 9 skenario dengan akun demo dan seluruhnya harus
  menghasilkan `NOTICE LULUS`.

### Perangkat & Jaringan
- Matriks perangkat D1–D5 dan kondisi jaringan N1–N10 (offline, 3G lemah, timeout, pindah
  jaringan, dll.) ada di `docs/TEST_CASES.md` bagian 2 sebagai protokol siap isi.

## Fitur yang Membutuhkan Konfigurasi Tambahan
- **Remote push notification**: perlu dev build + FCM/APNs + server.
- **Email confirmation**: perilaku signup mengikuti pengaturan Auth project Supabase.