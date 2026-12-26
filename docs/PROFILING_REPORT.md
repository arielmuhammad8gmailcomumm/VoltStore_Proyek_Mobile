# Laporan Profiling VoltStore — Tahap 4

Laporan ini memuat **hasil pengukuran nyata yang dilakukan di lingkungan build** (Node.js,
bundler Metro/Expo, audit statis source) dan **protokol pengukuran perangkat fisik**
(CPU, memori, baterai, frame rate) yang siap dijalankan dengan Android Studio Profiler /
`adb shell dumpsys` ketika perangkat tersedia.

> **Batasan yang jujur:** pada Tahap 4 tidak ada perangkat Android fisik yang terhubung
> melalui ADB dan tidak ada sesi Supabase live. Oleh karena itu angka CPU/memori/baterai/FPS
> **per perangkat tidak diklaim**; yang disajikan adalah hasil terukur di mesin build
> (bagian 1–3) serta protokol + template pencatatan (bagian 4–5).

---

## 1. Lingkungan Pengukuran

| Item | Nilai |
| --- | --- |
| Mesin | 13th Gen Intel(R) Core(TM) i9-13905H, 20 logical CPU |
| RAM total | 32.491 MB |
| OS | Windows 11 (win32 10.0.26300, x64) |
| Node.js | v26.13.1 (npm 11.20.0) |
| Waktu benchmark | 26 Desember 2026 14:04 UTC |
| Perintah | `node scripts/profile-benchmark.cjs` |
| Bukti JSON | `docs/evidence/profiling-benchmark.json`, `docs/evidence/profiling-bundle.json` |

## 2. Benchmark Mikro Jalur Panas (Hot Path)

Metode: tiap operasi dijalankan **19.995 iterasi** (15 blok sampel, 2.000 iterasi pemanasan JIT
lebih dulu). Waktu diukur dengan `process.hrtime.bigint()`.

| Operasi | Iterasi | ops/detik | Mean (µs) | Median (µs) | p95 (µs) | p99 (µs) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `formatCurrency` (Rp, id-ID) | 19.995 | 90.056 | 11,098 | 11,051 | 11,724 | 11,911 |
| `formatNumber` (id-ID) | 19.995 | 52.160 | 19,166 | 19,063 | 20,575 | 21,058 |
| `formatDate` (id-ID) | 19.995 | 18.070 | 55,339 | 49,398 | 72,028 | 76,624 |
| `formatDateTime` (id-ID) | 19.995 | 10.152 | 98,503 | 97,549 | 115,941 | 117,686 |
| `initials` | 19.995 | 902.770 | 1,107 | 0,411 | 3,582 | 9,441 |
| `errorMessage` (Error) | 19.995 | 810.003 | 1,234 | 1,189 | 1,518 | 1,880 |
| `hexToRgb` | 19.995 | 4.997.251 | 0,200 | 0,184 | 0,245 | 0,263 |
| `contrastRatio` (WCAG) | 19.995 | 1.931.399 | 0,517 | 0,524 | 0,577 | 0,584 |
| `meetsWCAG` | 19.995 | 2.065.450 | 0,484 | 0,488 | 0,515 | 0,525 |
| Subtotal keranjang 30 item (`reduce`) | 19.995 | 4.685.413 | 0,213 | 0,217 | 0,240 | 0,264 |
| Filter produk 100 item (kata kunci + stok kritis) | 19.995 | 173.416 | 5,765 | 5,747 | 5,931 | 5,955 |
| Agregasi laporan 500 penjualan per tanggal lokal | 19.995 | 7.050 | 141,840 | 138,423 | 155,078 | 157,710 |

### 2.1 Analisis

1. **Format tanggal adalah biaya terbesar per item daftar.** `formatDate` ± 55 µs dan
   `formatDateTime` ± 99 µs per panggilan (pembuatan `Intl.DateTimeFormat`/`toLocaleDateString`
   di setiap panggilan). Dengan asumsi ± 10–12 baris terlihat per layar, biaya format tanggal
   per frame ≈ **0,6–1,2 ms** — masih jauh di bawah anggaran 16,6 ms (60 FPS) di mesin build.
   Di perangkat low-end (2–3× lebih lambat) tetap ≈ 1,2–3,6 ms, sehingga bukan penyebab jank utama.
   *Optimasi opsional:* cache formatter (`Intl.DateTimeFormat` sekali di tingkat modul) bila
   daftar > 1.000 baris.
2. **Format mata uang & angka** ± 11 µs dan ± 19 µs — ringan; 20 kartu produk ≈ 0,4–0,6 ms.
3. **Filter produk 100 item** ± 5,8 µs (0,006 ms) — pencarian & filter stok kritis di sisi klien
   tidak terasa. Bahkan 1.000 item hanya ± 58 µs.
4. **Agregasi laporan 500 baris** ± 142 µs (0,14 ms) — perubahan BUG-T4-02 (tanggal lokal) tidak
   menambah beban berarti; `new Date` + kunci `YYYY-MM-DD` tetap murah.
5. **Kontras warna (`color.ts`)** ± 0,2–0,5 µs — hanya dipakai script audit & unit test,
   tidak ada di jalur render sehingga nol dampak ke runtime.
6. **Subtotal keranjang** ± 0,21 µs untuk 30 item — render ulang keranjang bukan hotspot.

> Catatan: benchmark mengukur **JavaScript murni di V8 desktop**, bukan render UI native,
> jembatan React Native, jaringan, atau I/O database. Semua angka di atas adalah batas bawah
> biaya; waktu nyata di perangkat ditambah overhead render & bridge.

## 3. Analisis Bundle & Audit Statis

### 3.1 Ukuran bundle Android (`npx expo export --platform android`)

| Komponen | Jumlah | Ukuran |
| --- | ---: | ---: |
| Total file di `dist/` | 47 | **8,64 MB** (9.060.366 byte) |
| Bytecode Hermes (`.hbc`) | 1 | **4,73 MB** (4.841,5 KB) |
| Aset (font, gambar, ikon) | 45 | 4.003,5 KB |
| `metadata.json` | 1 | 3,0 KB |

Bytecode terbesar: `_expo/static/js/android/entry-d7dcee9522c085ed3162678996ae2744.hbc` (4.841,5 KB).
Aset terbesar: `assets/6e4355…` 1.277 KB, `assets/adec7d…` 413,7 KB, `assets/b4eb09…` 380,6 KB
(utama font ikon `@expo/vector-icons` / splash). Untuk kelas aplikasi toko dengan 3 role,
± 40 layar, dan 6 modul native Expo, ukuran bytecode < 5 MB tergolong wajar. Tidak ada bundle
JS terpisah karena Hermes mengompilasi ke bytecode (`.hbc`).

*Pembanding:* baseline sebelum Tahap 4 (sebelum pembaruan patch SDK 58 dan penambahan kode
Tahap 4) melaporkan 1.521 modul pada export awal; setelah pembaruan dependensi jumlah/ukuran
HBC berubah tipis (4,73 MB). Kesimpulan: tidak ada lonjakan ukuran yang signifikan akibat
kode Tahap 4 (hanya utilitas `color.ts` + perbaikan kecil).

### 3.2 Audit statis source (`src/`, 94 file non-test)

| Pola | Jumlah | Interpretasi |
| --- | ---: | --- |
| `FlatList` | 2 | Dipakai pada daftar panjang (produk kasir, opsi select) |
| `ScrollView` | 2 | Hanya untuk form / konten pendek |
| `React.memo` | 0 | **Rekomendasi:** tambahkan pada `ProductCard` bila daftar > 200 item |
| `useMemo` | 7 | Perhitungan turunan ter-memo |
| `useCallback` | 6 | Handler stabil |
| `useRef` | 3 | Ref callback AppState & timer |
| `useEffect` | 13 | Semua memiliki pembersihan bila memakai timer/listener (lihat tabel hook) |
| `setInterval` / `clearInterval` | 0 / 0 | Tidak ada polling berkala → tidak ada timer terus-menerus yang menguras baterai |
| `setTimeout` / `clearTimeout` | 3 / 1 | Timer debounce & notifikasi; debounce dibersihkan saat unmount |
| `addEventListener` | 1 | `AppState` di `use-app-state.ts`; dibersihkan `sub.remove()` |
| `.remove()` / `.unsubscribe()` | 4 | Listener/subscription Auth, AppState, notifikasi |
| `console.*` di source | 0 | Tidak ada log debug berlebih di produksi |
| `.select('*')` | 8 | Query profil/penjualan/dll.; kandidat optimasi kolom eksplisit |
| `Image` dari `react-native` | 0 | Tidak ada pemakaian `Image` legacy |

#### Manajemen resource per hook

| Hook | Timer | Pembersihan |
| --- | ---: | --- |
| `use-app-state.ts` | 0 | 1 (`sub.remove()`) |
| `use-debounced.ts` | 1 (`setTimeout`) | 2 (`clearTimeout` di cleanup) |
| `use-network.ts` | 0 | 0 (langganan internal `expo-network`) |
| `use-notifications.ts` | 0 | 2 (flag `mounted = false` + channel) |
| `use-theme.ts` | 0 | 0 (konstanta) |

**Kesimpulan potensi memory leak:** tidak ditemukan timer tanpa pembersihan, tidak ada
`setInterval` aktif, tidak ada listener `AppState` tanpa `remove()`, dan tidak ada `console.*`
di produksi. Hook `useDebounced` diuji dengan fake timer: setelah unmount, `clearTimeout`
dipanggil dan tidak ada pembaruan state (`use-debounced.test.ts`).

## 4. Protokol Profiling Perangkat Fisik (untuk dijalankan penguji)

> Bagian ini **belum dijalankan** (tidak ada perangkat ADB). Ikuti langkah berikut untuk
> mengisi template bagian 5.

### 4.1 CPU, memori, dan jank (Android Studio Profiler / `adb`)

1. Hubungkan perangkat via USB, aktifkan USB debugging: `adb devices`.
2. Jalankan aplikasi lewat Expo Go (`npx expo start --android`) atau build release.
3. **CPU Profiler:** Android Studio → Profiler → CPU → rekam `Sampled (Java/Kotlin + C/C++)`
   selama 30 detik sambil: login → buka POS → ketik pencarian → scroll 5 layar → checkout.
   Catat: *CPU usage %*, fungsi JS/native teratas, jumlah thread.
4. **Memory Profiler:** rekam heap selama skenario yang sama + 3× buka-tutup layar detail
   produk → paksa GC → catat *Java heap*, *Native*, *Graphics*. Ulangi setelah 10 menit idle
   untuk mendeteksi kebocoran (heap tidak boleh terus naik tanpa batas).
5. **Jank/Frame Timing:** `adb shell dumpsys gfxinfo com.voltstore.app reset` → jalankan scroll
   30 detik → `adb shell dumpsys gfxinfo com.voltstore.app` → catat *Janky frames %*,
   *90th/95th/99th percentile* (target < 5 % janky frames, p95 < 16 ms).
6. **ANR:** `adb shell ls /data/anr/` atau logcat `adb logcat -b events | grep am_anr` — harus 0.

### 4.2 Baterai (`adb shell dumpsys batterystats` / Battery Historian)

1. Isi baterai 100 %, restart perangkat, catat `adb shell dumpsys batterystats --reset`.
2. Jalankan skenario 15 menit: 5 menit idle di beranda kasir, 5 menit transaksi POS,
   5 menit scan barcode + notifikasi.
3. `adb shell dumpsys batterystats > batterystats.txt`, buka di Battery Historian (opsional),
   catat: *mAh terpakai*, *% per jam*, *wakelock*, *GPS usage* (layar peta/lokasi), *wifi/radio*.

### 4.3 Frame rate (GameBench / `dumpsys SurfaceFlinger`)

- `adb shell dumpsys SurfaceFlinger --latency <layer>` atau Android Studio GPU Rendering
  Profile (`adb shell setprop debug.hwui.overdraw show`). Catat FPS rata-rata, p95 frame time,
  dan overdraw (target FPS ≥ 55 pada perangkat menengah, tidak ada frame > 32 ms).

## 5. Template Hasil Pengukuran Perangkat (isi saat pengujian fisik)

| Metrik | D1 Low-end | D2 Mid-range | D3 Flagship | Target |
| --- | --- | --- | --- | --- |
| CPU saat idle (%) | | | | < 5 % |
| CPU saat checkout (%) | | | | < 40 % |
| Peak Java heap (MB) | | | | < 256 MB |
| Peak native heap (MB) | | | | stabil |
| Heap setelah 10 menit idle (MB) | | | | tidak naik monoton |
| Janky frames (%) | | | | < 5 % |
| p95 frame time (ms) | | | | < 16 ms |
| FPS rata-rata POS scroll | | | | ≥ 55 |
| Baterai (% per jam) idle | | | | < 2 %/jam |
| Baterai (% per jam) pemakaian aktif | | | | < 12 %/jam |
| ANR / crash | | | | 0 |
| Waktu cold start (detik) | | | | < 3 s |

## 6. Rekomendasi Optimasi (berdasarkan temuan)

| # | Temuan | Rekomendasi | Dampak |
| --- | --- | --- | --- |
| 1 | `formatDate`/`formatDateTime` ± 55–99 µs per panggilan | Cache `Intl.DateTimeFormat` per locale di tingkat modul | Sedang untuk daftar besar |
| 2 | `React.memo` belum dipakai pada kartu daftar | Bungkus `ProductCard`/`ListItem` dengan `React.memo` | Sedang saat daftar produk panjang |
| 3 | 8 query memakai `.select('*')` | Pilih kolom eksplisit | Kecil (bandwidth/memori) |
| 4 | Bytecode 4,73 MB; aset 4 MB | Pertimbangkan `expo-optimize` untuk gambar/ikon yang tidak terpakai | Kecil–sedang (ukuran unduhan) |
| 5 | `npm audit` melaporkan `cross-spawn` critical transitif (tooling) | Perbarui tooling Expo saat patch tersedia | Tidak berdampak ke runtime |

## 7. Pembaruan Tahap 5 — Hasil Optimasi

Rekomendasi #1–#4 di atas telah dieksekusi pada Tahap 5 dan diukur ulang. Baseline Tahap 4
disimpan di `docs/evidence/profiling-bundle-tahap4.json` dan
`docs/evidence/profiling-benchmark-tahap4.json`; hasil Tahap 5 ada di
`docs/evidence/profiling-bundle.json`, `docs/evidence/optimization-benchmark.json`, dan
`docs/evidence/profiling-benchmark.json`.

### 7.1 Bundle Android (`npx expo export --platform android` + `profile-bundle.cjs`)

| Komponen | Tahap 4 | Tahap 5 | Perubahan |
| --- | --- | --- | --- |
| Total `dist/` | 47 berkas, 8,64 MB (9.060.366 byte) | 29 berkas, 4,80 MB (5.029.579 byte) | **−4.030.787 byte (−44,5 %)** |
| Bytecode Hermes (`.hbc`) | 4,73 MB (4.957.747 byte) | 4,40 MB (4.615.228 byte) | −342.519 byte (−6,9 %) |
| Aset (font/gambar/ikon) | 46 berkas, 4.003,5 KB | 28 berkas, 404,6 KB | **−89,9 %** (18 font ikon tidak terpakai hilang) |
| `select('*')` di source | 8 | 0 | Kolom eksplisit di 8 service |
| `React.memo` di source | 0 | 1 | `ProductCard` di-memo |

Penyebab utama penurunan ukuran: impor ikon diubah dari
`import { Ionicons } from '@expo/vector-icons'` menjadi
`import Ionicons from '@expo/vector-icons/Ionicons'` di 29 berkas layar/komponen sehingga
bundler hanya menyertakan satu berkas font ikon.

### 7.2 Benchmark formatter lama vs baru (`scripts/benchmark-optimization-tahap5.cjs`)

Kedua implementasi diukur bergantian dalam proses yang sama (9 blok × 4.000 iterasi per
implementasi, 2.000 pemanasan) dan keluaran diverifikasi identik untuk semua data uji.

| Operasi | Lama mean (µs) | Baru mean (µs) | Percepatan |
| --- | ---: | ---: | ---: |
| `formatCurrency` | 16,858 | 0,924 | 18,24× |
| `formatNumber` | 27,561 | 1,037 | 26,57× |
| `formatDate` | 86,786 | 9,172 | 9,46× |
| `formatDateTime` | 212,054 | 17,228 | 12,31× |
| `formatTime` | 206,313 | 12,408 | 16,63× |

Catatan metodologi: benchmark mikro terpisah (`profile-benchmark.cjs`) menunjukkan variasi
absolut yang cukup besar antar-run pada laptop (frekuensi CPU/thermal), sehingga kesimpulan
percepatan diambil dari benchmark perbandingan dalam satu proses yang bergantian; angka
absolut benchmark terpisah hanya indikatif.

### 7.3 Validasi ulang setelah optimasi

- `npx tsc --noEmit`: 0 error · `npx eslint .`: 0 error/0 warning · `npx expo-doctor`: 20/20.
- Jest: 30 suite / 210 test lulus; coverage statements **93,2 %** (549/589), branches 79,95 %,
  functions 90,71 %, lines **93,15 %** (490/526).
- Audit keamanan statis 100/100 (10/10 kontrol); audit aksesibilitas 27/27 kontras, 23/23
  Pressable ber-role, 0 pelanggaran.
- `npx expo export --platform web --output-dir dist-web`: sukses, 101 berkas, 3,82 MB,
  37 berkas HTML.
