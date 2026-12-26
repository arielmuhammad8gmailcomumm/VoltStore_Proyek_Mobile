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
| `npm test` | Jest — 30 suite / 210 test (unit, service, hook, UI, accessibility) |
| `npm run test:coverage` | Jest + laporan coverage |
| `npm run audit:a11y` | Audit kontras WCAG & atribut aksesibilitas Pressable |
| `npm run audit:security` | Audit keamanan statis (RLS, fungsi, secret) |
| `npm run benchmark` | Benchmark mikro jalur panas (Node) |
| `node scripts/profile-bundle.cjs` | Analisis ukuran bundle `dist/` + audit statis source |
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
- ✅ **Jest**: 30 suite, **210 test lulus** (coverage 93,11 % statements / 93,05 % lines)
- ✅ **Expo Doctor**: 20/20 lulus
- ✅ **Audit keamanan statis**: 100/100 (10/10 kontrol RLS, fungsi, secret)
- ✅ **Audit aksesibilitas**: 27/27 kontras WCAG AA, 23/23 Pressable ber-role, 0 pelanggaran
- ✅ **Profiling**: 12 benchmark mikro + bundle Android 8,64 MB (HBC 4,73 MB)
- ✅ Seluruh layar per role, navigasi guard, services, migrasi SQL, RLS, functions, seed tersedia.
- ⚠️ Pengukuran perangkat fisik (CPU/memori/baterai/FPS) & uji TalkBack, serta integrasi runtime
  ke Supabase live **belum dijalankan** (tidak ada perangkat ADB/kredensial). Protokol, template,
  dan SQL test tersedia di `docs/TESTING_TAHAP4.md`, `docs/TEST_CASES.md`,
  `docs/PROFILING_REPORT.md`, `docs/SECURITY_ACCESSIBILITY.md`, dan
  `supabase/tests/rls_security_tests.sql`.

### Tahap 4 — Testing dan Profiling
- `docs/TESTING_TAHAP4.md` — ringkasan Tahap 4 & jawaban 5 pertanyaan
- `docs/TEST_CASES.md` — test case otomatis + matriks perangkat × kondisi jaringan
- `docs/BUG_LOG.md` — 10 bug (BUG-T4-01 s.d. BUG-T4-10) + perbaikan
- `docs/PROFILING_REPORT.md` — benchmark, bundle, audit statis, protokol profiling perangkat
- `docs/SECURITY_ACCESSIBILITY.md` — validasi keamanan & aksesibilitas
- `docs/evidence/` — bukti JSON hasil pengujian & audit
- `supabase/tests/rls_security_tests.sql` — test RLS/RPC siap dijalankan di Supabase

## Lisensi

Proyek akademik. Lihat `LICENSE`.