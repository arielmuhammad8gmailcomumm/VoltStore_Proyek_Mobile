# Poster Final VoltStore — Tahap 5

| Item | Nilai |
| --- | --- |
| Berkas PNG | `docs/Poster_Tahap5_VoltStore.png` (2480×3508 px, ±3,7 MB) dan salinan `D:\Poster_Tahap5_VoltStore.png` |
| Sumber | `docs/poster.html` (HTML/CSS statis, 1240×1754 px dirender 2× dengan Chrome headless) |
| Ukuran cetak | Rasio A4 potret (dapat dicetak A4/A3) |
| Tangkapan layar | `ss_ui/photo_2026-12-01_05-01-39.jpg` (Dashboard Owner), `photo_2026-12-01_05-01-49.jpg` (Keranjang & Checkout), `photo_2026-12-01_05-02-02.jpg` (Daftar Stok Gudang) |

## Cara merender ulang

```powershell
& 'C:\Program Files\Google\Chrome\Application\chrome.exe' --headless=new --disable-gpu `
  --hide-scrollbars --force-device-scale-factor=2 --window-size=1240,1754 `
  --screenshot='D:\VOLTSTORE-FULL-PROJECT\docs\Poster_Tahap5_VoltStore.png' `
  'file:///D:/VOLTSTORE-FULL-PROJECT/docs/poster.html'
```

## Isi poster

- Identitas: VoltStore — Aplikasi Mobile Manajemen Toko Elektrik, Inventaris & Penjualan
  (Kelompok TEPRESAK, Program Studi Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang).
- Masalah → Solusi (5 poin): stok selisih, kesalahan harga, pencarian produk, pemantauan owner,
  pembatasan akses & audit.
- Tiga peran: Owner, Kasir, Petugas Gudang beserta fitur kuncinya.
- Tampilan aplikasi: tiga tangkapan layar peran.
- Hasil terverifikasi: 210 test (30 suite), coverage 93,2%, audit keamanan 100/100, 27/27
  kontras WCAG AA & 0 pelanggaran a11y, bundle −44,5% (8,64 → 4,80 MB), formatter 9,5–26,6×.
- Teknologi: React Native 0.88, Expo SDK 58 + Expo Router, TypeScript, Supabase (PostgreSQL,
  Auth, RLS, RPC), TanStack Query, React Hook Form + Zod, Zustand, Jest 30 · RNTL 14.
- Perjalanan produk Tahap 1–5 dan tautan repositori GitHub.
