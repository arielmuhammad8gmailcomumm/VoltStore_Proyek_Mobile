# Release Notes — VoltStore v1.2.0 (Tahap 5: Final Product)

Tanggal rilis: 26 Desember 2026 · Kelompok TEPRESAK

- **Repositori:** https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile
- **Lisensi:** MIT (`LICENSE`)
- **Tag:** `v1.2.0`

## Ringkasan rilis

VoltStore v1.2.0 adalah produk akhir Tugas Besar Pemrograman Mobile: aplikasi manajemen toko
elektrik (inventaris, kasir/POS, pembelian & supplier, laporan, approval, audit, barcode, LBS,
sensor, telephony, notifikasi, lifecycle) dengan tiga peran (Owner, Kasir, Petugas Gudang) dan
hak akses yang ditegakkan di database melalui Supabase RLS + RPC.

## Yang baru di Tahap 5 (sejak v1.1.0 Tahap 4)

### Optimasi
- **Formatter Intl di-cache** di `src/lib/utils.ts` (`formatCurrency`, `formatNumber`,
  `formatDate`, `formatDateTime`, `formatTime`) → **9,46–26,57× lebih cepat**, keluaran identik.
- **`React.memo` pada `ProductCard`** (`src/features/products/common.tsx`).
- **Kolom eksplisit** menggantikan seluruh 8 query `select('*')` (`authService`,
  `employeeService`, `notificationService`, `productService`, `salesService`, `supplierService`,
  `auditService`) → payload lebih kecil.
- **Impor ikon langsung** `@expo/vector-icons/Ionicons` di 29 berkas → 18 berkas font ikon
  tidak lagi terbundel.
- **Bundle Android:** 8,64 MB → **4,80 MB (−44,5%)**; HBC 4,73 → 4,40 MB; aset 46 → 28 berkas
  (**−89,9%**).

### Rilis & publikasi
- **Web statis final**: `npx expo export --platform web --output-dir dist-web` →
  101 berkas, 3,82 MB, 37 berkas HTML (semua rute aplikasi).
- **Bundle Android final**: `npx expo export --platform android` → HBC 4,40 MB + 28 aset.
- **Poster final** 2480×3508 px: `docs/Poster_Tahap5_VoltStore.png` (sumber `docs/poster.html`).
- **Skrip & storyboard demo video** + draf publikasi YouTube: `docs/DEMO_VIDEO_SCRIPT.md`.
- **Refleksi**: `docs/REFLECTION.md`; **laporan Tahap 5** `.docx`/`.pdf` (`D:\Laporan_Tahap5_VoltStore.*`
  dan salinan `docs/`).

### Validasi ulang (semua lulus)
- `npx tsc --noEmit` 0 error · `npx eslint .` 0 error/0 warning · `expo-doctor` 20/20.
- Jest **30 suite / 210 test lulus**; coverage statements **93,2%** (549/589), branches 79,95%,
  functions 90,71%, lines **93,15%** (490/526).
- Audit keamanan statis **100/100** (10/10 kontrol); audit aksesibilitas **27/27 kontras,
  23/23 Pressable ber-role, 0 pelanggaran**.

## Fitur utama

| Peran | Fitur |
| --- | --- |
| Owner | Dashboard (omzet, estimasi laba kotor, transaksi, produk terlaris, stok kritis), laporan 7/30 hari/bulanan, CRUD produk & kategori, manajemen karyawan, supplier & pembelian, approval pembatalan/koreksi stok, audit log |
| Kasir | POS (cari, scan barcode, keranjang, diskon, 4 metode bayar), nota digital, riwayat transaksi sendiri, pengajuan pembatalan |
| Petugas Gudang | Dashboard stok kritis, daftar stok + filter, penerimaan barang, stock opname, pengajuan koreksi stok, riwayat pergerakan stok, scan barcode |
| Perangkat | `expo-camera` (barcode), `expo-location` (LBS), `expo-sensors`, `Linking` (telepon/SMS), `expo-notifications` (lokal + in-app), `expo-network` (banner offline), `AppState` (lifecycle) |

## Cara menjalankan & membangun ulang

```powershell
# 1) Siapkan environment
Copy-Item .env.example .env    # isi EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm ci
npx expo start                 # jalankan di Expo Go (pindai QR)

# 2) Web statis final
npx expo export --platform web --output-dir dist-web
# unggah isi dist-web ke Netlify / Vercel / GitHub Pages / Cloudflare Pages

# 3) Bundle Android
npx expo export --platform android
node scripts/profile-bundle.cjs --out docs/evidence/profiling-bundle.json

# 4) APK/AAB native (butuh JDK 17+, Android SDK, keystore)
npx expo prebuild --platform android
cd android; .\gradlew assembleRelease     # hasil: android/app/build/outputs/apk/release/
# atau: npx eas-cli build -p android --profile production

# 5) Validasi sebelum rilis
npm test; npm run typecheck; npm run lint; npx expo-doctor
npm run audit:security; npm run audit:a11y
```

## Keterbatasan yang diketahui

- APK native bertanda tangan belum dibangun di lingkungan Tahap 5 (tidak ada JDK/keystore/EAS);
  web statis final dan bundle Android telah diverifikasi.
- Pengukuran CPU/memori/baterai/FPS perangkat fisik, uji TalkBack/font scale, dan eksekusi
  `supabase/tests/rls_security_tests.sql` di Supabase live belum dijalankan (butuh perangkat /
  kredensial admin); protokol tersedia di `docs/PROFILING_REPORT.md` dan
  `docs/SECURITY_ACCESSIBILITY.md`.
- Remote push notification dan antrean offline multi-perangkat berada di luar MVP.
- Demo video perlu direkam dan diunggah tim ke YouTube memakai `docs/DEMO_VIDEO_SCRIPT.md`.
