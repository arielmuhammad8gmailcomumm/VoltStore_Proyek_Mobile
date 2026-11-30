# Panduan Setup Supabase (Langkah demi Langkah)

Panduan ini menjelaskan cara menyiapkan backend VoltStore di Supabase **secara manual**,
mulai dari membuat akun hingga aplikasi bisa login.

---

## 1. Buat Akun Supabase

1. Buka **https://supabase.com** di browser.
2. Klik **Start your project** / **Sign in**.
3. Daftar dengan **GitHub**, **Google**, atau **email + password**.
4. Verifikasi email bila diminta, lalu masuk ke **Dashboard**.

---

## 2. Buat Project Baru

1. Di dashboard, klik **New project**.
2. Isi:
   - **Name**: `VoltStore` (bebas)
   - **Database Password**: buat password kuat, **simpan** (dipakai untuk koneksi DB langsung).
   - **Region**: pilih **Southeast Asia (Singapore)** agar latensi ke Indonesia rendah.
3. Klik **Create new project** dan tunggu ±1–2 menit sampai status **Active**.

---

## 3. Ambil URL & Key (untuk ditempel ke `.env`)

1. Buka **Project Settings** (ikon gerigi) → **API**.
2. Catat dua nilai:
   - **Project URL** → contoh `https://abcdefghijkl.supabase.co`
   - **Project API keys** → **`anon` / `public`** key (atau **Publishable key** `sb_publishable_...`).
3. **JANGAN** memakai `service_role` / `secret` key di aplikasi mobile. Itu hanya untuk seed di server.

---

## 4. Tempel Key ke File `.env` (di root project)

Di folder **`VOLTSTORE-FULL-PROJECT`**, buat file bernama **`.env`** (bukan `.env.example`).
Isinya:

```env
EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijkl.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOi...anon_key_anda...
```

> - Nama variabel **harus** diawali `EXPO_PUBLIC_` agar terbaca oleh aplikasi.
> - `.env` sudah masuk `.gitignore` (tidak ikut ter-commit).
> - Setelah mengubah `.env`, **restart** `npx expo start` (tekan `r` atau hentikan & jalankan ulang).

---

## 5. Jalankan Migrasi Database

Ada **dua cara**. Pilih salah satu.

### Cara A — Lewat SQL Editor (paling mudah, tanpa CLI)

1. Buka **SQL Editor** di sidebar Supabase → **New query**.
2. Buka file `supabase/migrations/0001_schema.sql`, **copy seluruh isinya**, tempel ke
   editor, klik **Run**.
3. Ulangi untuk `0002_rls.sql` (**harus setelah** 0001).
4. Ulangi untuk `0003_functions.sql` (**harus setelah** 0002).
5. Terakhir, buka `supabase/seed.sql`, copy-paste, **Run** (mengisi kategori, supplier, 16 produk).

Urutan WAJIB: **0001 → 0002 → 0003 → seed.sql**.

### Cara B — Lewat Supabase CLI

```bash
npm install -g supabase
supabase login
supabase link --project-ref <PROJECT_REF>   # ref ada di Project Settings > General
supabase db push          # menjalankan semua migrasi di supabase/migrations
# lalu jalankan seed:
supabase db reset --linked   # hati-hati: menghapus data; atau tempel seed.sql di SQL Editor
```

---

## 6. Buat Akun Demo

Pilih salah satu cara.

### Cara A — Script otomatis (disarankan)

Script ini memakai **service role key** (hanya dijalankan di komputer Anda, sekali).

1. Ambil **service_role** key di **Project Settings → API → service_role** (rahasiakan!).
2. Di terminal (PowerShell), dari root project:

   ```powershell
   $env:SUPABASE_URL="https://abcdefghijkl.supabase.co"
   $env:SUPABASE_SERVICE_ROLE_KEY="service_role_key_anda"
   node supabase/scripts/seed-users.mjs
   ```

3. Output akan menampilkan `OK owner@voltstore.id -> owner`, dst.

### Cara B — Manual lewat Dashboard

1. Buka **Authentication → Users → Add user → Create new user**.
2. Buat tiga user (centang **Auto Confirm User**):
   - `owner@voltstore.id` / `Owner1234`
   - `kasir@voltstore.id` / `Kasir1234`
   - `gudang@voltstore.id` / `Gudang1234`
3. Setiap user otomatis dibuatkan baris di `profiles` oleh trigger (role default `cashier`).
4. Set role yang benar lewat **SQL Editor**:

   ```sql
   update public.profiles set role = 'owner'
   where id = (select id from auth.users where email = 'owner@voltstore.id');

   update public.profiles set role = 'warehouse'
   where id = (select id from auth.users where email = 'gudang@voltstore.id');
   -- kasir@voltstore.id sudah default 'cashier'
   ```

---

## 7. (Opsional) Matikan Konfirmasi Email untuk Demo

Agar pendaftaran akun baru langsung bisa login tanpa cek email:

1. **Authentication → Sign In / Providers → Email**.
2. Matikan **Confirm email** → **Save**.

> Untuk produksi, biarkan konfirmasi email aktif.

---

## 8. Jalankan Aplikasi

```bash
npx expo start
```

- Pindai QR code dengan **Expo Go** (Android) atau **Camera** (iOS).
- Login dengan akun demo pada tabel di README.

---

## 9. Verifikasi Cepat

- Login sebagai **Owner** → lihat dashboard (omzet, stok kritis).
- Login sebagai **Kasir** → cari produk, tambah ke keranjang, bayar → nota muncul.
- Login sebagai **Gudang** → menu Penerimaan / Stock Opname / Koreksi.
- Cek **Table Editor** Supabase: setelah transaksi, `sales`, `sale_items`,
  `stock_movements` bertambah dan `products.stock_quantity` berkurang.

---

## Pemecahan Masalah

| Gejala | Penyebab & Solusi |
| --- | --- |
| App menampilkan "Profil tidak ditemukan" | Profil belum ada / role kosong. Jalankan seed-users atau set role manual (langkah 6). |
| Login "Email atau kata sandi salah" | Password/akun salah, atau user belum dikonfirmasi. Aktifkan Auto Confirm / matikan confirm email. |
| Error RLS "permission denied" | Migrasi 0002 belum dijalankan, atau login sebagai role yang tidak berhak. |
| Perubahan `.env` tidak terbaca | Restart `npx expo start`. |
| Fungsi RPC tidak ditemukan | Migrasi 0003 belum dijalankan. |

> Catatan keamanan: `service_role` key **tidak pernah** dipakai di kode aplikasi
> (`src/**`). Hanya `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (anon) yang dipakai client,
> dan keamanan data dijaga oleh RLS + SECURITY DEFINER function.