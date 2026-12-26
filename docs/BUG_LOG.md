# Bug Log & Perbaikan — Tahap 4

Semua bug di bawah ditemukan **saat pengujian otomatis / audit Tahap 4** dan sudah diperbaiki
di source code, dilengkapi test regresi atau bukti audit ulang. Tidak ada bug yang dibiarkan.

| ID | Kategori | Severity | Status | Ditemukan oleh |
| --- | --- | --- | --- | --- |
| BUG-T4-01 | API / PostgREST | Tinggi | Diperbaiki + test | `productService.test.ts` |
| BUG-T4-02 | Logika laporan / zona waktu | Tinggi | Diperbaiki + test | `reportService.test.ts` |
| BUG-T4-03 | Pemetaan error | Sedang | Diperbaiki + test | `helpers.test.ts`, `authService.test.ts` |
| BUG-T4-04 | Utilitas teks | Rendah | Diperbaiki + test | `utils.test.ts` |
| BUG-T4-05 | Aksesibilitas — kontras | Sedang | Diperbaiki + test | `audit-accessibility.cjs` |
| BUG-T4-06 | Aksesibilitas — role/label | Sedang | Diperbaiki + test | `audit-accessibility.cjs` |
| BUG-T4-07 | Aksesibilitas — modal/select/toast | Sedang | Diperbaiki + test | Audit manual + `Modal/Select/Toast.test.tsx` |
| BUG-T4-08 | Stabilitas hook AppState | Rendah | Diperbaiki + test | `use-app-state.test.ts` |
| BUG-T4-09 | Infrastruktur test (TypeScript) | Rendah | Diperbaiki | `tsc --noEmit` |
| BUG-T4-10 | Dependensi kadaluarsa (SDK 58) | Rendah | Diperbaiki | `npx expo-doctor` |

---

## BUG-T4-01 — Pencarian produk dengan karakter `,` / `(` / `)` merusak filter PostgREST

- **Lokasi:** `src/services/productService.ts` → `listProducts()`
- **Masalah:** kata kunci pencarian dimasukkan apa adanya ke `q.or('name.ilike.%<kata>%,brand.ilike.%<kata>%,...')`.
  Karakter koma dan tanda kurung adalah sintaks filter PostgREST (pemisah kondisi & pengelompokan),
  sehingga kata kunci seperti `TV, LED (32)` menghasilkan error server
  `failed to parse logic tree` dan daftar produk gagal dimuat.
- **Perbaikan:** karakter `,`, `(`, `)` diganti spasi lalu spasi beruntun dirapikan:
  ```ts
  const s = params.search.trim().replace(/[,()]/g, ' ').replace(/\s+/g, ' ').trim();
  ```
- **Verifikasi:** `productService.test.ts` › "menetralkan karakter , ( ) pada kata kunci …" —
  memastikan nilai tiap klausa `.ilike.` adalah `%TV LED 32%` tanpa kurung/koma liar.

## BUG-T4-02 — Laporan penjualan mengelompokkan transaksi memakai tanggal UTC

- **Lokasi:** `src/services/reportService.ts` → `getSalesReport()`
- **Masalah:** kunci tanggal diambil dari `row.created_at.slice(0, 10)`. `created_at` dari Supabase
  berformat ISO UTC (`...Z`), sehingga transaksi pukul 00.00–06.59 WIB (UTC+7) masuk ke hari sebelumnya.
  Contoh: penjualan 25 Des 2026 pukul 00.30 WIB tercatat sebagai tanggal 24 Des.
- **Perbaikan:** ditambahkan helper `localDateKey(new Date(row.created_at))` yang menyusun
  `YYYY-MM-DD` dari komponen tanggal **lokal** perangkat (`getFullYear`, `getMonth`, `getDate`).
- **Verifikasi:** `reportService.test.ts` › "mengelompokkan penjualan per tanggal LOKAL …" —
  data uji dibangkitkan dari komponen waktu lokal agar hasil tidak bergantung zona waktu mesin uji.

## BUG-T4-03 — Pemetaan error `Invalid login credentials` & `invalid jwt` salah pesan

- **Lokasi:** `src/services/_helpers.ts` → `mapError()`
- **Masalah:** pola generik `/INVALID/i` diperiksa lebih dulu daripada pola spesifik. Karena
  "Invalid login credentials" dan "invalid jwt" mengandung kata "invalid", pengguna melihat pesan
  "Data yang dimasukkan tidak valid." alih-alih "Email atau kata sandi salah." / "Sesi berakhir.
  Silakan login kembali."
- **Perbaikan:** urutan pemeriksaan diubah — pola spesifik (`invalid login credentials`,
  `already registered`, `jwt expired|invalid jwt|refresh token`, `duplicate key`, `fetch failed`,
  `password should be`) dicek sebelum pola generik `INVALID`. Selain itu fungsi dipastikan tetap
  mengembalikan `Error` untuk semua cabang.
- **Verifikasi:** `helpers.test.ts` (16 test) dan `authService.test.ts` (10 test) lulus.

## BUG-T4-04 — `initials('  ')` mengembalikan string kosong

- **Lokasi:** `src/lib/utils.ts` → `initials()`
- **Masalah:** nama berisi spasi saja tidak dianggap kosong (`if (!name)` lolos), lalu `split` menghasilkan
  bagian kosong sehingga avatar lingkaran menampilkan teks kosong alih-alih `?`.
- **Perbaikan:** filter bagian kosong setelah `trim().split(/\s+/)`; bila tidak ada bagian, kembalikan `?`.
- **Verifikasi:** `utils.test.ts` › `initials('  ')` → `'?'`.

## BUG-T4-05 — 8 pasangan warna tema gagal kontras WCAG AA

- **Lokasi:** `src/constants/theme.ts`, `src/components/ui/Badge.tsx`
- **Masalah:** audit `scripts/audit-accessibility.cjs` terhadap tema awal menemukan 19/27 pasangan lulus.
  Delapan yang gagal: `textMuted #64748B` di atas `background` (4,43) & `surfaceAlt` (4,34);
  teks putih di atas `success #16A34A` (3,30); `primary #2563EB` di atas `primaryLight #DBEAFE` (4,24);
  `danger #DC2626` di atas `surfaceAlt` (4,41) & `dangerLight` (3,95); `success` di atas `surface` (3,30)
  & `successLight` (3,00).
- **Perbaikan:**
  | Token | Lama | Baru | Alasan |
  | --- | --- | --- | --- |
  | `primaryLight` | `#DBEAFE` | `#E8F1FF` | `primary` di atasnya naik ke 4,54 |
  | `textMuted` | `#64748B` | `#5F6C80` | ≥ 4,86 di background/surfaceAlt/surface |
  | `success` | `#16A34A` | `#15803D` | 4,57 di successLight; 5,02 teks putih di atasnya |
  | `danger` | `#DC2626` | `#B91C1C` | 5,30 di dangerLight; 5,91 di surfaceAlt; 6,47 putih di atasnya |
  | `warningDark` (baru) | — | `#B45309` | dipakai `Badge` tone warning |
  | `infoDark` (baru) | — | `#0369A1` | dipakai `Badge` tone info |
- **Verifikasi:** audit ulang **27/27 lulus** (`docs/evidence/accessibility-audit.json`);
  `theme.test.ts` mengunci 18 pasangan utama dengan ambang 4,5:1; `audit-accessibility-before.json`
  disimpan sebagai bukti sebelum perbaikan.

## BUG-T4-06 — Pressable tanpa `accessibilityRole` / label pada 24 titik

- **Lokasi:** `src/app/cashier/index.tsx` (4), `src/app/purchase/new.tsx` (3),
  `src/components/ui/Card.tsx` (1), `Input.tsx` (2), `Modal.tsx` (2), `SearchBar.tsx` (2),
  `Select.tsx` (3), serta titik lain yang ditemukan audit.
- **Masalah:** dari 23 `Pressable` yang dipindai, hanya 6 memiliki `accessibilityRole`; total 24 pelanggaran
  (role hilang / ikon tanpa label). Pengguna screen reader tidak tahu elemen dapat ditekan dan tidak
  mendapat nama aksi.
- **Perbaikan:**
  - `Card` (dengan `onPress`), `SearchBar` (bersihkan & ikon kanan), `Input` (toggle sandi + ikon kanan),
    tombol stepper/keranjang kasir, tombol hapus/pilih produk purchase — semua diberi `accessibilityRole="button"`
    dan `accessibilityLabel` deskriptif.
  - `Button` size `sm` (tinggi 36 dp) diberi `hitSlop` vertikal 4 dp agar area sentuh efektif mendekati 44 dp.
  - Record Pressable dll. kini **23/23 memiliki role**, pelanggaran **0**.
- **Verifikasi:** `audit-accessibility.cjs` (0 pelanggaran) + test UI komponen terkait.

## BUG-T4-07 — Modal/Select membungkus konten dengan Pressable backdrop; Toast tanpa live region

- **Lokasi:** `src/components/ui/Modal.tsx`, `Select.tsx`, `Toast.tsx`, `SegmentedControl.tsx`
- **Masalah:**
  1. Backdrop `Pressable` membungkus seluruh sheet (`<Pressable backdrop><Pressable sheet>…`),
     sehingga pembaca layar dapat mengumumkan backdrop sebagai satu tombol raksasa dan fokus
     berpotensi keluar dari dialog. Backdrop juga tidak berlabel.
  2. `Select` tidak mengumumkan nilai terpilih/status buka-tutup; opsi tidak menandai `selected`.
  3. `Toast` tidak memiliki `accessibilityRole="alert"`/live region sehingga pesan sukses/gagal
     tidak dibacakan; View perlu `accessible` agar dianggap satu elemen.
  4. Error pada `Select` tidak diumumkan.
- **Perbaikan:** backdrop dijadikan sibling `Pressable` berlabel "Tutup" dengan `position: absolute`
  di bawah sheet (`View accessibilityViewIsModal`), ditambah tombol X berlabel "Tutup";
  `Select` field memakai `accessibilityValue` + `accessibilityState {disabled, expanded}`,
  opsi memakai `accessibilityState.selected`; error memakai `accessibilityRole="alert"` +
  `accessibilityLiveRegion="polite"`; `Toast` memakai `accessible` + role `alert` + live region
  `assertive`; `SegmentedControl` tiap tab berlabel.
- **Verifikasi:** `Modal.test.tsx`, `Select.test.tsx`, `Toast.test.tsx`, `SegmentedControl.test.tsx` lulus;
  audit aksesibilitas 0 pelanggaran.

## BUG-T4-08 — Status awal `useAppState` rapuh bila `AppState.currentState` bukan string

- **Lokasi:** `src/hooks/use-app-state.ts`
- **Masalah:** `useState((AppState.currentState ?? 'active') as AppStateStatus)` — bila nilai
  `AppState.currentState` kebetulan berupa fungsi (mis. mock Jest), React menganggapnya lazy initializer
  dan memanggilnya, menghasilkan `undefined`.
- **Perbaikan:** memakai lazy initializer eksplisit yang memeriksa `typeof AppState.currentState === 'string'`,
  fallback `'active'`.
- **Verifikasi:** `use-app-state.test.ts` (5 test) lulus.

## BUG-T4-09 — File test belum dikenali TypeScript (`Cannot find name 'describe'`)

- **Lokasi:** `tsconfig.json`
- **Masalah:** `tsc --noEmit` melaporkan error TS2593/TS2304 pada file `__tests__` karena tipe global Jest
  tidak disertakan otomatis oleh konfigurasi TS 6 + Expo.
- **Perbaikan:** menambahkan `"types": ["jest", "node"]` di `compilerOptions`.
- **Verifikasi:** `npx tsc --noEmit` → 0 error.

## BUG-T4-10 — `expo-doctor` 19/20: 14 paket SDK 58 tertinggal versi patch/minor

- **Lokasi:** `package.json`, `package-lock.json`, `app.json`
- **Masalah:** setelah dependensi test ditambahkan, `npx expo-doctor` melaporkan
  "Check that packages match versions required by installed Expo SDK" gagal: 14 paket (expo, expo-router,
  react-native, expo-camera, expo-image, dll.) lebih lama dari versi yang diharapkan SDK 58 saat ini.
  Ini bukan disebabkan kode proyek, melainkan rilis patch SDK yang lebih baru.
- **Perbaikan:** `npx expo install --fix` memperbarui paket ke versi yang diharapkan; Expo juga
  menambahkan plugin `expo-image` dan `expo-status-bar` ke `app.json`.
- **Verifikasi:** `npx expo-doctor` → **20/20 lulus**; `tsc` 0 error; `eslint .` 0 error; 210 test lulus;
  export Android ulang sukses.

---

## Catatan Bug yang Tidak Ditemukan (teruji aman)

- `callRpc` tetap memanggil `supabase.rpc` sebagai method (regresi Tahap 1 terkunci test).
- `sale_items` tidak di-query dengan kolom `created_at` (regresi Tahap 3 terkunci test).
- Embed `profiles` di `approvalService` memakai nama FK eksplisit (regresi Tahap 2 terkunci test).
- Store keranjang & toast: tidak ada kebocoran timer; toast auto-dismiss dibersihkan.
- `useDebounced`, `useAppState`, `useNotifications` membersihkan timer/listener saat unmount.

## Rekomendasi Perbaikan Lanjutan (belum dikerjakan, di luar cakupan Tahap 4)

| Prioritas | Temuan | Saran |
| --- | --- | --- |
| Sedang | `npm audit` melaporkan `cross-spawn` (critical, transitif via alat CLI Expo) dan `minimatch`/`glob` (moderate, via `@expo/fingerprint` & Jest) | Pantau rilis patch Expo SDK / Jest; jalankan `npm audit` berkala; tidak memengaruhi runtime aplikasi karena hanya tooling build |
| Rendah | `useMemo`/`React.memo` belum dipakai pada kartu daftar produk | Tambahkan `React.memo` pada `ProductCard` bila daftar produk > 200 item |
| Rendah | `select('*')` masih dipakai di 8 query | Ganti dengan kolom eksplisit bila ukuran baris membesar (mis. `products`) |
