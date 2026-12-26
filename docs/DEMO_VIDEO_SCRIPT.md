# Skrip & Storyboard Demo Video — VoltStore (Tahap 5)

Target: video penjelasan sistem berdurasi **4–5 menit**, rekaman layar aplikasi (Expo Go di
Android atau web statis `dist-web`), resolusi 1080p (16:9 atau 9:16), audio jelas, diunggah
**publik** ke YouTube dengan judul/deskripsi/tag di bawah. Rekaman dibuat oleh tim; dokumen ini
adalah naskah siap pakai.

## Persiapan

1. Siapkan `.env` dengan URL & publishable key Supabase, lalu `npm ci`.
2. Jalankan `npx expo start` dan buka di Expo Go (atau unggah/serve `dist-web` lalu buka di browser).
3. Siapkan tiga akun demo: `owner@voltstore.id` / `Owner1234`, `kasir@voltstore.id` / `Kasir1234`,
   `gudang@voltstore.id` / `Gudang1234` (lihat `docs/EXPO_GO_SETUP.md`).
4. Pastikan data seed tersedia (6 kategori, 3 supplier, 16 produk) dan koneksi internet stabil.
5. Rekaman: `adb shell screenrecord --time-limit 300 /sdcard/voltstore-demo.mp4` (Android) atau
   OBS/Game Bar (Windows). Rekam per segmen agar mudah disunting; tambahkan judul segmen singkat.

## Storyboard & naskah

| Waktu | Segmen | Visual yang direkam | Narasi |
| --- | --- | --- | --- |
| 0:00–0:20 | **Pembuka** | Judul "VoltStore — Aplikasi Mobile Manajemen Toko Elektrik" + logo, lalu layar login | "VoltStore adalah aplikasi mobile manajemen toko elektrik: inventaris, kasir, pembelian, laporan, dan audit dalam satu aplikasi dengan tiga peran pengguna." |
| 0:20–0:40 | **Masalah & solusi** | Slide singkat 5 masalah → solusi (bisa dari poster) | "Awalnya stok sering selisih, harga sulit dicek, dan pemilik tidak bisa memantau dari luar. VoltStore menjawabnya dengan validasi di database, pencarian dan barcode, dashboard mobile, serta hak akses yang ditegakkan lewat Row Level Security." |
| 0:40–1:15 | **Login & RBAC** | Login sebagai Owner; tunjukkan dashboard (omzet, laba kotor, produk terlaris, stok kritis); buka menu lebih/menu owner | "Setelah login, Owner melihat ringkasan bisnis: omzet hari ini, estimasi laba kotor, produk terlaris, dan stok kritis. Hak akses diatur di database, bukan hanya disembunyikan di tampilan." |
| 1:15–1:45 | **Owner: produk, laporan, approval, audit** | Buka Laporan (ganti periode), halaman Approval, Audit Log; tunjukkan tambah/edit produk singkat | "Owner juga mengelola produk dan harga, melihat laporan 7 hari, 30 hari, atau bulanan, menyetujui pembatalan atau koreksi stok, dan menelusuri audit log yang tidak bisa diubah dari aplikasi." |
| 1:45–2:35 | **Kasir: POS & barcode** | Login Kasir → cari produk / scan barcode → tambah ke keranjang → ubah jumlah → diskon → pilih metode bayar → konfirmasi → nota digital | "Di sisi kasir, transaksi berlangsung cepat: cari produk atau scan barcode, atur jumlah, beri diskon, pilih metode pembayaran, lalu simpan. Harga dan stok divalidasi ulang di database, dan nota digital langsung tampil." |
| 2:35–3:05 | **Kasir: riwayat & pembatalan** | Buka Riwayat Transaksi → pilih transaksi → Ajukan Pembatalan → isi alasan | "Kasir bisa melihat riwayat transaksinya sendiri dan mengajukan pembatalan bila terjadi kesalahan. Pembatalan tidak langsung berlaku, melainkan menunggu persetujuan Owner." |
| 3:05–3:50 | **Gudang: stok, penerimaan, opname, koreksi** | Login Petugas Gudang → Dashboard stok kritis → Daftar Stok (filter) → detail produk (riwayat pergerakan) → Penerimaan Barang → Stock Opname/Ajukan Koreksi | "Petugas gudang melihat stok kritis, mencatat penerimaan barang yang langsung menambah stok, dan mengajukan koreksi stok hasil opname. Semua perubahan tercatat sebagai riwayat pergerakan stok." |
| 3:50–4:20 | **Fitur perangkat & ketahanan** | Tampilkan layar Notifikasi, Lokasi Toko (LBS), Sensor, serta banner offline saat mode pesawat | "VoltStore juga memanfaatkan fitur perangkat: notifikasi lokal dan dalam aplikasi, lokasi toko, sensor, panggilan/SMS ke supplier, serta banner offline dengan tombol coba lagi." |
| 4:20–4:50 | **Kualitas, optimasi & penutup** | Slide angka: 210 test, coverage 93,2%, keamanan 100/100, a11y 0 pelanggaran, bundle 8,64 → 4,80 MB, formatter 9,5–26,6×; tampilkan repositori GitHub & poster | "Produk ini diuji dengan 210 test otomatis, audit keamanan 100 dari 100, nol pelanggaran aksesibilitas, dan dioptimalkan: ukuran bundle turun 44,5 persen dan formatter tanggal jadi hingga 26 kali lebih cepat. Kode, dokumentasi, dan poster tersedia di repositori GitHub kelompok TEPRESAK." |

## Judul, deskripsi, dan tag YouTube

**Judul:**
`VoltStore — Demo Aplikasi Mobile Manajemen Toko Elektrik (React Native + Expo + Supabase) | Tugas Besar Pemrograman Mobile`

**Deskripsi:**

```text
VoltStore adalah aplikasi mobile manajemen toko elektrik, inventaris, dan penjualan dengan tiga peran: Owner, Kasir, dan Petugas Gudang. Dibangun dengan React Native + Expo SDK 58 + TypeScript + Expo Router dan backend Supabase (PostgreSQL, Auth, Row Level Security, RPC).

Yang ditampilkan di video:
00:00 Pembuka
00:20 Masalah & solusi
00:40 Login & RBAC Owner
01:15 Produk, laporan, approval, audit
01:45 Kasir: POS & scan barcode
02:35 Riwayat & pengajuan pembatalan
03:05 Gudang: stok, penerimaan, opname, koreksi
03:50 Notifikasi, LBS, sensor, offline
04:20 Kualitas, optimasi & penutup

Hasil terverifikasi:
- 30 suite / 210 test otomatis lulus (coverage statements 93,2%)
- Audit keamanan statis 100/100 (10/10 kontrol)
- Audit aksesibilitas: 27/27 kontras WCAG AA, 23/23 Pressable ber-role, 0 pelanggaran
- Optimasi Tahap 5: bundle Android 8,64 MB → 4,80 MB (-44,5%); formatter Intl 9,46–26,57× lebih cepat; select('*') 8 → 0
- TypeScript & ESLint 0 error, expo-doctor 20/20, web statis final 101 berkas (3,82 MB)

Repositori: https://github.com/arielmuhammad8gmailcomumm/VoltStore_Proyek_Mobile

Tim TEPRESAK — Program Studi Informatika, Fakultas Teknik, Universitas Muhammadiyah Malang:
Muhammad Ariel Syaputra (202410370110480) — Ketua (55%)
I An H Kurnia (202410370110466) — Anggota I (45%)
```

**Tag:** `VoltStore, React Native, Expo, Supabase, TypeScript, aplikasi kasir, manajemen stok, POS
toko, Row Level Security, tugas besar, pemrograman mobile, Universitas Muhammadiyah Malang`

**Thumbnail:** gunakan `docs/Poster_Tahap5_VoltStore.png` (susun ulang ke 1280×720: logo VoltStore
di kiri, 2 ponsel tangkapan layar di kanan, teks "VoltStore — Demo Aplikasi Mobile").
Sebagai alternatif cepat, ambil bagian atas poster dan potong ke rasio 16:9.

## Daftar perekaman (checklist)

- [ ] Layar login berhasil masuk Owner
- [ ] Dashboard Owner terlihat (omzet, laba kotor, produk terlaris, stok kritis)
- [ ] Laporan Penjualan (ganti periode)
- [ ] Approval & Audit Log
- [ ] Kasir: cari produk, scan barcode, keranjang, diskon, metode bayar, simpan, nota
- [ ] Kasir: riwayat & ajukan pembatalan
- [ ] Gudang: dashboard, daftar stok, detail produk, penerimaan barang, opname/koreksi
- [ ] Notifikasi, Lokasi Toko, Sensor, banner offline
- [ ] Slide angka hasil (dari poster) & halaman repositori GitHub

## Draf ringkasan publikasi (untuk formulir Tahap 5)

"Video penjelasan sistem VoltStore (durasi ±4–5 menit) mendemonstrasikan aplikasi mobile
manajemen toko elektrik dengan tiga peran — Owner, Kasir, dan Petugas Gudang — mencakup login
dan RBAC, dashboard dan laporan, POS dengan pencarian dan scan barcode, nota digital, pengajuan
pembatalan, penerimaan barang, stock opname, koreksi stok, audit log, serta fitur perangkat
(notifikasi, LBS, sensor, offline). Video ditutup dengan bukti kualitas (210 test lulus,
coverage 93,2%, audit keamanan 100/100, aksesibilitas 0 pelanggaran) dan hasil optimasi Tahap 5
(bundle 8,64 → 4,80 MB, formatter 9,5–26,6× lebih cepat). Tautan video publik: [isi setelah
diunggah]."

> Catatan: video belum direkam/diunggah pada lingkungan Tahap 5 karena membutuhkan perangkat
> perekaman dan akun YouTube tim. Setelah diunggah, isi tautan pada formulir dan perbarui baris
> "Tautan video publik" di dokumen ini serta `docs/REFLECTION.md` bila diperlukan.
