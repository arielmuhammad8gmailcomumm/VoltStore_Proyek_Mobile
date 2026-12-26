# Video Explainer Interaktif VoltStore

Video explainer bergaya **papan tulis elektrik** (terinspirasi video referensi `IHSANKU_Explainer`)
yang menjelaskan masalah toko elektrik, solusi **VoltStore**, tiga peran pengguna, fitur perangkat,
teknologi frontend/backend, dan bukti kualitas Tahap 5. Video tersedia dalam dua bentuk:

| Bentuk | Berkas | Ukuran | Keterangan |
| --- | --- | --- | --- |
| Video final (linear) | `D:\VoltStore_Explainer_1080p.mp4` (+ salinan `docs/VoltStore_Explainer_1080p.mp4`) | 61,0 MB (63.946.002 byte) | 1920×1080, 30 fps, H.264 + AAC, 03:25,23 |
| Halaman **interaktif** mandiri | `D:\VoltStore_Interactive_Explainer.html` (+ salinan `docs/VoltStore_Interactive_Explainer.html`) | 7,96 MB (7.963.652 byte) | Satu berkas HTML; tanpa server, tanpa internet |

Keduanya menampilkan **stage yang sama** (1920×1080, 205,23 detik, 6.157 frame). Perbedaannya:
MP4 bersifat linear, sedangkan HTML menyediakan play/pause, scrubber, 11 bab yang bisa diklik, dan
**panel Detail Teknologi** per bab.

---

## 1. Spesifikasi video

| Komponen | Nilai |
| --- | --- |
| Durasi | 03:25,23 (205,23 detik) |
| Frame | 6.157 frame @ 30 fps (seek deterministik `VS.seek(t)`) |
| Resolusi | 1920×1080, SAR 1:1, progresif |
| Video | H.264 High, `yuv420p` (TV range, BT.709), ±2,29 Mbps, CRF 17, preset slow |
| Audio | AAC-LC 48 kHz stereo, 192 kbps |
| Narasi | TTS bahasa Indonesia `id-ID-ArdiNeural`, rate `+6%`, pitch `−2Hz` (edge-tts) |
| Musik & SFX | Musik latar elektrik sintesis 104 BPM + SFX zap di setiap transisi bab |
| Loudness | mean −18,1 dB, peak −2,7 dB |
| Gaya visual | Papan tulis navy elektrik + bingkai tembaga, judul kapur tulisan tangan (`Kalam`/`Caveat`), karakter paper-cut bergaris putih, mockup ponsel berisi **screenshot UI asli**, label pelat, stiker/stamp, kilat petir di batas bab |

Font yang dipakai (lokal, dibundel `media/explainer/fonts/`): **Baloo 2** (700/800), **Kalam**
(400/700), **Patrick Hand** (400), **Caveat** (600/700).

## 2. Peta bab (11 scene)

| No | Waktu | Bab | Judul di layar | Isi utama & teknologi yang dijelaskan |
| --- | --- | --- | --- | --- |
| 01 | 00:00–00:12 | Pembuka | TOKO ELEKTRIK, MASIH MANUAL? | Masalah klasik toko elektrik (stok selisih, harga salah hitung, bon hilang) dan janji solusi |
| 02 | 00:12–00:32 | Masalah | LIMA MASALAH UTAMA | Lima masalah operasional yang mendasari kebutuhan sistem |
| 03 | 00:32–00:49 | Solusi | SATU APLIKASI, TIGA PERAN | Satu aplikasi untuk **Owner**, **Kasir**, **Petugas Gudang**; aturan bisnis dijaga di database |
| 04 | 00:49–01:10 | Owner | OWNER: PANTAU DARI MANA SAJA | Dashboard omzet/laba kotor/stok kritis, laporan 7 hari · 30 hari · bulanan, kelola produk & harga, persetujuan, audit log read-only |
| 05 | 01:10–01:34 | Kasir | KASIR: CEPAT, TANPA SALAH HITUNG | Cari/scan → keranjang → jumlah → diskon → bayar → simpan; **`complete_sale()`** memvalidasi ulang harga & stok di database; nota digital; pembatalan butuh persetujuan Owner |
| 06 | 01:34–01:51 | Gudang | GUDANG: STOK SELALU TERKONTROL | Stok kritis, penerimaan barang & stock opname, koreksi stok dengan persetujuan Owner, tabel **`stock_movements`** yang auditable |
| 07 | 01:51–02:04 | Perangkat | TERHUBUNG DENGAN PERANGKAT | **expo-camera** (scan barcode), **expo-location** (GPS toko), **expo-sensors**, **expo-notifications**, **expo-network** + banner offline & tombol "Coba lagi", **Linking** (telepon/SMS supplier), **AppState** |
| 08 | 02:04–02:25 | Teknologi | TEKNOLOGI: FRONTEND & STATE | **React Native 0.88 + Expo SDK 58**, **Expo Router** + **TypeScript** (35 rute layar), **Zustand** (state), **TanStack Query** (data jaringan), **React Hook Form + Zod** (form), komponen aksesibel, **Jest 30 + RNTL 14** |
| 09 | 02:25–02:48 | Backend | TEKNOLOGI: BACKEND & KEAMANAN | **Supabase** (PostgreSQL, Auth, API), **Row Level Security di 14 tabel**, **7 RPC atomik** (`complete_sale`, `receive_purchase`, `request_cancellation`, `review_cancellation`, `request_stock_correction`, `review_stock_correction`, `adjust_stock`), API perangkat Expo, **SecureStore** untuk token sesi |
| 10 | 02:48–03:09 | Kualitas | TERUJI & TEROPTIMASI | **30 suite / 210 test lulus**, coverage **93,2%** statements (lines 93,15%), audit keamanan **100/100**, **0 pelanggaran** aksesibilitas (27/27 kontras, 23/23 Pressable ber-role), bundle **8,64 → 4,80 MB (−44,5%)**, aset −89,9%, formatter tanggal & angka **9,46–26,57× lebih cepat** |
| 11 | 03:09–03:25 | Penutup | VOLTSTORE | Ringkasan, repositori GitHub Kelompok TEPRESAK, terima kasih |

Daftar teknologi wajib yang tercakup: React Native 0.88, Expo SDK 58, Expo Router, TypeScript,
Zustand, TanStack Query, React Hook Form + Zod, Supabase (PostgreSQL, Auth, RLS 14 tabel, 7 RPC
atomik), perangkat (expo-camera, expo-location, expo-sensors, expo-notifications, expo-network,
Linking, AppState, SecureStore), Jest 30 + RNTL 14, serta angka kualitas/optimasi Tahap 5.

## 3. Halaman interaktif (`VoltStore_Interactive_Explainer.html`)

Cara membuka: **klik dua kali** berkas HTML (Chrome/Edge/Firefox). Tidak perlu server, internet,
atau berkas pendamping — CSS, JavaScript, 6 font WOFF2, 6 screenshot UI, dan audio `mix.m4a`
sudah tertanam sebagai data URI di dalam satu berkas.

| Kontrol | Fungsi |
| --- | --- |
| Tombol putar / jeda, atau **Spasi** / **K** | Memutar dan menjeda video beserta audio (`mix.m4a`) |
| Klik atau seret **scrubber** | Lompat ke waktu mana pun; audio dan animasi langsung sinkron |
| **← / →** | Geser ±2 detik; **Shift + ← / →** geser ±5 detik |
| **Home / End** | Lompat ke awal / akhir |
| Daftar **Alur Bab** di panel kanan | Klik salah satu dari 11 bab untuk lompat ke bab tersebut |
| Tombol **Detail Teknologi** atau tombol **D** | Tampilkan / sembunyikan panel kanan; stage otomatis membesar memenuhi layar |
| Tombol **Layar Penuh** atau tombol **F** | Masuk / keluar mode layar penuh |

Panel **Detail Teknologi** menampilkan: judul bab, ringkasan satu kalimat, nomor & nama bab,
kartu-kartu teknologi (4–5 kartu per bab: mis. `complete_sale()`, RLS, `stock_movements`,
`expo-camera`, Zustand, TanStack Query, Supabase, 7 RPC, SecureStore, angka kualitas), dan daftar
seluruh bab yang dapat diklik. Ikon panah / label ringkas pada tiap kartu memberi konteks cepat.

Catatan versi sumber (`media/explainer/stage.html`): jika dibuka lewat server statis yang mendukung
HTTP Range (mis. VS Code Live Server atau `npx serve .`), audio ikut termuat. Server statis tanpa
Range (mis. `python -m http.server`) membuat audio gagal dimuat; halaman otomatis memakai jam
fallback sehingga video tetap berjalan (tanpa suara). Versi HTML mandiri tidak terkena masalah ini.

## 4. Struktur sumber & pipeline

```
media/explainer/
  stage.html          # shell stage 1920x1080 + chrome interaktif + pustaka simbol SVG
  stage.css           # gaya stage, animasi, topbar/bottombar/panel
  timeline.js         # VS_TIMELINE: 11 scene, durasi, voStart, beats (kata -> detik)
  chars.js            # karakter paper-cut SVG (garis putih)
  scenes-a.js         # s01-s04 + helper animasi/ikon/plate
  scenes-b.js         # s05-s08
  scenes-c.js         # s09-s11
  stage.js            # engine deterministik VS.seek(t) + shell interaktif + data panel 11 bab
  fonts/              # fonts.css + 7 berkas WOFF2 lokal
  audio/              # mix.m4a final (+ music.wav/zap.wav dan TTS s01..s11.mp3 sumber)
scripts/explainer/
  scenes.json         # naskah narasi 11 scene
  tts.py              # menghasilkan TTS + vo-durations.json + vo-words.json
  vo-durations.json, vo-words.json
  make-audio.cjs      # sintesis musik & SFX lalu mix dengan VO -> audio/mix.m4a
  build-timeline.cjs  # menyusun timeline.js + mix-plan.json
  preview.cjs         # QA geometri otomatis pada banyak titik waktu (screenshot + laporan)
  probe.cjs           # mengukur bounding box elemen untuk diagnosis
  check-beats.cjs     # memvalidasi semua beat:NAME animasi ada di timeline
  check-interactive.cjs # QA chrome interaktif (klik bab, scrub, keyboard, audio, panel, resize)
  render.cjs          # render frame-by-frame via puppeteer-core + ffmpeg (paralel per segmen)
  bundle-standalone.cjs # bundel semua aset menjadi satu berkas HTML mandiri
  check-bundle.cjs    # uji bundel lewat file:// tanpa jaringan
  check-sync.cjs      # bandingkan frame MP4 vs screenshot stage live (SSIM)
```

Alur produksi:

1. **Naskah → TTS**: `scripts/explainer/tts.py` menghasilkan 11 berkas narasi dan stempel waktu
   kata (WordBoundary) → `vo-words.json`; `build-timeline.cjs` mengubahnya menjadi `timeline.js`
   (durasi tiap bab, `voStart`, `beats` per kata) dan `mix-plan.json`.
2. **Audio**: `make-audio.cjs` menyintesis musik latar 104 BPM + SFX zap, menempatkan tiap VO
   sesuai `mix-plan`, lalu mencampurnya menjadi `media/explainer/audio/mix.m4a` (205,73 detik).
3. **Stage deterministik**: setiap animasi memakai atribut `data-at="beat:kata+offset"` atau
   waktu absolut; fungsi `VS.seek(t)` menetapkan keadaan seluruh scene secara deterministik
   (tanpa ketergantungan jam dinding), sehingga frame ke-*n* selalu identik.
4. **QA**: `preview.cjs all` memeriksa 35 titik waktu (akhir/awal scene dan tengah bab) untuk
   elemen keluar frame, teks terpotong/overflow, elemen menonjol keluar kartu, kartu bertumpuk,
   dan teks bertumpuk; `check-beats.cjs`, `check-interactive.cjs`, `check-bundle.cjs` menguji
   seluruh beat, chrome interaktif, dan bundel mandiri.
5. **Render**: `render.cjs --workers 5` membagi 6.157 frame menjadi 5 segmen, tiap worker
   (Chrome headless + puppeteer-core, viewport 1920×1080) menangkap JPEG per frame lewat CDP dan
   menyuapinya ke `ffmpeg` (libx264, CRF 17, preset slow, BT.709 TV range), lalu segmen
   digabung (`concat -c copy`) dan di-mux dengan `mix.m4a` (AAC 192 kbps, `+faststart`).
6. **Bundel**: `bundle-standalone.cjs` menanam CSS, font, 6 screenshot, audio, dan semua JS ke
   dalam satu HTML (`window.__VS_BUNDLED__ = true`, tombol "Sumber" disembunyikan).

## 5. Perintah

```powershell
# QA geometri seluruh titik waktu
node scripts/explainer/preview.cjs all

# Validasi beat animasi & chrome interaktif
node scripts/explainer/check-beats.cjs
node scripts/explainer/check-interactive.cjs

# Bundel HTML mandiri + verifikasi via file:// (tanpa jaringan)
node scripts/explainer/bundle-standalone.cjs
node scripts/explainer/check-bundle.cjs

# Render ulang MP4 final (default 5 worker -> D:\VoltStore_Explainer_1080p.mp4 + salinan docs\)
node scripts/explainer/render.cjs --workers 5
# Uji cepat beberapa frame:
node scripts/explainer/render.cjs --from 150 --to 209 --out media\explainer\preview\test.mp4 --no-copy

# Validasi sinkronisasi frame (SSIM video vs stage live)
node scripts/explainer/check-sync.cjs
```

Prasyarat: Node.js 20+ (diuji dengan Node 26.13.1), Google Chrome terpasang di
`C:\Program Files\Google\Chrome\Application\chrome.exe` (atau atur `CHROME_PATH`), `ffmpeg` di
`PATH`, dan `puppeteer-core` terpasang (`npm i --no-save puppeteer-core` — tidak menambah
dependensi aplikasi). Untuk meregenerasi narasi TTS diperlukan Python + `edge-tts` (opsional;
berkas audio jadi sudah tersedia).

## 6. Verifikasi yang sudah dijalankan

- **QA geometri** (`preview.cjs all`): 35 titik waktu, **0 isu** (setelah perbaikan tata letak
  s01, s03, s05, s06, s08, s09 dan validasi beat).
- **Validasi beat** (`check-beats.cjs`): 253 animasi, 0 beat hilang, 0 peringatan; 1 swap
  crossfade (3 gambar di s05).
- **Chrome interaktif** (`check-interactive.cjs`): klik bab, seret scrubber, Home/←/Shift+←,
  play/pause dengan audio `mix.m4a` (`readyState` 4, sinkron tanpa fallback), toggle panel,
  resize — **0 error**.
- **Bundel mandiri** (`check-bundle.cjs`, lewat `file://`): mode `bundled` aktif, 8/8 gambar
  (6 berkas unik) termuat dari data URI, 6 wajah font termuat, audio data URI (±6,6 juta
  karakter) diputar sinkron, **0 request ke jaringan**, **0 error**.
- **Render final**: 6.157 frame selesai dalam **4 menit 9 detik** (5 worker). `ffprobe`: H.264
  High 1920×1080 `yuv420p` (TV, BT.709) 30 fps, 6.157 frame; AAC-LC 48 kHz stereo 191 kbps;
  durasi 205,23 detik; ukuran 61,0 MB. `blackdetect` dan `silencedetect` (−45 dB, ≥2 detik)
  tidak menemukan segmen kosong; `volumedetect`: mean −18,1 dB, max −2,7 dB.
- **Sinkronisasi frame** (`check-sync.cjs`): SSIM frame MP4 vs screenshot stage live
  0,921–0,926 pada frame 0, 1232, 2464, 3695, 4926, dan 6156 (mencakup semua batas segmen
  worker dan frame terakhir).
- **Kode proyek**: `npx tsc --noEmit` 0 error, `npx eslint .` 0 error/0 warning, `npm test`
  30 suite / 210 test lulus (kode aplikasi di `src/` tidak diubah untuk video ini).

## 7. Catatan & batasan

- Gaya visual terinspirasi referensi papan tulis, tetapi seluruh karakter, ikon, latar, dan
  animasi digambar ulang secara orisinal sebagai SVG/CSS.
- Narasi dihasilkan TTS (bukan rekaman suara manusia); angka dan istilah mengikuti laporan
  Tahap 5 (`docs/REFLECTION.md`, `docs/RELEASE_NOTES.md`).
- Interaktivitas penuh hanya ada pada berkas HTML; MP4 adalah video linear biasa.
- Audio MP4 berdurasi 205,73 detik (dipangkas `-shortest` mengikuti video 205,23 detik);
  lead narasi 0,65 detik dan ekor 0,70 detik di akhir video.
