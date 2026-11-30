# Implementasi SRS VoltStore

Dokumen ini memetakan **SRS/Proposal VoltStore** ke implementasi nyata pada source code.

## 1.1 Latar Belakang → Solusi
Masalah: selisih stok, kesalahan harga, sulit cari spesifikasi, sulit pantau dari luar,
tanpa pembatasan akses. VoltStore menjawabnya dengan: pencatatan stok berbasis pergerakan,
pencarian multi-kolom + barcode, dashboard owner mobile, dan RBAC.

## 2.1 Profil Pengguna → Role
Tiga role diimplementasikan (`owner`, `cashier`, `warehouse`) pada `profiles.role`.
Supervisor opsional **tidak** ditambahkan (SRS menyatakan opsional; MVP fokus 3 role,
sesuai matriks hak akses 3 kolom).

## 2.2 Kebutuhan Pengguna → Fitur
- Owner: dashboard, produk & harga, supplier, laporan, akun, audit → `app/owner/**`.
- Kasir: POS cepat, pencarian, nota, riwayat sendiri → `app/cashier/**`.
- Gudang: stok, penerimaan, opname, koreksi → `app/warehouse/**`.
- Pemeriksaan izin di backend → RLS + SECURITY DEFINER functions.

## 2.3 Skenario Penggunaan → Alur Nyata
- Owner: `/owner` (dashboard) → `/owner/reports`, `/owner/approvals`, `/owner/audit`.
- Kasir: `/cashier` (POS) → keranjang → `complete_sale` → `/sale/[id]`.
- Gudang: `/warehouse/receipts` → `receive_purchase`; `/warehouse/opname` → pengajuan koreksi.
- Pembatalan: kasir `request_cancellation` → owner `review_cancellation`.

## 2.4 Matriks Hak Akses → RLS
Lihat `docs/RLS_POLICIES.md` & `docs/REQUIREMENT_TRACEABILITY_MATRIX.md`.

## 3.1 Fitur Inti → Status
Autentikasi ✅ · Produk & Inventaris ✅ · Kasir ✅ · Pembelian & Supplier ✅ ·
Dashboard & Laporan ✅ · Approval ✅ · Audit ✅ · Pencarian & Barcode ✅.

## 3.3 Batasan Ruang Lingkup → Kepatuhan
- React Native + Expo + TypeScript ✅.
- Backend API untuk auth/hak akses/produk/persediaan/transaksi/laporan ✅ (via Supabase).
- Satu toko, 3 role ✅.
- MVP: login & RBAC, produk, stok masuk/keluar, transaksi, riwayat, dashboard ✅.
- Di luar MVP (tidak dikerjakan): payment gateway, multi-cabang, akuntansi penuh,
  pajak kompleks, sinkronisasi offline multi-perangkat, aplikasi pelanggan.
- Estimasi laba kotor = harga jual − modal (bukan laba bersih) ✅, diberi keterangan di UI.

## 3.4 Rancangan Teknologi → Realisasi
| SRS | Realisasi |
| --- | --- |
| React Native, Expo, TypeScript | Expo SDK 58, TS strict |
| Backend/API | **Supabase** (pengganti Node.js — sesuai instruksi tugas) |
| Database | PostgreSQL (Supabase) |
| Penyimpanan lokal | SecureStore (sesi) + cache TanStack Query |
| Integrasi perangkat | kamera (barcode), GPS, sensor, telephony, notifikasi |
| Version control | Git |

> Catatan: proposal menyebut Node.js sebagai backend; instruksi Tugas Besar
> mewajibkan **Supabase** sebagai backend/database utama, sehingga Node.js tidak dipakai.

## 3.5 Keamanan & Konsistensi Data → Realisasi
- Kata sandi dikelola Supabase Auth (tidak pernah disimpan manual).
- Pembatalan & koreksi lewat alur yang dapat ditelusuri (approval + audit).
- Perubahan stok selalu tercatat sebagai `stock_movements`.
- Transaksi & pembaruan stok atomik (`complete_sale` dalam satu transaksi DB).

## 4.1 Hasil yang Diharapkan → Evaluasi
Keberhasilan diuji melalui: login & pembatasan hak akses, ketepatan kalkulasi transaksi,
konsistensi stok, pembuatan laporan, pencatatan aktivitas penting — diskenariokan untuk
tiga role (lihat `docs/TESTING.md`).

## 4.2 Rencana Pelaksanaan → Terlaksana
Analisis & desain UI/UX ✅ · Rancangan DB & backend ✅ · Frontend mobile ✅ ·
Integrasi & pengujian (otomatis ✅; runtime Supabase menunggu setup pengguna ⚠️) ·
Evaluasi & penyempurnaan (docs + changelog) ✅.