# Test Case VoltStore — Tahap 4 (Testing & Profiling)

Dokumen ini memuat seluruh test case yang dirancang dan dijalankan pada Tahap 4:
1. **Test case otomatis** (unit, service/API, hook/async, UI & accessibility) — dijalankan dengan Jest + React Native Testing Library dan **lulus 210/210**.
2. **Matriks pengujian manual perangkat & kondisi jaringan** — merupakan protokol siap-pakai. Pengujian pada perangkat fisik **belum dijalankan** karena tidak ada perangkat Android yang terhubung melalui ADB pada lingkungan pengerjaan; kolom *Hasil* disediakan sebagai template.
3. **Test case keamanan (RLS/RPC)** — otomatis secara statis (10/10 kontrol) + SQL siap eksekusi di `supabase/tests/rls_security_tests.sql`.

---

## 1. Ringkasan Hasil Test Otomatis

| Metrik | Hasil |
| --- | --- |
| Jumlah suite | **30** |
| Jumlah test | **210** |
| Lulus / Gagal | **210 lulus / 0 gagal** |
| Waktu eksekusi (CI, tanpa coverage) | ± 7–17 detik |
| Coverage statements | **93,11 %** (541/581) |
| Coverage branches | **79,95 %** (359/449) |
| Coverage functions | **90,71 %** (166/183) |
| Coverage lines | **93,05 %** (482/518) |
| Perintah | `npm test`, `npm run test:coverage` |
| Bukti JSON | `docs/evidence/jest-results.json`, `coverage/coverage-summary.json` |

### 1.1 Daftar suite dan jumlah test

| Suite | File | Test | Lulus | Cakupan utama |
| --- | --- | ---: | ---: | --- |
| UI — Badge | `src/components/ui/__tests__/Badge.test.tsx` | 2 | 2 | Render semua tone badge |
| UI — Button | `src/components/ui/__tests__/Button.test.tsx` | 5 | 5 | Role/label, press, disabled, loading/busy, variasi ukuran |
| UI — Card | `src/components/ui/__tests__/Card.test.tsx` | 3 | 3 | Non-tombol vs tombol, style elemen terluar |
| UI — Input | `src/components/ui/__tests__/Input.test.tsx` | 6 | 6 | Label, error live region, hint, toggle password, ikon kanan |
| UI — ListItem | `src/components/ui/__tests__/ListItem.test.tsx` | 2 | 2 | Tampilan dan perilaku tombol |
| UI — Modal | `src/components/ui/__tests__/Modal.test.tsx` | 4 | 4 | Visible/tersembunyi, tombol Tutup, backdrop, tanpa judul |
| UI — SearchBar | `src/components/ui/__tests__/SearchBar.test.tsx` | 4 | 4 | Input, tombol bersihkan, submit, ikon kanan |
| UI — SegmentedControl | `src/components/ui/__tests__/SegmentedControl.test.tsx` | 2 | 2 | Role tab, state selected, onChange |
| UI — Select | `src/components/ui/__tests__/Select.test.tsx` | 6 | 6 | Field berlabel, placeholder, disabled, buka/pilih opsi, tutup, error alert |
| UI — States | `src/components/ui/__tests__/States.test.tsx` | 5 | 5 | Loading, Empty, Error + aksi/tombol ulang |
| UI — Toast | `src/components/ui/__tests__/Toast.test.tsx` | 3 | 3 | Live region alert, auto-dismiss, banyak toast |
| UI — Tema/kontras | `src/constants/__tests__/theme.test.ts` | 19 | 19 | 18 pasangan warna WCAG AA + touch target 44 |
| Konstanta — Role | `src/constants/__tests__/roles.test.ts` | 8 | 8 | Matriks izin RBAC 3 role, `isRole` |
| Fitur — Navigasi | `src/features/auth/__tests__/nav.test.ts` | 5 | 5 | `roleHome`, `roleGroup`, `ROLE_GROUPS`, `isRoleGroup` |
| Hook — AppState | `src/hooks/__tests__/use-app-state.test.ts` | 5 | 5 | Status awal, transisi, cleanup listener, `useOnForeground` |
| Hook — Debounce | `src/hooks/__tests__/use-debounced.test.ts` | 5 | 5 | Delay default/kustom, pembatalan timer, cleanup unmount |
| Hook — Network | `src/hooks/__tests__/use-network.test.ts` | 5 | 5 | Default online, offline, terhubung tanpa internet |
| Hook — Notifikasi | `src/hooks/__tests__/use-notifications.test.ts` | 7 | 7 | Handler foreground, izin, ditolak permanen, `notify`, `notifyLocal` |
| Lib — Warna | `src/lib/__tests__/color.test.ts` | 5 | 5 | Parsing hex, luminansi, rasio kontras, ambang WCAG |
| Lib — Storage | `src/lib/__tests__/storage.test.ts` | 2 | 2 | SecureStore native, localStorage web |
| Lib — Utils | `src/lib/__tests__/utils.test.ts` | 14 | 14 | Format Rp/angka/tanggal, `cn`, `initials`, `displayName`, `errorMessage`, telepon/SMS |
| Service — Approval | `src/services/__tests__/approvalService.test.ts` | 8 | 8 | Embed FK eksplisit (regresi Tahap 2), argumen RPC, error |
| Service — Auth | `src/services/__tests__/authService.test.ts` | 10 | 10 | Login, daftar, keluar, reset password, profil, subscription |
| Service — Helpers | `src/services/__tests__/helpers.test.ts` | 16 | 16 | `mapError` semua cabang, `checkError`, `callRpc` method binding |
| Service — Lain-lain | `src/services/__tests__/miscServices.test.ts` | 12 | 12 | Inventory, purchase, notification, audit, employee, supplier |
| Service — Produk | `src/services/__tests__/productService.test.ts` | 12 | 12 | Filter `.or()`, sanitasi karakter (BUG-T4-01), CRUD, kategori |
| Service — Laporan | `src/services/__tests__/reportService.test.ts` | 11 | 11 | Dashboard owner/kasir, top products, laporan per tanggal lokal (BUG-T4-02) |
| Service — Penjualan | `src/services/__tests__/salesService.test.ts` | 10 | 10 | `completeSale`, daftar/detail, item, pembatalan |
| Store — Cart | `src/stores/__tests__/cart.test.ts` | 10 | 10 | Tambah/merge, ubah qty, hapus, kosongkan, subtotal, jumlah |
| Store — Toast | `src/stores/__tests__/toast.test.ts` | 4 | 4 | Tambah, tipe, auto-dismiss 3200 ms, dismiss |
| **Total** | **30 suite** | **210** | **210** | |

### 1.2 Regresi bug Tahap 1–3 yang dikunci dengan test

| ID | Bug lama | Test pengunci |
| --- | --- | --- |
| REG-01 | `callRpc` melepas `supabase.rpc` sehingga `this` hilang (`reading 'rest'`) | `helpers.test.ts` › "memanggil supabase.rpc sebagai METHOD" |
| REG-02 | Embed `profiles` pada permintaan approval ambigu | `approvalService.test.ts` › memastikan `profiles!cancellation_requests_requested_by_fkey` dan `profiles!stock_correction_requests_requested_by_fkey` |
| REG-03 | Query `sale_items.created_at` padahal kolom tidak ada | `reportService.test.ts` › select `sale_items` tidak memuat `created_at` |
| REG-04 | `Card` menerapkan `style` ke elemen dalam sehingga grid persen rusak | `Card.test.tsx` › style pada elemen terluar |
| REG-05 | `StyleSheet.absoluteFillObject` tidak tersedia di RN 0.88 | Tidak ada lagi kemunculan di `src/` (dicek lint/typecheck) |

---

## 2. Test Case perangkat & kondisi jaringan

> **Status:** protokol siap dijalankan pada perangkat fisik. Lingkungan Tahap 4 tidak memiliki perangkat ADB, sehingga kolom *Hasil* dan *Tanggal* dikosongkan untuk diisi penguji. Use case "Async/Offline" diuji otomatis pada level hook/service (`use-network.test.ts`, `use-debounced.test.ts`, `use-notifications.test.ts`, `helpers.test.ts`).

### 2.1 Matriks perangkat

| Kode | Perangkat | Kelas | Versi Android | Peran yang diuji | Hasil |
| --- | --- | --- | --- | --- | --- |
| D1 | Android low-end (RAM 2–3 GB, 4 inti) | Low-end | 10–11 (API 29–30) | Kasir + Gudang | ☐ Lulus ☐ Gagal |
| D2 | Android mid-range (RAM 6–8 GB) | Menengah | 13–14 (API 33–34) | Owner + Kasir | ☐ Lulus ☐ Gagal |
| D3 | Android flagship (RAM 12 GB) | Tinggi | 15–16 (API 35–36) | Semua | ☐ Lulus ☐ Gagal |
| D4 | Tablet Android 10" (layar besar) | Tablet | 13+ | Owner | ☐ Lulus ☐ Gagal |
| D5 | iPhone via Expo Go (bila tersedia) | iOS | iOS 16+ | Kasir | ☐ Lulus ☐ Gagal |

### 2.2 Matriks kondisi jaringan

| Kode | Kondisi | Cara simulasi | Ekspektasi |
| --- | --- | --- | --- |
| N1 | Online normal (Wi-Fi 10+ Mbps) | Wi-Fi | Semua data termuat < 3 detik; tidak ada flicker |
| N2 | 4G normal | Data seluler | Perilaku sama dengan N1 |
| N3 | 3G lemah / latensi tinggi (RTT 500–1000 ms, 400 kbps) | Network Link Conditioner / `tc` / mode pesawat berkedip | Loading state tampil; skeleton/teks "Memuat data…" muncul; tidak ada ANR |
| N4 | Offline total (mode pesawat) | Airplane mode | Banner offline muncul; query gagal menampilkan pesan "Tidak ada koneksi internet." + tombol Coba Lagi; input keranjang tetap responsif |
| N5 | Online → Offline di tengah transaksi | Matikan Wi-Fi saat konfirmasi pembayaran | Tombol konfirmasi menampilkan loading lalu pesan error yang dapat ditindaklanjuti; tidak double-charge (RPC idempoten per aksi) |
| N6 | Offline → Online (pulih) | Matikan lalu nyalakan mode pesawat | Banner hilang otomatis; data dapat di-refresh; `useOnForeground` memicu sinkronisasi saat kembali foreground |
| N7 | Pindah Wi-Fi → seluler | Jabat tangan jaringan | Request yang gagal dipetakan ke pesan ramah, retry berhasil |
| N8 | Timeout server lambat (> 10 detik) | Throttle keluar / mock delay | Tidak freeze; UI tetap dapat digulir; error muncul setelah timeout |
| N9 | Koneksi terputus saat scan barcode/notifikasi | Matikan jaringan lalu scan | Aplikasi tidak crash; kegagalan dicatat di log konsol pengembangan |
| N10 | Jam perangkat diubah (zona waktu WIB / UTC) | Ganti zona waktu perangkat | Laporan harian mengikuti tanggal lokal (BUG-T4-02) |

### 2.3 Test case fungsional manual (per peran)

| ID | Peran | Skenario | Langkah | Ekspektasi | Hasil |
| --- | --- | --- | --- | --- | --- |
| TC-001 | Owner | Login valid | Isi `owner@voltstore.id` / `Owner1234` → Masuk | Masuk ke `/owner`, dashboard menampilkan omzet, transaksi, laba kotor | ☐ |
| TC-002 | Owner | Login salah | Email benar, sandi salah | Pesan "Email atau kata sandi salah." (BUG-T4-03) | ☐ |
| TC-003 | Owner | Dashboard | Amati 4 kartu statistik + produk terlaris | Angka sama dengan isi tabel `sales` hari ini | ☐ |
| TC-004 | Owner | Tambah produk | Produk → Tambah → isi form → Simpan | Produk muncul; toast sukses; audit log tercatat | ☐ |
| TC-005 | Owner | Cari produk dengan koma/kurung | Cari `TV, LED (32)` | Daftar tersaring tanpa error "failed to parse logic tree" (BUG-T4-01) | ☐ |
| TC-006 | Owner | Filter stok kritis | Aktifkan filter | Hanya produk `stock_quantity <= min_stock` | ☐ |
| TC-007 | Owner | Buat pembelian | Pembelian → pilih supplier + produk → Simpan | Status `pending`; total sesuai | ☐ |
| TC-008 | Owner | Setujui pembatalan | Approval → setujui permintaan kasir | Stok kembali; status sale `cancelled`; notifikasi ke kasir | ☐ |
| TC-009 | Owner | Laporan 7/30/bulan | Ganti tab SegmentedControl | Grafik/angka berubah; tanggal memakai waktu lokal | ☐ |
| TC-010 | Owner | Ubah role karyawan | Karyawan → ubah role selain diri sendiri | Role berubah; tidak bisa mengubah role sendiri | ☐ |
| TC-011 | Kasir | Login & POS | Login → cari produk → tambah 2 item | Keranjang menampilkan subtotal benar | ☐ |
| TC-012 | Kasir | Scan barcode | Scan `8992755120004` | Produk yang cocok ditambahkan ke keranjang | ☐ |
| TC-013 | Kasir | Qty melebihi stok | Tekan `+` sampai melebihi stok | Toast "Melebihi stok tersedia." | ☐ |
| TC-014 | Kasir | Selesaikan penjualan tunai | Diskon 0, metode cash → Konfirmasi | Nota tampil; stok berkurang; `sales`/`sale_items`/`stock_movements` bertambah | ☐ |
| TC-015 | Kasir | Diskon valid & tidak valid | Isi diskon > subtotal | Validasi menolak dengan pesan | ☐ |
| TC-016 | Kasir | Ajukan pembatalan | Riwayat → detail → Ajukan Pembatalan → isi alasan | Permintaan tersimpan berstatus menunggu | ☐ |
| TC-017 | Kasir | Akses menu owner | Coba buka `/owner` via deep link | Guard mengalihkan ke beranda kasir | ☐ |
| TC-018 | Gudang | Terima barang | Penerimaan → pilih pembelian pending → Terima Barang | Stok bertambah; status purchase `received` | ☐ |
| TC-019 | Gudang | Stock opname | Pilih produk → isi jumlah fisik → Kirim | Pengajuan koreksi menunggu persetujuan | ☐ |
| TC-020 | Gudang | Akses POS | Coba buka `/cashier` | Ditolak guard; RPC menolak `complete_sale` | ☐ |
| TC-021 | Semua | Offline banner | Mode pesawat → buka aplikasi | Banner offline tampil; data cache tetap terlihat bila ada | ☐ |
| TC-022 | Semua | Notifikasi lokal | Izin notifikasi diberikan → picu stok kritis | Notifikasi muncul di system tray | ☐ |
| TC-023 | Semua | Sensor & lokasi | Buka layar Sensor / Lokasi | Data sensor/lokasi tampil; izin diminta saat pertama | ☐ |
| TC-024 | Semua | Telepon/SMS supplier | Supplier → tombol Telepon / SMS | Aplikasi telepon/SMS terbuka dengan nomor terisi | ☐ |

---

## 3. Test Case API / Service (otomatis)

| ID | Service | Skenario | Ekspektasi | Test |
| --- | --- | --- | --- | --- |
| API-01 | `_helpers` | `mapError` untuk `INSUFFICIENT_STOCK: detail` | Pesan memakai detail | `helpers.test.ts` |
| API-02 | `_helpers` | `mapError` untuk `Invalid login credentials` | "Email atau kata sandi salah." | `helpers.test.ts` |
| API-03 | `_helpers` | `callRpc` memanggil `supabase.rpc` dengan `this` terikat | Tidak ada error `reading 'rest'` | `helpers.test.ts` |
| API-04 | `salesService` | `completeSale` argumen RPC lengkap & default | `p_items`, `p_payment_method`, `p_customer_name=null`, `p_discount=0` | `salesService.test.ts` |
| API-05 | `salesService` | `completeSale` error stok | Pesan stok tidak cukup | `salesService.test.ts` |
| API-06 | `salesService` | `getSale` | Menggabungkan header + `sale_items` | `salesService.test.ts` |
| API-07 | `approvalService` | Embed `profiles` FK eksplisit | Select memuat nama FK yang benar | `approvalService.test.ts` |
| API-08 | `approvalService` | `reviewCancellation` / `reviewStockCorrection` | Argumen RPC & pemetaan `FORBIDDEN` | `approvalService.test.ts` |
| API-09 | `productService` | `listProducts` search `,()` | Filter `.or()` tersanitasi | `productService.test.ts` |
| API-10 | `productService` | CRUD + kategori + duplikat | Query benar; pesan duplikat ramah | `productService.test.ts` |
| API-11 | `reportService` | Dashboard owner/kasir | Angka omzet, transaksi, laba kotor, stok kritis | `reportService.test.ts` |
| API-12 | `reportService` | `getTopProducts` | Memakai `sales.id` (bukan `sale_items.created_at`), agregasi, top 5 | `reportService.test.ts` |
| API-13 | `reportService` | `getSalesReport` | Dikelompokkan per tanggal lokal | `reportService.test.ts` |
| API-14 | `authService` | login/signup/signout/reset/profil/subscription | Semua cabang terpetakan | `authService.test.ts` |
| API-15 | Service lain | inventory, purchase, notification, audit, employee, supplier | Query/RPC & argumen benar | `miscServices.test.ts` |

## 4. Test Case Async / Offline (otomatis)

| ID | Hook/komponen | Skenario | Ekspektasi | Test |
| --- | --- | --- | --- | --- |
| ASY-01 | `useNetworkStatus` | Status `{}` belum diketahui | Default online | `use-network.test.ts` |
| ASY-02 | `useNetworkStatus` | `isConnected: false` | `isOffline: true` | `use-network.test.ts` |
| ASY-03 | `useNetworkStatus` | Terhubung WiFi tapi internet tidak terjangkau | `isOffline: true` | `use-network.test.ts` |
| ASY-04 | `useDebounced` | Ketik beruntun dalam 100 ms | Hanya nilai terakhir yang dipakai | `use-debounced.test.ts` |
| ASY-05 | `useDebounced` | Unmount saat timer aktif | `clearTimeout` dipanggil; tidak ada pembaruan state | `use-debounced.test.ts` |
| ASY-06 | `useOnForeground` | Background → active | Callback dipanggil tepat sekali | `use-app-state.test.ts` |
| ASY-07 | `useOnForeground` | Active → active | Callback tidak dipanggil | `use-app-state.test.ts` |
| ASY-08 | `useOnForeground` | Callback berubah | Memakai callback terbaru | `use-app-state.test.ts` |
| ASY-09 | `useNotifications` | Izin ditolak permanen | `permissionDenied: true` | `use-notifications.test.ts` |
| ASY-10 | `toast` store | Auto-dismiss | Hilang tepat setelah 3200 ms (fake timer) | `toast.test.ts`, `Toast.test.tsx` |
| ASY-11 | `ToastHost` | Toast muncul | Role `alert` + live region `assertive` | `Toast.test.tsx` |
| ASY-12 | `storage` | Adapter SecureStore | Native memakai SecureStore; web memakai localStorage | `storage.test.ts` |

## 5. Test Case UI & Aksesibilitas (otomatis)

| ID | Komponen | Skenario | Ekspektasi | Test |
| --- | --- | --- | --- | --- |
| A11Y-01 | Semua pasangan warna tema | Kontras WCAG AA | ≥ 4,5:1 untuk 18 pasangan | `theme.test.ts` |
| A11Y-02 | Touch target | `touchTarget` | ≥ 44 dp | `theme.test.ts` |
| A11Y-03 | `Button` | Role, label, disabled, loading | Terbaca `button`, `disabled`, `busy` | `Button.test.tsx` |
| A11Y-04 | `Input` | Error | `role="alert"` + `accessibilityLiveRegion="polite"` | `Input.test.tsx` |
| A11Y-05 | `Input` | Toggle password | Label berubah "Tampilkan"/"Sembunyikan kata sandi" | `Input.test.tsx` |
| A11Y-06 | `Input` | Ikon kanan tanpa handler | Tidak menjadi tombol | `Input.test.tsx` |
| A11Y-07 | `SearchBar` | Bersihkan & ikon kanan | Keduanya tombol berlabel | `SearchBar.test.tsx` |
| A11Y-08 | `Card` | Dengan `onPress` | Role button, name dari isi anak | `Card.test.tsx` |
| A11Y-09 | `Select` | Field | `accessibilityValue`, `accessibilityState {disabled, expanded}` | `Select.test.tsx` |
| A11Y-10 | `Select` | Opsi | Role button, `state.selected` | `Select.test.tsx` |
| A11Y-11 | `Modal` | Tombol tutup & backdrop | Berlabel "Tutup" | `Modal.test.tsx` |
| A11Y-12 | `SegmentedControl` | Tab | Role tab, `state.selected`, label | `SegmentedControl.test.tsx` |
| A11Y-13 | `States` | Empty/Error actions | Tombol berlabel & berfungsi | `States.test.tsx` |
| A11Y-14 | `ListItem` | `onPress` | Role button, nama aksesibel memuat judul | `ListItem.test.tsx` |

## 6. Cara Menjalankan Ulang

```bash
npm install
npm test                       # 210 test
npm run test:coverage          # + laporan coverage
npm run typecheck              # tsc --noEmit
npm run lint                   # eslint .
npm run audit:a11y             # audit kontras & Pressable
npm run audit:security         # audit keamanan statis
npm run benchmark              # benchmark mikro (Node)
npx expo export --platform android
node scripts/profile-bundle.cjs
npx expo-doctor
```
