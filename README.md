# VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan

VoltStore adalah aplikasi mobile untuk membantu operasional toko elektrik: manajemen
produk & inventaris, transaksi penjualan (kasir), pembelian & supplier, dashboard &
laporan, approval workflow, audit log, dan barcode scanner — dengan **Role-Based Access
Control** untuk **Owner**, **Kasir**, dan **Petugas Gudang**.

Dibuat untuk Tugas Besar mata kuliah **Pemrograman Mobile**.

**Repositori:** https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Mobile | React Native + **TypeScript** + **Expo SDK 58** + Expo Router |
| Backend / DB | **Supabase** (PostgreSQL, Auth, Row Level Security, Functions/Triggers) |
| State server | TanStack Query v5 |
| Form & validasi | React Hook Form + Zod |
| State lokal | Zustand (keranjang, toast) |
| Device | expo-camera (barcode), expo-location (LBS), expo-sensors, expo-notifications, expo-network, expo-secure-store |

## Prasyarat

- Node.js 20+ dan npm
- Aplikasi **Expo Go** di smartphone (Android/iOS)
- Akun **Supabase** (gratis) — lihat `docs/SUPABASE_SETUP.md`

## Mulai Cepat

```bash
# 1. Install dependensi
npm install

# 2. Siapkan environment (lihat docs/SUPABASE_SETUP.md)
cp .env.example .env
#   lalu isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

# 3. Jalankan aplikasi
npx expo start
#   pindai QR dengan Expo Go
```

> Panduan Supabase langkah demi langkah (buat akun, project, jalankan migrasi, seed,
> buat akun demo, dan tempat menempelkan key) ada di **`docs/SUPABASE_SETUP.md`**.

## Akun Demo (setelah seed)

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@voltstore.id` | `Owner1234` |
| Kasir | `kasir@voltstore.id` | `Kasir1234` |
| Petugas Gudang | `gudang@voltstore.id` | `Gudang1234` |

Akun demo dibuat lewat `supabase/scripts/seed-users.mjs` atau manual di dashboard
Supabase (lihat panduan setup).

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm start` / `npx expo start` | Menjalankan Metro bundler + Expo Go |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`expo lint`) |
| `npx expo-doctor` | Pemeriksaan kesehatan project |

## Struktur Project

```
src/
  app/                 # Route Expo Router (per role + shared)
    owner/ cashier/ warehouse/   # Tabs per role
    product/ supplier/ purchase/ sale/  # Detail & form (shared)
    login.tsx register.tsx scan.tsx profile.tsx notifications.tsx location.tsx sensors.tsx
  components/          # UI kit (Button, Input, Card, dll) + navigation
  features/            # Auth context & guard, barcode, akun, produk
  services/            # Lapisan akses Supabase (auth, produk, penjualan, ...)
  stores/              # Zustand (cart, toast)
  hooks/               # network, app-state, notifications, debounce
  lib/                 # supabase client, storage, queryClient, utils
  types/               # Tipe domain & Database
  constants/           # theme (design system), roles, config
supabase/
  migrations/          # 0001 schema, 0002 RLS, 0003 functions
  seed.sql             # Data referensi (kategori, supplier, produk)
  scripts/seed-users.mjs
docs/                  # Dokumentasi lengkap
```

## Status Implementasi

- ✅ **TypeScript**: `tsc --noEmit` bersih (0 error)
- ✅ **ESLint**: bersih (0 masalah)
- ✅ **Expo Doctor**: 20/20 lulus
- ✅ Seluruh layar per role, navigasi guard, services, migrasi SQL, RLS, functions, seed tersedia.
- ⚠️ Integrasi runtime ke Supabase **belum diuji** terhadap project Supabase live (memerlukan
  project & credential milik pengguna). Lihat `docs/TESTING.md` untuk rincian.

## Lisensi

Proyek akademik. Lihat `LICENSE`.