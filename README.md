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
| `node scripts/explainer/bundle-standalone.cjs` | Bundel video interaktif menjadi satu HTML mandiri (`D:\VoltStore_Interactive_Explainer.html` + salinan `docs\`) |
| `node scripts/explainer/render.cjs --workers 5` | Render ulang video explainer 1080p30 (`D:\VoltStore_Explainer_1080p.mp4` + salinan `docs\`) |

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
- ✅ **Jest**: 30 suite, **210 test lulus** (coverage 93,2 % statements / 93,15 % lines)
- ✅ **Expo Doctor**: 20/20 lulus
- ✅ **Audit keamanan statis**: 100/100 (10/10 kontrol RLS, fungsi, secret)
- ✅ **Audit aksesibilitas**: 27/27 kontras WCAG AA, 23/23 Pressable ber-role, 0 pelanggaran
- ✅ **Profiling**: 12 benchmark mikro + bundle Android 4,80 MB (HBC 4,40 MB) sesudah optimasi Tahap 5 (sebelumnya 8,64 MB / 4,73 MB); formatter Intl 9,5-26,6x lebih cepat; select('*') 8 -> 0
- **Web statis final**: `dist-web/` hasil `npx expo export --platform web` - 101 berkas, 3,82 MB, 37 halaman HTML (siap unggah ke hosting statis)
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

### Tahap 5 - Final Product, Optimasi, dan Refleksi
- `docs/REFLECTION.md` - perubahan masalah awal -> produk akhir, berhasil/belum, 4 Sub-CPMK, kebutuhan pengguna, refleksi & kontribusi
- `docs/RELEASE_NOTES.md` - catatan rilis v1.2.0, kanal distribusi, cara build APK/web/bundle
- `docs/DEMO_VIDEO_SCRIPT.md` - skrip & storyboard demo video + judul/deskripsi/tag YouTube
- `docs/POSTER.md`, `docs/poster.html`, `docs/Poster_Tahap5_VoltStore.png` - poster final 2480x3508
- `docs/Laporan_Tahap5_VoltStore.docx` / `.pdf` - laporan Tahap 5 (salinan di `D:\`)
- `docs/evidence/optimization-benchmark.json` - benchmark formatter lama vs baru
- **Video explainer interaktif** — `docs/EXPLAINER_VIDEO.md`: video final 1920×1080 30 fps
  (03:25, H.264 + AAC) di `D:\VoltStore_Explainer_1080p.mp4` + `docs/VoltStore_Explainer_1080p.mp4`,
  dan halaman interaktif mandiri satu berkas di `D:\VoltStore_Interactive_Explainer.html` +
  `docs/VoltStore_Interactive_Explainer.html` (play/pause, scrubber, 11 bab, panel Detail
  Teknologi; sumber di `media/explainer/`, pipeline di `scripts/explainer/`)
- Rilis: tag `v1.2.0`; web statis final `npx expo export --platform web --output-dir dist-web`

## Lisensi

Proyek akademik. Lihat `LICENSE`.