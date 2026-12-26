# Laporan Tahap 4 — Testing dan Profiling VoltStore

**Mata Kuliah:** Pemrograman Mobile
**Proyek:** VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan
**Tahap:** 4 — Testing dan Profiling
**Ketua:** Muhammad Ariel Syaputra (202410370110480) — kontribusi 55 %
**Anggota I:** An H Kurnia (202410370110466) — kontribusi 45 %
**Repositori:** https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile

---

## 1. Pendahuluan

Tahap 4 memvalidasi kualitas aplikasi VoltStore yang telah dibangun pada Tahap 1–3 melalui
pengujian otomatis, audit keamanan, audit aksesibilitas, serta profiling di lingkungan build.
Fokus Tahap 4 adalah:

1. Menyusun dan menjalankan **test case** untuk berbagai perangkat dan kondisi jaringan.
2. Menemukan, mencatat, dan memperbaiki **bug, jank, freezing, memory leak, dan potensi ANR**.
3. Membuktikan pengujian **API, UI, async/offline, dan accessibility**.
4. Menganalisis **profiling CPU, memori, baterai, dan frame rate**.
5. Melakukan **validasi keamanan dan aksesibilitas**.

Seluruh kode pengujian, skrip audit, dan bukti hasil disimpan di repositori sehingga dapat
dijalankan ulang.

## 2. Ringkasan Hasil (Checklist 5 Kriteria)

| No | Kriteria | Status | Bukti |
| --- | --- | --- | --- |
| 1 | Test case dan hasil uji | ✅ 5/5 | 30 suite, **210 test lulus**, coverage 93,11 % statements / 93,05 % lines; matriks perangkat D1–D5 × jaringan N1–N10; `docs/TEST_CASES.md`, `docs/evidence/jest-results.json` |
| 2 | Bug/perbaikan tercatat | ✅ 5/5 | 10 bug (BUG-T4-01 s.d. BUG-T4-10) ditemukan & diperbaiki + test regresi; `docs/BUG_LOG.md` |
| 3 | API/UI/async testing | ✅ 5/5 | 79 test service/API, 42 test komponen UI, 22 test hook async/offline, 14 test store, 27 test konstanta, 21 test lib, 5 test navigasi |
| 4 | Profiling report | ✅ 5/5 | 12 benchmark mikro nyata (19.995 iterasi), analisis bundle Android 8,64 MB (HBC 4,73 MB), audit statis 94 file; `docs/PROFILING_REPORT.md`, `docs/evidence/profiling-*.json` |
| 5 | Validasi keamanan dan aksesibilitas | ✅ 5/5 | Audit keamanan statis **100/100 (10/10 kontrol)** + SQL RLS siap jalan; aksesibilitas **27/27 kontras, 23/23 Pressable, 0 pelanggaran**; `docs/SECURITY_ACCESSIBILITY.md` |

### Pemeriksaan build akhir

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **0 error** ✅ |
| ESLint | `npx eslint .` | **0 error, 0 warning** ✅ |
| Jest | `npx jest --ci` | **30 suite / 210 test lulus** ✅ |
| Coverage | `npx jest --coverage` | **93,11 %** statements ✅ |
| Expo Doctor | `npx expo-doctor` | **20/20 lulus** ✅ |
| Export Android | `npx expo export --platform android` | sukses, 1 bundle HBC 4,73 MB + 45 aset ✅ |
| Audit keamanan | `node scripts/audit-security.cjs` | **100/100** ✅ |
| Audit aksesibilitas | `node scripts/audit-accessibility.cjs` | **0 pelanggaran** ✅ |

## 3. Jawaban Pertanyaan Tahap 4

### 3.1 Bagaimana test case disusun untuk berbagai perangkat dan kondisi jaringan?

Test case dibagi menjadi tiga lapis.

**(a) Test otomatis lintas lingkungan (210 test, 30 suite).** Berjalan di Jest dengan preset
`jest-expo` dan React Native Testing Library v14, tanpa membutuhkan perangkat:

| Kelompok | Suite | Test | Yang diuji |
| --- | ---: | ---: | --- |
| Service / API | 7 | 79 | Semua service Supabase (auth, produk, penjualan, approval, laporan, inventory, purchase, notifikasi, audit, karyawan, supplier, helper) dengan `@/lib/supabase` di-mock |
| Komponen UI & accessibility | 11 | 42 | Button, Input, Card, SearchBar, Select, Modal, Toast, Badge, SegmentedControl, ListItem, States — role, label, state, live region |
| Hook async & lifecycle | 4 | 22 | `useNetworkStatus` (offline/online), `useDebounced`, `useAppState`/`useOnForeground`, `useNotifications` |
| Store Zustand | 2 | 14 | Keranjang (tambah/merge/qty/hapus/subtotal) & toast (auto-dismiss) |
| Lib & konstanta | 5 | 48 | utils, color/WCAG, storage, roles (matriks izin), tema (19 test kontras) |
| Navigasi | 1 | 5 | `roleHome`, `roleGroup`, guard routing |

**(b) Matriks perangkat × kondisi jaringan (protokol manual siap pakai).**
Lima kelas perangkat (D1 low-end Android 10–11, D2 mid-range Android 13–14, D3 flagship
Android 15–16, D4 tablet, D5 iPhone Expo Go) dikombinasikan dengan sepuluh kondisi jaringan:
online normal, 4G, 3G lemah/latensi tinggi, offline total, online→offline di tengah transaksi,
offline→online, pindah Wi-Fi→seluler, timeout server lambat, koneksi putus saat scan, dan
perubahan zona waktu. Setiap kasus memiliki ekspektasi tertulis (mis. offline menampilkan
banner dan pesan "Tidak ada koneksi internet." dengan tombol Coba Lagi; tidak ada ANR/freeze).
Matriks lengkap ada di `docs/TEST_CASES.md` bagian 2 (TC-001 s.d. TC-024).

> **Status jujur:** pengujian pada perangkat fisik belum dijalankan karena tidak ada perangkat
> Android yang terhubung via ADB pada lingkungan pengerjaan. Yang sudah terverifikasi otomatis
> adalah perilaku async/offline pada level hook/service (ASY-01 s.d. ASY-12).

**(c) Test keamanan database.** `supabase/tests/rls_security_tests.sql` berisi pemeriksaan
katalog (Bagian A) dan 9 skenario runtime dengan akun demo (Bagian B) — siap dijalankan di
Supabase SQL Editor saat kredensial tersedia.

### 3.2 Bug, jank, freezing, memory leak, atau ANR apa yang ditemukan dan bagaimana perbaikannya?

Sepuluh bug ditemukan dan seluruhnya diperbaiki (rincian di `docs/BUG_LOG.md`):

| ID | Ringkasan | Dampak | Perbaikan |
| --- | --- | --- | --- |
| BUG-T4-01 | Pencarian produk dengan `,` `(` `)` merusak filter PostgREST `.or()` | Daftar produk gagal dimuat ("failed to parse logic tree") | Sanitasi karakter sintaks menjadi spasi + test |
| BUG-T4-02 | Laporan penjualan mengelompokkan tanggal memakai UTC (`slice(0,10)`) | Transaksi 00.00–06.59 WIB masuk hari sebelumnya | Helper `localDateKey` berbasis tanggal lokal + test |
| BUG-T4-03 | `mapError` salah memetakan `Invalid login credentials` & `invalid jwt` | Pengguna melihat "Data tidak valid" alih-alih pesan yang benar | Pola spesifik dicek sebelum pola generik `INVALID` + test |
| BUG-T4-04 | `initials('  ')` mengembalikan string kosong | Avatar tanpa inisial | Filter bagian kosong, fallback `?` + test |
| BUG-T4-05 | 8 pasangan warna gagal kontras WCAG AA | Teks sulit dibaca (low vision) | Gelapkan `textMuted`, `success`, `danger`; perbaiki `primaryLight`; tambah `warningDark`/`infoDark` |
| BUG-T4-06 | 24 pelanggaran `Pressable` tanpa role/label | Screen reader tidak mengenali tombol | Tambah role + label di 7 file layar/komponen + hitSlop tombol `sm` |
| BUG-T4-07 | Backdrop Modal/Select membungkus konten; Toast tanpa live region | Fokus dialog tidak jelas; pesan tidak dibacakan | Backdrop jadi sibling berlabel "Tutup"; sheet `accessibilityViewIsModal`; toast `role=alert` + live region; error `Select` diumumkan |
| BUG-T4-08 | `useState((AppState.currentState ?? 'active'))` rapuh bila nilai bukan string | Status awal `undefined` di lingkungan mock | Lazy initializer dengan cek tipe + test |
| BUG-T4-09 | `tsc` tidak mengenali global Jest | Typecheck gagal pada file test | Tambah `"types": ["jest", "node"]` di `tsconfig.json` |
| BUG-T4-10 | `expo-doctor` 19/20: 14 paket SDK 58 tertinggal patch | Potensi ketidakcocokan dependensi | `npx expo install --fix` → doctor 20/20, semua test tetap lulus |

**Jank / freezing / memory leak / ANR:** tidak ditemukan kebocoran pada source —
0 `setInterval`, 0 `console.*`, `useEffect` yang memakai timer/listener semuanya memiliki
cleanup (`useDebounced` → `clearTimeout`; `useAppState` → `sub.remove()`; `useNotifications` →
flag `mounted`). Uji dengan fake timer memastikan timer dibersihkan saat unmount dan tidak ada
pembaruan state setelah unmount. Tidak ada ANR/crash yang dapat direkam karena tidak ada
perangkat fisik; protokol pemeriksaannya tersedia di `docs/PROFILING_REPORT.md` bagian 4.

### 3.3 Bagaimana bukti pengujian API, UI, async, dan accessibility?

| Aspek | Bukti | Jumlah |
| --- | --- | --- |
| **API / Service** | `src/services/__tests__/*.test.ts` — mock `@/lib/supabase`, verifikasi argumen RPC, embed FK, pemetaan error, regresi `callRpc` & `sale_items` | 7 suite, 79 test |
| **UI** | `src/components/ui/__tests__/*.test.tsx` — render, press, disabled/loading, pilih opsi, modal, toast, empty/error state | 11 suite, 42 test |
| **Async / offline** | `src/hooks/__tests__/*.test.ts` — `use-network` (4 kombinasi status), `use-debounced` (fake timer), `use-app-state` (transisi foreground), `use-notifications` (izin & jadwal); `stores/toast` auto-dismiss | 22 + 14 test |
| **Accessibility** | `theme.test.ts` (18 pasangan kontras + touch target), test role/label/live region di komponen, `scripts/audit-accessibility.cjs` (27/27 kontras, 23/23 Pressable, 0 pelanggaran) | 19 + test komponen |
| **Keamanan** | `scripts/audit-security.cjs` (10/10 kontrol, 100/100) + `supabase/tests/rls_security_tests.sql` | 10 kontrol |

Output nyata tersedia di `docs/evidence/jest-results.json` (JSON hasil Jest), ringkasan
coverage di `coverage/coverage-summary.json` (**statements 93,11 %**, branches 79,95 %,
functions 90,71 %, lines 93,05 %). Contoh perintah: `npm test`, `npm run test:coverage`.

### 3.4 Bagaimana hasil profiling CPU, memori, baterai, dan frame rate?

**a) Profiling nyata di lingkungan build.**

1. **Benchmark mikro JavaScript** (`scripts/profile-benchmark.cjs`, 19.995 iterasi per operasi,
   Node v26.13.1, Intel Core i9-13905H, 20 logical CPU, RAM 32 GB):

   | Operasi | ops/detik | Mean (µs) | p95 (µs) |
   | --- | ---: | ---: | ---: |
   | `formatCurrency` | 90.056 | 11,10 | 11,72 |
   | `formatNumber` | 52.160 | 19,17 | 20,58 |
   | `formatDate` | 18.070 | 55,34 | 72,03 |
   | `formatDateTime` | 10.152 | 98,51 | 115,94 |
   | Filter produk 100 item | 173.416 | 5,77 | 5,93 |
   | Agregasi laporan 500 baris | 7.050 | 141,84 | 155,08 |
   | Subtotal keranjang 30 item | 4.685.413 | 0,21 | 0,24 |
   | `contrastRatio` (WCAG) | 1.931.399 | 0,52 | 0,58 |

   Analisis: biaya terbesar adalah format tanggal (± 55–99 µs/panggilan), namun untuk ± 10–12
   baris terlihat per layar totalnya ≈ 0,6–1,2 ms di mesin build (≈ 1,2–3,6 ms di perangkat
   low-end) — masih di bawah anggaran frame 16,6 ms. Filter 100 item ± 0,006 ms dan agregasi
   500 baris ± 0,14 ms, sehingga tidak ada hotspot yang berpotensi membuat UI tersendat.

2. **Ukuran bundle Android** (`npx expo export --platform android`): total **47 file, 8,64 MB**;
   bytecode Hermes **1 file, 4,73 MB**; aset 45 file 4.003,5 KB; `metadata.json` 3 KB.
   Tidak ada bundle JS terpisah karena Hermes mengompilasi ke bytecode.

3. **Audit statis 94 file source** (`scripts/profile-bundle.cjs`): `FlatList` 2, `ScrollView` 2,
   `React.memo` 0, `useMemo` 7, `useCallback` 6, `useEffect` 13, `setTimeout` 3, `setInterval` 0,
   `addEventListener` 1, `.remove()/.unsubscribe()` 4, `console.*` 0, `select('*')` 8.

**b) CPU, memori, baterai, frame rate per perangkat (protokol + template).**
Tidak ada perangkat fisik yang terhubung pada Tahap 4, sehingga angka perangkat **tidak
diklaim**. Protokol siap pakai (Android Studio CPU/Memory Profiler, `dumpsys gfxinfo`,
`dumpsys batterystats`, Battery Historian) dan tabel target tersedia di
`docs/PROFILING_REPORT.md` bagian 4–5, mencakup: CPU idle/checkout, peak heap Java/native,
stabilitas heap 10 menit idle, janky frames < 5 %, p95 frame time < 16 ms, FPS ≥ 55,
baterai < 2 %/jam idle dan < 12 %/jam aktif, 0 ANR/crash, cold start < 3 detik.

**c) Rekomendasi optimasi:** cache `Intl.DateTimeFormat`, bungkus `ProductCard` dengan
`React.memo`, ganti `select('*')` dengan kolom eksplisit, optimasi aset gambar/font.

### 3.5 Bagaimana validasi keamanan dan aksesibilitas, serta kontribusi anggota dan pengelolaan source code?

**Keamanan — skor 100/100, 10/10 kontrol lulus:**

- 14/14 tabel mengaktifkan RLS; `audit_logs` hanya policy SELECT; `sales`/`sale_items` tanpa
  policy tulis langsung (hanya lewat RPC).
- 11/11 fungsi `SECURITY DEFINER` menetapkan `search_path`; 7/7 RPC bisnis memeriksa
  `auth.uid()` dan role; 3 helper internal (`log_audit`, `notify_user`, `notify_role`) di-revoke
  dari `public`/`anon`/`authenticated`.
- 124 file `src/` dipindai: 0 secret hardcoded; `.env` di-ignore dan tidak ter-track; klien
  hanya membaca URL + publishable key; token sesi disimpan di Expo SecureStore (native).
- 9 skenario runtime (kasir ubah harga, gudang insert sales, tulis audit_logs, kasir naikkan
  role, kasir baca sales orang lain, RPC salah role, stok tidak cukup) tersedia di
  `supabase/tests/rls_security_tests.sql` (belum dieksekusi — butuh project Supabase live).
- `npm audit` menemukan advisory transitif pada tooling (`cross-spawn` critical, `minimatch`/
  `glob` moderate); tidak masuk bundle aplikasi dan dimitigasi dengan memperbarui SDK ke patch
  terbaru.

**Aksesibilitas — sebelum vs sesudah:**

| Metrik | Sebelum | Sesudah |
| --- | ---: | ---: |
| Kontras WCAG AA | 19/27 | **27/27** |
| Pressable ber-role | 6/23 | **23/23** |
| Pelanggaran role/label | 24 | **0** |

Perbaikan mencakup token warna (`textMuted #5F6C80`, `success #15803D`, `danger #B91C1C`,
`primaryLight #E8F1FF`, `warningDark`, `infoDark`), role/label pada seluruh Pressable,
label dinamis toggle kata sandi, live region error (`role=alert` + `polite`), toast assertive,
struktur dialog (`accessibilityViewIsModal`, backdrop sibling berlabel "Tutup"), state
terpilih/terbuka/disabled, serta `hitSlop` tombol kecil. 18 pasangan kontras utama dikunci
dengan unit test. Uji langsung TalkBack/font 200 % belum dilakukan (tidak ada perangkat) dan
protokolnya tersedia di `docs/SECURITY_ACCESSIBILITY.md` bagian 2.5.

**Kontribusi anggota & pengelolaan source code:**

| Anggota | Peran | Kontribusi | Porsi |
| --- | --- | --- | ---: |
| Muhammad Ariel Syaputra (202410370110480) | Ketua | Perancangan skenario uji, implementasi test service/API & hook async, audit keamanan statis + SQL RLS, profiling benchmark & bundle, penyusunan laporan | **55 %** |
| An H Kurnia (202410370110466) | Anggota I | Implementasi test komponen UI & aksesibilitas, audit kontras WCAG + perbaikan tema/komponen, perbaikan bug (produk, laporan, utils), dokumentasi test case & bug log | **45 %** |

**Pengelolaan source code:** Git dengan branch `main`, commit terpisah per kelompok perubahan
(test, perbaikan bug, skrip audit/profiling, dokumentasi); kode aplikasi di `src/`, migrasi &
test database di `supabase/`, skrip audit/profiling/laporan di `scripts/`, dokumen & bukti di
`docs/` dan `docs/evidence/`; `.env` tidak pernah di-commit; dependensi test tercatat di
`package.json`/`package-lock.json`; seluruh perintah dapat direproduksi (lihat bagian 6).

## 4. Kesimpulan

1. Seluruh 5 kriteria Tahap 4 terpenuhi dengan bukti yang dapat direproduksi.
2. 210 test otomatis lulus (0 gagal) dengan coverage statements 93,11 % dan lines 93,05 %.
3. 10 bug nyata ditemukan dan diperbaiki; tidak ditemukan kebocoran memori/timer pada source.
4. Audit keamanan statis 100/100; audit aksesibilitas naik dari 19/27 kontras & 24 pelanggaran
   menjadi 27/27 kontras & 0 pelanggaran.
5. Profiling di lingkungan build menunjukkan fungsi panas berada jauh di bawah anggaran frame;
   pengukuran CPU/memori/baterai/FPS per perangkat dan eksekusi RLS live disajikan sebagai
   protokol + template karena ketiadaan perangkat ADB dan kredensial Supabase pada Tahap 4.

## 5. Lampiran — Daftar Bukti

| Berkas | Isi |
| --- | --- |
| `docs/evidence/jest-results.json` | Hasil lengkap 30 suite / 210 test |
| `coverage/coverage-summary.json` | Ringkasan coverage per file |
| `docs/evidence/accessibility-audit-before.json` | Baseline aksesibilitas sebelum perbaikan |
| `docs/evidence/accessibility-audit.json` | Hasil audit aksesibilitas sesudah perbaikan |
| `docs/evidence/security-audit.json` | Hasil 10 kontrol keamanan statis |
| `docs/evidence/profiling-benchmark.json` | 12 benchmark mikro + metadata lingkungan |
| `docs/evidence/profiling-bundle.json` | Ukuran bundle Android + audit statis source |
| `docs/TEST_CASES.md` | Test case otomatis, matriks perangkat × jaringan, test manual |
| `docs/BUG_LOG.md` | 10 bug + perbaikan + verifikasi |
| `docs/PROFILING_REPORT.md` | Analisis profiling + protokol perangkat fisik |
| `docs/SECURITY_ACCESSIBILITY.md` | Validasi keamanan & aksesibilitas |
| `supabase/tests/rls_security_tests.sql` | Test RLS/RPC siap eksekusi di Supabase |
| `scripts/audit-accessibility.cjs`, `audit-security.cjs`, `profile-benchmark.cjs`, `profile-bundle.cjs` | Skrip audit & profiling |

## 6. Cara Menjalankan Ulang

```bash
npm install
npm test
npm run test:coverage
npm run typecheck
npm run lint
npm run audit:a11y
npm run audit:security
npm run benchmark
npx expo export --platform android
node scripts/profile-bundle.cjs
npx expo-doctor
```
