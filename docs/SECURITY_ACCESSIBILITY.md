# Validasi Keamanan & Aksesibilitas — Tahap 4

Dokumen ini merangkum hasil **validasi keamanan** (RLS, fungsi database, manajemen
secret, penyimpanan sesi) dan **validasi aksesibilitas** (kontras warna WCAG 2.1 AA,
role/label pembaca layar, ukuran target sentuh) untuk aplikasi VoltStore.

Semua angka di bawah berasal dari skrip audit yang dapat dijalankan ulang:

```bash
npm run audit:security      # -> docs/evidence/security-audit.json
npm run audit:a11y          # -> docs/evidence/accessibility-audit.json
```

---

## 1. Validasi Keamanan

### 1.1 Ringkasan hasil

| Metrik | Hasil |
| --- | --- |
| Skor audit keamanan statis | **100 / 100** |
| Kontrol lulus | **10 / 10** |
| Tabel dengan RLS aktif | **14 / 14** |
| Fungsi `SECURITY DEFINER` dengan `search_path` | **11 / 11** |
| RPC bisnis memeriksa `auth.uid()` + role | **7 / 7** |
| File `src/` dipindai untuk secret hardcoded | 124 file, 0 temuan |
| Bukti JSON | `docs/evidence/security-audit.json` |

### 1.2 Rincian 10 kontrol

| Kode | Kontrol | Bukti / Hasil |
| --- | --- | --- |
| RLS-01 | Seluruh tabel di schema `public` mengaktifkan RLS | 14/14 tabel (`ENABLE ROW LEVEL SECURITY`) |
| RLS-02 | `audit_logs` tidak dapat ditulis client (append-only) | Hanya policy `audit_logs_select` (SELECT) |
| RLS-03 | `sales` & `sale_items` tidak punya policy tulis langsung | Penulisan hanya via RPC `SECURITY DEFINER` (`complete_sale`, `review_cancellation`) |
| FN-01 | Semua fungsi `SECURITY DEFINER` menetapkan `search_path` | 11/11; mencegah serangan *search_path hijacking* |
| FN-02 | 7 RPC bisnis memeriksa `auth.uid()` dan role pemanggil | `complete_sale`, `receive_purchase`, `request_cancellation`, `review_cancellation`, `request_stock_correction`, `review_stock_correction`, `adjust_stock` |
| FN-03 | Helper internal tidak dapat dipanggil client | `log_audit`, `notify_user`, `notify_role` → `REVOKE EXECUTE` dari `public`, `anon`, `authenticated` |
| SEC-01 | Tidak ada `service_role` key / secret hardcoded di `src/` | 124 file dipindai, 0 temuan |
| SEC-02 | `.env` diabaikan `.gitignore` dan tidak ter-track Git | `gitignore=ya; ter-track=tidak` |
| SEC-03 | Konfigurasi klien hanya memakai URL + publishable/anon key | `src/constants/config.ts` membaca `EXPO_PUBLIC_SUPABASE_*` |
| SEC-04 | Token sesi disimpan aman di perangkat native | `src/lib/storage.ts` memakai `expo-secure-store` (Keychain/Keystore) |

### 1.3 Model keamanan aplikasi (ringkas)

1. **Autentikasi:** Supabase Auth (`signInWithPassword`, `signUp`, reset password via deep link
   `voltstore://reset-password`). Sesi disimpan lewat adapter `secureStorage` (native: SecureStore,
   web: `localStorage`).
2. **Otorisasi berlapis (defense in depth):**
   - **UI:** `RootGuard` + peta `ROLE_ONLY` mengalihkan pengguna yang membuka route role lain;
     menu disembunyikan berdasarkan `hasPermission` (`src/constants/roles.ts`).
   - **Database (RLS):** policy per tabel berdasarkan `auth.uid()` dan `get_user_role()`
     (`security definer`, `search_path` tetap) — lihat `supabase/migrations/0002_rls.sql`.
   - **RPC:** 7 fungsi bisnis memvalidasi role di dalam transaksi database, sehingga kasir/gudang
     yang memanggil RPC secara langsung (di luar UI) tetap ditolak `FORBIDDEN`.
   - **Integritas data:** `complete_sale` memeriksa stok dengan `FOR UPDATE` dan menolak
     `INSUFFICIENT_STOCK`; `audit_logs` diisi trigger/fungsi internal sehingga tidak bisa dipalsukan client.
3. **Manajemen rahasia:** hanya publishable/anon key yang terpapar ke aplikasi (memang publik);
   `service_role` tidak pernah masuk bundle. `.env` tidak di-commit.
4. **Input & query:** pencarian produk menetralkan karakter sintaks PostgREST `, ( )`
   (BUG-T4-01); semua error server dipetakan ke pesan ramah tanpa membocorkan detail internal
   (`mapError`, `src/services/_helpers.ts`).

### 1.4 Pengujian keamanan runtime (siap dijalankan di Supabase)

File `supabase/tests/rls_security_tests.sql` berisi 2 bagian:

- **Bagian A — katalog (deterministik, tanpa akun):** memverifikasi RLS aktif di semua tabel,
  `audit_logs` hanya SELECT, `sales`/`sale_items` tanpa policy tulis, semua fungsi `SECURITY DEFINER`
  memasang `search_path`, 7 RPC dapat dieksekusi `authenticated`, dan helper internal tidak.
- **Bagian B — skenario dengan akun demo:**
  | Kode | Skenario | Ekspektasi |
  | --- | --- | --- |
  | B1 | Kasir `UPDATE products.sale_price` | 0 baris berubah |
  | B2 | Gudang `INSERT sales` langsung | ditolak RLS (`insufficient_privilege`) |
  | B3 | Kasir `INSERT audit_logs` | ditolak RLS |
  | B4 | Kasir `UPDATE profiles SET role='owner'` | 0 baris berubah |
  | B5 | Kasir membaca `sales` kasir lain | 0 baris |
  | B6 | Kasir memanggil `review_cancellation` | `FORBIDDEN` |
  | B7 | Gudang memanggil `complete_sale` | `FORBIDDEN` |
  | B8 | Kasir `complete_sale` qty > stok | `INSUFFICIENT_STOCK` |

Seluruh file dibungkus `BEGIN; … ROLLBACK;` sehingga tidak mengubah data. Status pada
Tahap 4: **belum dieksekusi** karena tidak ada kredensial Supabase; jalankan di SQL Editor
dan semua baris harus ber-`NOTICE LULUS`.

### 1.5 Temuan `npm audit` (tooling, bukan runtime aplikasi)

`npm audit --omit=dev` melaporkan 21 advisory (1 critical, 20 moderate) yang **semuanya
berasal dari dependensi transitif tooling/build**, bukan kode yang dikirim ke perangkat:

| Paket | Severity | Jalur | Dampak ke aplikasi |
| --- | --- | --- | --- |
| `cross-spawn` | critical | CLI Expo / alat build | Hanya saat tooling menjalankan proses anak di Windows; tidak ada di bundle aplikasi |
| `minimatch`, `glob`, `@expo/fingerprint` | moderate | Expo config plugin | Build-time |
| `jest`, `babel-jest`, `test-exclude`, dll. | moderate | devDependencies (baru ditambahkan Tahap 4) | Tidak ikut ke bundle produksi |

Mitigasi: dependensi SDK 58 sudah diperbarui ke versi terbaru (`npx expo install --fix`),
`expo-doctor` 20/20; pantau patch upstream berikutnya. Tidak ada advisory pada kode aplikasi
(`src/`), Supabase policy, maupun RPC.

### 1.6 Batasan validasi keamanan

- RLS/RPC runtime belum diuji terhadap project Supabase live (kredensial tidak tersedia);
  bukti yang ada: audit statis 10/10 + SQL test siap pakai.
- Remote push notification (FCM/APNs) belum dikonfigurasi; notifikasi yang diuji adalah lokal.
- Uji penetrasi dinamis (mis. OWASP MASVS lengkap) di luar cakupan Tahap 4.

---

## 2. Validasi Aksesibilitas

### 2.1 Ringkasan sebelum vs sesudah perbaikan

| Metrik | Sebelum (baseline) | Sesudah |
| --- | ---: | ---: |
| Pasangan warna kontras WCAG AA lulus | 19 / 27 | **27 / 27** |
| `Pressable` memiliki `accessibilityRole` | 6 / 23 | **23 / 23** |
| Pelanggaran role/label | 24 | **0** |
| Target sentuh minimal | 44 dp (OK) | **44 dp + hitSlop tombol kecil** |
| Bukti | `docs/evidence/accessibility-audit-before.json` | `docs/evidence/accessibility-audit.json` |

Skrip `scripts/audit-accessibility.cjs` memeriksa:
1. **Kontras WCAG 2.1 AA** untuk 27 pasangan token warna yang benar-benar dipakai UI
   (ambang 4,5:1 teks normal; 3:1 teks besar).
2. **Atribut aksesibilitas** seluruh elemen `<Pressable>` di `src/`: wajib punya
   `accessibilityRole`; elemen berisi ikon saja wajib punya `accessibilityLabel`.
3. **Nilai `touchTarget`** di `theme.ts` ≥ 44 dp.

### 2.2 Perbaikan warna (WCAG AA)

| Pasangan / token | Sebelum | Rasio | Sesudah | Rasio |
| --- | --- | ---: | --- | ---: |
| `textMuted` di `background` | `#64748B` | 4,43 ✗ | `#5F6C80` | 4,96 ✓ |
| `textMuted` di `surfaceAlt` | `#64748B` | 4,34 ✗ | `#5F6C80` | 4,86 ✓ |
| Putih di atas `success` | `#16A34A` | 3,30 ✗ | `#15803D` | 5,02 ✓ |
| `primary` di atas `primaryLight` | `#DBEAFE` | 4,24 ✗ | `#E8F1FF` | 4,54 ✓ |
| `danger` di atas `surfaceAlt` | `#DC2626` | 4,41 ✗ | `#B91C1C` | 5,91 ✓ |
| `danger` di atas `dangerLight` | `#DC2626` | 3,95 ✗ | `#B91C1C` | 5,30 ✓ |
| `success` di atas `surface` | `#16A34A` | 3,30 ✗ | `#15803D` | 5,02 ✓ |
| `success` di atas `successLight` | `#16A34A` | 3,00 ✗ | `#15803D` | 4,57 ✓ |

Token baru `warningDark #B45309` (4,51 di `warningLight`) dan `infoDark #0369A1`
(5,17 di `infoLight`) dipakai pada `Badge`. Seluruh 27 pasangan kini lulus; 18 pasangan
utama dikunci dalam `src/constants/__tests__/theme.test.ts` dengan ambang 4,5:1.

### 2.3 Perbaikan role, label, dan live region

| Komponen / layar | Sebelum | Sesudah |
| --- | --- | --- |
| `Card` dengan `onPress` | Pressable tanpa role | `accessibilityRole="button"`; nama dari isi kartu |
| `SearchBar` tombol bersihkan & ikon kanan | role hilang | `role="button"` + label "Bersihkan pencarian" / "Aksi pencarian" |
| `Input` toggle kata sandi | label statis "Tampilkan kata sandi" | role button + label dinamis "Tampilkan"/"Sembunyikan kata sandi" |
| `Input` ikon kanan | Pressable tanpa role/label | role button + label "Aksi <label>"; ikon tanpa handler bukan tombol |
| `Input` error | teks biasa | `accessibilityRole="alert"` + `accessibilityLiveRegion="polite"` |
| `Select` field | role tanpa nilai/status | `accessibilityValue` (label terpilih/placeholder) + `accessibilityState {disabled, expanded}` |
| `Select` opsi | role button tanpa state | role button + label + `accessibilityState.selected` |
| `Select`/`Modal` backdrop | Pressable membungkus sheet, tanpa label | backdrop sibling berlabel "Tutup"; sheet `accessibilityViewIsModal`; tombol X berlabel "Tutup" |
| `Select` error | teks biasa | role `alert` + live region `polite` |
| `Toast` | View biasa | `accessible` + role `alert` + live region `assertive` |
| `SegmentedControl` | tab tanpa label eksplisit | tiap tab `accessibilityLabel` + `accessibilityState.selected` |
| `Button` ukuran `sm` (36 dp) | target sentuh 36 dp | `hitSlop` vertikal 4 dp (efektif 44 dp) |
| Kasir: tombol tambah, stepper `−`/`+`, hapus | role/label hilang | role button + label spesifik per produk |
| Pembelian: hapus baris, tutup picker, pilih produk | role/label hilang | role button + label spesifik |

### 2.4 Checklist aksesibilitas yang divalidasi

| Kriteria | Status | Bukti |
| --- | --- | --- |
| Kontras teks ≥ 4,5:1 (WCAG 1.4.3 AA) | ✅ 27/27 | `accessibility-audit.json`, `theme.test.ts` |
| Nama & role untuk kontrol interaktif (WCAG 4.1.2) | ✅ 23/23 Pressable | audit, test UI komponen |
| Status error diumumkan (live region) | ✅ | `Input.test.tsx`, `Select.test.tsx`, `Toast.test.tsx` |
| State terpilih/terbuka/disabled diumumkan (WCAG 4.1.2) | ✅ | `Select.test.tsx`, `SegmentedControl.test.tsx`, `Button.test.tsx` |
| Target sentuh ≥ 44 dp (WCAG 2.5.5 / pedoman mobile) | ✅ | `theme.test.ts`, `Button.tsx` hitSlop |
| Struktur heading & urutan fokus logis | ✅ (manual review) | `Header`, `RootGuard`, urutan JSX |
| Tidak bergantung warna saja untuk status | ✅ | Badge berisi teks + ikon; toast berisi ikon + teks |
| Teks tidak terpotong pada font besar (Android font scale) | ⚠️ belum diuji perangkat | Protokol manual D1–D5 |
| Pembaca layar TalkBack/VoiceOver langsung | ⚠️ belum diuji perangkat | Protokol manual (`docs/TEST_CASES.md`) |

### 2.5 Protokol uji manual aksesibilitas (perangkat fisik)

1. **TalkBack (Android):** aktifkan Settings → Accessibility → TalkBack. Navigasi seluruh layar
   utama per role dengan usapan kanan/kiri; pastikan setiap tombol dibacakan nama & perannya,
   error input dibacakan, dan modal tidak "membocorkan" fokus ke belakang (backdrop tersembunyi).
2. **Font scale 200 %:** Settings → Display → Font size terbesar; periksa tidak ada teks yang
   terpotong pada kartu produk, tombol, dan nota.
3. **Kontras & buta warna:** aktifkan mode buta warna / grayscale (Developer options →
   Simulate color space) dan kecerahan rendah; pastikan status tetap terbaca dari teks/ikon.
4. **Switch Access / keyboard eksternal:** pastikan semua kontrol dapat difokus & diaktifkan.
5. Catat temuan pada template `docs/TEST_CASES.md` (TC-021/022/023) dan bug log bila ada.
