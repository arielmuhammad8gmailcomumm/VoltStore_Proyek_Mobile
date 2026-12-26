# VoltStore — Full Project Handoff (AI Context)

> **Tujuan dokumen ini:** merangkum SEMUA percakapan, keputusan, implementasi, perbaikan bug,
> verifikasi, dokumen, dan langkah berikutnya agar AI lain dapat melanjutkan tanpa membaca ulang riwayat chat.

---

## 0. TL;DR

- **Aplikasi:** VoltStore — aplikasi mobile manajemen toko elektrik, inventaris, dan penjualan.
- **Stack:** React Native + TypeScript + **Expo SDK 58** (Expo Go) + **Expo Router**; backend **Supabase**
  (PostgreSQL + Auth + RLS + fungsi database).
- **Role:** Owner, Kasir, Petugas Gudang (RBAC di database, bukan hanya UI).
- **Status verifikasi:** `tsc --noEmit` 0 error · `eslint` 0 masalah · `expo-doctor` 20/20 ·
  `expo export` (bundle Android) sukses · sudah dicoba berjalan di Expo Go oleh pengguna (login/semua role).
- **Lokasi project:** `D:\VOLTSTORE-FULL-PROJECT`
- **Zip:** `D:\VOLTSTORE-FULL-PROJECT.zip`
- **Repo GitHub:** https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile
- **Branch/commit terakhir (saat handoff):** `main` → `a6f13eb` (docs: screenshot repo GitHub).

---

## 1. Identitas & Tautan

| Item | Nilai |
| --- | --- |
| Nama aplikasi | VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan |
| Kelompok | TEPRESAK (Pemrograman Mobile, Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang, 2026) |
| Ketua | Muhammad Ariel Syaputra — NIM 202410370110480 |
| Anggota | I An H Kurnia — NIM 202410370110466 |
| Repositori | https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile |
| Sumber kebutuhan | `D:\ian\Proposal_VoltStore.docx` (SRS/proposal asli) |

**Akun demo (setelah seed):**

| Role | Email | Password |
| --- | --- | --- |
| Owner | `owner@voltstore.id` | `Owner1234` |
| Kasir | `kasir@voltstore.id` | `Kasir1234` |
| Petugas Gudang | `gudang@voltstore.id` | `Gudang1234` |

---

## 2. Ringkasan Produk (bahasa umum)

VoltStore membantu toko listrik mengurus: produk & stok, transaksi penjualan (kasir), pembelian &
supplier, dashboard & laporan, approval (pembatalan & koreksi stok), audit log, pencarian + barcode.
Aplikasi membatasi akses tiap peran di database, dan semua aktivitas penting tercatat.

Alur inti:
1. **Kasir** cari produk / scan barcode → keranjang → diskon → metode bayar → konfirmasi → nota.
   Server menghitung harga & memvalidasi stok (client tidak dipercaya untuk total).
2. **Gudang** terima barang dari pembelian (stok naik) → stock opname → ajukan koreksi stok.
3. **Owner** lihat dashboard/laporan, kelola produk/harga/supplier/karyawan, setujui/tolak approval, lihat audit log.

---

## 3. Teknologi & Versi (terpasang)

- Expo SDK **58** · React Native 0.88.1 · React 19.3.0 · TypeScript ~6.0.3
- expo-router ~58 (tabs via `expo-router/js-tabs`; stack via `expo-router`)
- @supabase/supabase-js ^2.119.2
- @tanstack/react-query ^5.108.4
- react-hook-form ^7.92.0 + @hookform/resolvers ^7.0.9 + zod ^4.6.7
- zustand ^5.1.0
- expo-camera, expo-location, expo-sensors, expo-notifications, expo-network,
  expo-secure-store, expo-haptics, expo-image, expo-font, expo-linking, expo-splash-screen
- @react-native-async-storage/async-storage 2.2.0
- @expo/vector-icons 15.1.1
- react-native-url-polyfill ^4.0.0
- Dev/verifikasi: eslint + eslint-config-expo; **docx** & **pdfkit** (dipakai `--no-save` untuk generator laporan & verifikasi PDF)

> Catatan: daftar dependensi lengkap ada di `package.json`.

---

## 4. Struktur Project (ringkas)

```
VOLTSTORE-FULL-PROJECT/
├─ src/
│  ├─ app/                     # Route Expo Router
│  │  ├─ _layout.tsx           # Provider (QueryClient, Auth, SafeArea) + RootGuard
│  │  ├─ index.tsx             # Redirect berdasarkan sesi/role
│  │  ├─ login.tsx, register.tsx
│  │  ├─ owner/                # Tabs: index(Dashboard), products, reports, approvals, more
│  │  ├─ cashier/              # Tabs: index(POS), transactions, account
│  │  ├─ warehouse/            # Tabs: index(Beranda), stock, receipts, corrections, account
│  │  ├─ product/[id].tsx, product/new.tsx (create/edit via ?id=)
│  │  ├─ supplier/[id].tsx, supplier/new.tsx
│  │  ├─ purchase/[id].tsx, purchase/new.tsx
│  │  ├─ sale/[id].tsx (nota)
│  │  ├─ suppliers.tsx, purchases.tsx, sales.tsx, audit.tsx, employees.tsx  # owner-only (root stack)
│  │  ├─ stock-opname.tsx (warehouse), stock-movements.tsx (owner/warehouse)
│  │  ├─ scan.tsx (semua role; kasir → keranjang, lain → detail produk)
│  │  ├─ profile.tsx, notifications.tsx, location.tsx, sensors.tsx
│  ├─ components/
│  │  ├─ ui/                   # Text, Button, Input, Card, Badge, Divider, Avatar, Screen, Header,
│  │  │                        # Select, SearchBar, SegmentedControl, StatCard, ListItem, Modal, States, Toast
│  │  └─ navigation/tabOptions.ts
│  ├─ features/
│  │  ├─ auth/ (AuthContext, RootGuard, nav)
│  │  ├─ barcode/BarcodeScanner.tsx
│  │  ├─ account/AccountScreen.tsx
│  │  └─ products/common.tsx (ProductCard, stock helpers)
│  ├─ services/                # _helpers, authService, productService, supplierService, inventoryService,
│  │                           # salesService, purchaseService, reportService, approvalService,
│  │                           # auditService, notificationService, employeeService
│  ├─ stores/ (cart.ts, toast.ts)
│  ├─ hooks/ (use-network, use-app-state, use-notifications, use-debounced, use-theme)
│  ├─ lib/ (supabase.ts, storage.ts, queryClient.ts, utils.ts)
│  ├─ types/ (database.ts, supabase.ts, index.ts)
│  └─ constants/ (theme.ts, roles.ts, config.ts)
├─ supabase/
│  ├─ migrations/0001_schema.sql, 0002_rls.sql, 0003_functions.sql
│  ├─ seed.sql
│  ├─ scripts/seed-users.mjs
│  └─ config.toml
├─ docs/                       # 20 dokumen teknis + laporan
├─ ss_ui/                      # 12 screenshot UI (JPG) + github_repo.png
├─ scripts/generate-report.cjs # generator laporan Tahap 3 (docx + pdf)
├─ app.json, babel.config.js, tsconfig.json, eslint.config.js, package.json
├─ .env.example, .gitignore
├─ README.md
└─ HANDOFF.md                  # dokumen ini
```

---

## 5. Database (Supabase)

### Tabel
`profiles`, `categories`, `products`, `suppliers`, `stock_movements`, `purchases`, `purchase_items`,
`sales`, `sale_items`, `cancellation_requests`, `stock_correction_requests`, `approval_records`,
`audit_logs`, `notifications`.

### Enum
`user_role` (owner,cashier,warehouse), `stock_movement_type` (initial,in,out,adjustment,opname),
`purchase_status` (pending,received,cancelled), `sale_status` (completed,cancelled),
`payment_method` (cash,qris,transfer,debit), `request_status` (pending,approved,rejected),
`correction_type` (increase,decrease), `approval_action` (approved,rejected),
`notification_type` (stock_low,approval,general).

### Catatan kolom penting
- `products.stock_quantity` = stok live; perubahan selalu lewat function + tercatat di `stock_movements`.
- **`sale_items` TIDAK punya `created_at`** (hanya id, sale_id, product_id, quantity, unit_price, subtotal).
- `sale_items.product_id` → products; `cancellation_requests`/`stock_correction_requests` punya DUA FK ke
  `profiles` (`requested_by` dan `reviewed_by`) sehingga embed harus menyebut nama FK.

### Fungsi (SECURITY DEFINER, di `0003_functions.sql`)
- `complete_sale(p_items jsonb, p_payment_method text, p_customer_name text, p_discount numeric) returns uuid`
  — validasi role kasir; ambil harga & stok dari DB (`FOR UPDATE`); tulis sales/sale_items; kurangi stok;
  tulis stock_movements; audit; notif stok kritis. Atomik.
- `receive_purchase(p_purchase_id uuid)` — hanya gudang; status pending → received; stok +; movement `in`; audit.
- `request_cancellation(p_sale_id, p_reason) returns uuid` — hanya kasir; buat request pending; notif owner.
- `review_cancellation(p_request_id, p_approve, p_note)` — hanya owner; jika approve kembalikan stok + movement `in`; sales cancelled; approval_records; audit; notif.
- `request_stock_correction(p_product_id, p_correction_type, p_quantity, p_reason) returns uuid` — hanya gudang; notif owner.
- `review_stock_correction(p_request_id, p_approve, p_note)` — hanya owner; cek stok untuk decrease; adjust; movement `adjustment`; approval_records; audit; notif.
- `adjust_stock(p_product_id, p_actual_quantity, p_note)` — owner stock opname (set aktual, delta → movement `opname`).
- Helper internal (execute di-revoke dari client): `log_audit`, `notify_user`, `notify_role`.
- Helper role: `get_user_role()` (SECURITY DEFINER, dipakai RLS).
- Trigger: `handle_new_user` (auth.users → profiles default role cashier), `set_updated_at`,
  `audit_product_price_change` (catat perubahan harga).

### RLS (ringkas, `0002_rls.sql`)
- Semua tabel RLS aktif. `profiles`: baca sendiri/owner; owner update semua; self update tanpa ubah role.
- `categories/products`: select semua user login; tulis owner.
- `suppliers`: select user login; tulis owner.
- `stock_movements`: select owner+gudang; tulis hanya via function.
- `purchases/purchase_items`: select owner+gudang; insert/update owner (purchase_items manage owner).
- `sales/sale_items`: kasir pemilik atau owner; tulis via function.
- `cancellation_requests/stock_correction_requests`: owner atau pemohon; tulis via function.
- `approval_records`: select owner; tulis via function.
- `audit_logs`: select owner / milik sendiri; **tidak ada policy tulis** (immutable, hanya function/trigger).
- `notifications`: own; update own (tandai baca).

---

## 6. Role & Hak Akses (SRS matrix)

| Fitur | Owner | Kasir | Gudang |
| --- | --- | --- | --- |
| Dashboard | Penuh | Terbatas | Ringkas |
| Lihat produk & stok | Ya | Ya | Ya |
| Ubah harga/produk | Ya | Tidak | Tidak |
| Transaksi penjualan | Pantau | Buat | Tidak |
| Terima barang | Pantau | Tidak | Ya |
| Koreksi stok | Setujui | Tidak | Ajukan |
| Laporan | Ya | Tidak | Tidak |
| Approval | Ya | Tidak | Tidak |
| Kelola akun | Ya | Tidak | Tidak |
| Audit log | Semua | Sendiri | Sendiri |

Role guard di UI (`src/constants/roles.ts` + `RootGuard`) hanya untuk UX; keamanan data di RLS + function.

---

## 7. Setup Supabase (manual, ringkas)

1. Buat akun & project di https://supabase.com (region dekat Indonesia).
2. Ambil **Project URL** + **anon/publishable key** → buat file `.env` di root project:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...anon_key...
   ```
3. Jalankan migrasi di SQL Editor **berurutan**: `supabase/migrations/0001_schema.sql` →
   `0002_rls.sql` → `0003_functions.sql` → `supabase/seed.sql`.
4. Buat akun demo: `node supabase/scripts/seed-users.mjs` (butuh `SUPABASE_URL` +
   `SUPABASE_SERVICE_ROLE_KEY` di env, service role JANGAN masuk aplikasi), atau manual di
   Authentication → Users lalu set role:
   ```sql
   update public.profiles set role='owner'
   where id=(select id from auth.users where email='owner@voltstore.id');
   update public.profiles set role='warehouse'
   where id=(select id from auth.users where email='gudang@voltstore.id');
   ```
5. (Opsional demo) matikan **Confirm email** di Authentication → Providers → Email.
6. `npm install` lalu `npx expo start` → scan QR di Expo Go.

**Perbaikan jika profil/role kosong (gejala: login berhasil lalu balik ke login):**
```sql
insert into public.profiles (id, full_name, role)
select u.id, coalesce(nullif(u.raw_user_meta_data->>'full_name',''), u.email), 'cashier'::public.user_role
from auth.users u on conflict (id) do nothing;

update public.profiles p
set role = case u.email
  when 'owner@voltstore.id' then 'owner'::public.user_role
  when 'gudang@voltstore.id' then 'warehouse'::public.user_role
  when 'kasir@voltstore.id' then 'cashier'::public.user_role
  else p.role end
from auth.users u where u.id = p.id;
```

---

## 8. Menjalankan Aplikasi

```bash
npm install
npx expo start          # scan QR dengan Expo Go
npm run typecheck       # tsc --noEmit
npm run lint            # eslint
npx expo-doctor
```

File `.env` **tidak** di-commit (ada di `.gitignore`). `.env.example` tersedia.

---

## 9. Verifikasi & Hasil Uji

- `npx tsc --noEmit` → **0 error**
- `npx eslint .` → **0 masalah**
- `npx expo-doctor` → **20/20 lulus**
- `npx expo export --platform android` → bundle sukses (1521 modul)
- Pengujian runtime di Expo Go oleh pengguna: login semua role, dashboard, transaksi, koreksi stok,
  approval, dsb. **Catatan:** pengujian runtime bergantung pada project Supabase milik pengguna
  (tidak bisa diuji dari lingkungan build ini).

---

## 10. Riwayat Perbaikan Bug (penting untuk AI berikutnya)

1. **Login selalu balik ke halaman login (loop).**
   - Penyebab: profil/role tidak terbaca + pemanggilan query Supabase di dalam callback `onAuthStateChange`
     (rawan deadlock lock auth).
   - Perbaikan: `AuthContext` memuat profil di effect terpisah berdasarkan `userId`; `RootGuard` tidak
     mengarahkan ke `/login` saat role belum ada; `index.tsx` menampilkan "Profil tidak ditemukan" jika role kosong.
   - Selain itu, data `profiles` harus ada — lihat SQL perbaikan di bagian 7.
2. **Grid menu cepat Gudang tepotong/teks vertikal.**
   - Penyebab: komponen `Card` menerapkan `style` (termasuk `width: '31%'`) ke View dalam, bukan ke elemen
     flex (Pressable), sehingga kartu mengecil.
   - Perbaikan: `Card` menerapkan style ke elemen terluar; grid memakai `justifyContent:'space-between'`
     dengan `width:'31.5%'`, label `numberOfLines={2}` + center; banner sapaan ditambahkan.
3. **Error `more than one relationship was found for '..._requests' and 'profiles'`.**
   - Penyebab: tabel request punya 2 FK ke profiles (`requested_by`, `reviewed_by`).
   - Perbaikan: embed eksplisit:
     `requester:profiles!cancellation_requests_requested_by_fkey(...)` dan
     `requester:profiles!stock_correction_requests_requested_by_fkey(...)`.
4. **Menu "Riwayat Stok" / "Stock Opname" hanya reload, tidak pindah layar.**
   - Penyebab: layar ditaruh sebagai "tab tersembunyi" (`href: null`) yang tidak bisa dituju via `router.push`.
   - Perbaikan: dipindahkan ke stack root (`/stock-movements`, `/stock-opname`) dan layar sekunder Owner
     (`/suppliers`, `/purchases`, `/sales`, `/audit`, `/employees`); `RootGuard` diberi `ROLE_ONLY` map.
5. **Error `Cannot read properties of undefined (reading 'rest')` saat kirim koreksi stok.**
   - Penyebab: `callRpc` mengambil `supabase.rpc` ke variabel (kehilangan `this`), padahal supabase-js
     mengakses `this.rest`.
   - Perbaikan: `callRpc` memanggil method pada objek client (`client.rpc(...)`), sehingga `this` terikat.
     Ini memperbaiki semua RPC: complete_sale, receive_purchase, request/review cancellation, request/review
     stock correction, adjust_stock.
6. **Owner dashboard error `sale_items.created_at does not exist`.**
   - Penyebab: `getTopProducts` memfilter `sale_items.created_at` yang tidak ada.
   - Perbaikan: ambil `sales.id` dalam rentang tanggal lebih dulu, lalu `sale_items` dengan `.in('sale_id', ids)`.
7. **Lint/typing issues:** `react-hooks/set-state-in-effect` di `AuthContext` di-disable khusus (data-sync effect);
   `AndroidImportance` di `use-notifications` (import namespace issue) diberi disable + tetap memakai enum;
   beberapa unused import dibersihkan; `Input` tanpa forwardRef (menghindari mismatch tipe RN 0.88);
   `StyleSheet.absoluteFillObject` tidak ada di RN 0.88 → diganti posisi absolut eksplisit.

---

## 11. Dokumen & Artefak yang Sudah Dibuat

- **`docs/` (20 file):** SUPABASE_SETUP, EXPO_GO_SETUP, ARCHITECTURE, DATABASE_SCHEMA, RLS_POLICIES,
  AUTHENTICATION_RBAC, UI_UX_DESIGN, API_INTEGRATION, INVENTORY_AND_SALES, APPROVAL_AUDIT_LOG,
  BARCODE_SCANNER, LBS_SENSOR, TELEPHONY_NOTIFICATION, APP_LIFECYCLE, TESTING, DEPLOYMENT, CHANGELOG,
  REQUIREMENT_TRACEABILITY_MATRIX, SRS_IMPLEMENTATION (plus README di root).
- **`D:\Laporan_Tahap3_VoltStore.docx`** dan **`.pdf`** (18 halaman, ±799 KB / 918 KB) — laporan Tugas Besar
  Tahap 3 dengan gaya mengikuti `Proposal_VoltStore.docx` (Times New Roman 12pt, spasi 1.5, justify,
  indent 1,25 cm, judul bab center bold 14pt, halaman Letter, margin kiri 3 cm, nomor halaman footer),
  berisi jawaban 5 pertanyaan Tahap 3, jobdesk, source code, bukti, **12 screenshot UI per role**
  (Owner 5, Kasir 2, Gudang 5) + **screenshot GitHub** + link repo.
  Salinan di `docs/`. Generator: `scripts/generate-report.cjs` (jalankan `node scripts/generate-report.cjs`;
  perlu `npm install docx pdfkit --no-save`).
- **`D:\VoltStore_Penjelasan_Lengkap.docx`** — penjelasan bahasa awam (untuk dokumen/presentasi).
- **`ss_ui/`** — 12 screenshot UI (`photo_2026-12-01_05-01-01.jpg` … `05-02-15.jpg`) + `github_repo.png`.
  Pemetaan (hasil OCR): Owner (dashboard 01-39, laporan 01-29, supplier list 01-34, detail supplier 01-01,
  lokasi 01-45); Kasir (katalog 01-54, keranjang 01-49); Gudang (dashboard 01-58, stok 02-02,
  detail produk 02-11, scan 02-07, akun 02-15).
- **Form Tahap 3 (untuk diisi manual):** jawaban 5 pertanyaan sudah diberikan di chat (endpoint/DTO/JSON/JWT;
  offline/timeout/retry/error; async anti-ANR; LBS/sensor/telephony/notif/lifecycle; kontribusi & source code).
  Checklist: centang 5/5 (Repository Git, API client & JWT/OAuth, Async/offline handling, LBS dan sensor,
  Telephony/notifikasi/lifecycle). Upload Evidence → `D:\Laporan_Tahap3_VoltStore.pdf` (< 2 MB).

### Pembagian Jobdesk (usulan)
- **Ketua — Muhammad Ariel Syaputra (202410370110480):** backend & database (skema, migrasi SQL, RLS,
  fungsi/trigger), autentikasi JWT & RBAC, service/API Supabase, seed & akun demo, integrasi & QA,
  dokumentasi teknis backend. **Skor 55.**
- **Anggota — I An H Kurnia (202410370110466):** frontend & UI/UX (design system, layar per role + navigasi),
  form & validasi, barcode scanner, LBS, sensor, telephony/SMS, notifikasi, lifecycle, UX offline,
  pengujian tampilan, dokumentasi UI/UX. **Skor 45.** (alternatif setara 50:50)

---

## 12. Git & GitHub

- Repo: https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile (public)
- Branch: `main`
- Commit: `fffd4b0` (first commit) → `ee3d1df` (docs: tautan repo) → `a6f13eb` (docs: screenshot repo)
- `.env` **tidak** di-commit. `.gitignore` mengabaikan node_modules, .env, .expo, dist, dll.
- Catatan autentikasi: push sebelumnya gagal 403 karena kredensial Windows milik akun lain
  (`abubakarhadun`); kredensial dibersihkan, lalu push berhasil setelah login sebagai pemilik repo
  (`arielmuhammad8gmailcomumm`). Jika push lagi 403, login ulang via Git Credential Manager atau pakai PAT.

---

## 13. Batasan & Catatan Jujur

- **Remote push notification** belum dikonfigurasi (butuh FCM/APNs + server); yang ada: local notification
  (expo-notifications) + notifikasi in-app dari tabel `notifications`.
- **Antrean transaksi offline multi-perangkat** tidak diimplementasikan (di luar MVP); offline hanya
  read-only cache + banner + blokir checkout.
- **Client Supabase dibuat untyped** (`createClient` tanpa generic `Database`) karena pengetikan generik
  supabase-js v2 rapuh; tipe domain di-cast di services. Tipe domain tetap ada di `src/types`.
- **Laporan/dashboard** (omzet, top produk, gross profit) dihitung di client dari data Supabase (skala satu toko).
- `expo-router/js-tabs` dipakai untuk Tabs (bukan `Tabs` deprecated dari `expo-router`).
- Model ini tidak bisa melihat gambar; screenshot/OCR dibantu Windows OCR (WinRT) & pypdf untuk verifikasi.
- WordCraft MCP tidak terhubung sebagai tool di sesi ini; dokumen dibuka via menjalankan `wordcraft.exe`
  dan memaksimalkan jendelanya lewat Win32 `ShowWindow`. WordCraft terpasang di
  `C:\Users\abubakar hadun\AppData\Local\Programs\ArtCraft\WordCraft\wordcraft.exe` (v0.18.1).
- `docx` & `pdfkit` dipasang `--no-save` (tidak masuk package.json); generator laporan butuh keduanya.

---

## 14. Hal yang Bisa Dilakukan AI Berikutnya (opsional)

- Tambah pengujian terotomasi (unit/integration) & CI.
- Pindahkan agregasi laporan ke fungsi database agar skalabel.
- Konfigurasi remote push notification (development build + FCM/APNs).
- Tambah halaman/aksi edit produk yang lebih lengkap (hapus permanen sudah diganti nonaktifkan).
- Perbaiki pengetikan Supabase client (generate tipe via `supabase gen types`).
- Tambahkan dokumentasi screenshot/evidence terbimbing di laporan.
- Jika mengubah isi laporan Tahap 3: edit `scripts/generate-report.cjs` lalu `node scripts/generate-report.cjs`.

---

## 15. Peta Cepat Kode Penting

| Keperluan | File |
| --- | --- |
| Supabase client & auth storage | `src/lib/supabase.ts`, `src/lib/storage.ts` |
| Auth context/guard | `src/features/auth/AuthContext.tsx`, `RootGuard.tsx`, `nav.ts` |
| RPC helper & error mapping | `src/services/_helpers.ts` |
| Transaksi kasir | `src/app/cashier/index.tsx`, `src/services/salesService.ts`, `complete_sale` |
| Approval | `src/app/owner/approvals.tsx`, `src/services/approvalService.ts` |
| Koreksi stok | `src/app/stock-opname.tsx`, `src/app/warehouse/corrections.tsx` |
| Barcode | `src/app/scan.tsx`, `src/features/barcode/BarcodeScanner.tsx` |
| LBS / Sensor | `src/app/location.tsx`, `src/app/sensors.tsx` |
| Notifikasi | `src/hooks/use-notifications.ts`, `src/app/notifications.tsx` |
| Lifecycle | `src/hooks/use-app-state.ts` |
| Migrasi DB | `supabase/migrations/0001..0003`, `supabase/seed.sql` |
| Laporan Tahap 3 | `scripts/generate-report.cjs`, `D:\Laporan_Tahap3_VoltStore.*` |

---

## 16. Troubleshooting Cepat

| Gejala | Solusi |
| --- | --- |
| Login berhasil tapi balik ke login | Pastikan baris `profiles` ada & `role` benar (lihat SQL bagian 7). |
| "Profil tidak ditemukan" | Sama: buat/isi profil user di tabel `profiles`. |
| 403 saat push GitHub | Cache kredensial milik akun lain → login ulang sebagai pemilik repo / PAT. |
| Error `reading 'rest'` | Sudah diperbaiki di `callRpc` (jangan detach `supabase.rpc`). |
| `sale_items.created_at does not exist` | Sudah diperbaiki di `reportService.getTopProducts`. |
| Error embed "more than one relationship" | Sudah diperbaiki via nama FK eksplisit di `approvalService`. |
| Menu Riwayat Stok/Opname tidak pindah | Sudah dipindah ke root stack (`/stock-opname`, `/stock-movements`). |
| Laporan tidak ter-generate | `npm install docx pdfkit --no-save` lalu `node scripts/generate-report.cjs`. |
| Perubahan `.env` tidak kebaca | Restart `npx expo start` (`r`). |

---

*Dokumen ini dibuat sebagai ringkasan menyeluruh sesi pengembangan VoltStore. Semua fakta di atas
mengacu pada kondisi kode di `D:\VOLTSTORE-FULL-PROJECT` dan repo GitHub saat handoff.*
