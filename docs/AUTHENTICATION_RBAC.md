# Autentikasi & RBAC

## Autentikasi (Supabase Auth)
- Login/logout: `src/services/authService.ts` → `signIn`, `signOut`.
- Sesi dipersistenkan via **SecureStore** (native) / localStorage (web) melalui
  `src/lib/storage.ts` (adapter `SupportedStorage` supabase-js).
- `src/features/auth/AuthContext.tsx`: memuat sesi awal (`getSession`), berlangganan
  `onAuthStateChange`, memuat `profiles` (role).
- Token di-refresh otomatis oleh supabase-js (`autoRefreshToken: true`).
- Registrasi: `signUp` (role default `cashier`; Owner mengubah role di menu Karyawan).

## Role
| Role | Kode | Ringkasan akses |
| --- | --- | --- |
| Owner | `owner` | Penuh: produk & harga, supplier, pembelian, laporan, akun, approval, audit semua |
| Kasir | `cashier` | Transaksi penjualan, cari produk, barcode, nota, riwayat sendiri, ajukan pembatalan |
| Petugas Gudang | `warehouse` | Stok, penerimaan barang, stock opname, ajukan koreksi stok, barcode |

## Dua Lapis Otorisasi
1. **UI/UX** (`src/constants/roles.ts` → `hasPermission`, `ROLE_PERMISSIONS`): menyembunyikan
   menu/tombol. Ini hanya kenyamanan, bukan pengaman.
2. **Database (WAJIB)**: RLS + SECURITY DEFINER function memeriksa `auth.uid()` dan role
   dari `profiles`. Contoh: `complete_sale` menolak jika role bukan `cashier`;
   `review_cancellation` menolak jika bukan `owner`.

## Matriks Hak Akses (dari SRS)
| Fitur | Owner | Kasir | Gudang |
| --- | --- | --- | --- |
| Dashboard keuangan | Penuh | Terbatas | Tidak |
| Lihat produk & stok | Ya | Ya | Ya |
| Ubah harga jual/modal | Ya | Tidak | Tidak |
| Transaksi penjualan | Pantau/kelola | Buat | Tidak |
| Penerimaan barang | Pantau | Tidak | Input |
| Koreksi stok | Setujui | Tidak | Ajukan |
| Kelola akun karyawan | Ya | Tidak | Tidak |
| Audit aktivitas | Semua | Sendiri | Sendiri |

Matriks ini diimplementasikan pada RLS (`docs/RLS_POLICIES.md`) dan pemeriksaan role di
function.

## Guard Navigasi
`src/features/auth/RootGuard.tsx`:
- Belum login → `/login`.
- Sudah login di halaman publik → beranda role.
- Mengakses grup role lain (`owner`/`cashier`/`warehouse`) → dialihkan ke beranda role.