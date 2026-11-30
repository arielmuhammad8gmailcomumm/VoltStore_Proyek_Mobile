# Desain UI/UX (Tahap 2)

## Prinsip
- **Modern business / retail management**, bersih dan informatif.
- Konsisten dalam warna, tipografi, spacing, radius, elevation.
- Ramah smartphone: touch target ≥ 44px, teks mudah dibaca, kontras memadai.
- Status tidak hanya lewat warna (selalu ada teks/label pada `Badge`).

## Design System (`src/constants/theme.ts`)
- **Warna**: primary `#2563EB`, accent amber `#F59E0B`, volt `#FACC15`;
  netral (background `#F5F7FA`, surface `#FFFFFF`, border `#E2E8F0`);
  semantik success/warning/danger/info (masing-masing + varian `-Light`).
- **Tipografi**: skala 12–36, weight 400/500/600/700.
- **Spacing**: 4/8/12/16/20/24/32/40/48.
- **Radius**: 8/12/16/20/24/full.
- **Elevation**: sm/md/lg (shadow + elevation Android).
- Mode **terang** dipaksa untuk kontras konsisten.

## Komponen UI (`src/components/ui`)
`Text`, `Button` (primary/secondary/outline/ghost/danger, sm/md/lg, loading, ikon),
`Input` (label, error, ikon, mode password), `Select` (bottom-sheet picker),
`SearchBar`, `Card`, `Badge`, `Divider`, `Avatar`, `Screen` (safe-area + scroll +
pull-to-refresh), `Header` (judul/subjudul/back/aksi), `SegmentedControl`, `StatCard`,
`ListItem`, `Modal`, `ToastHost`, dan state (`LoadingState`, `EmptyState`, `ErrorState`).

## Navigasi per Role
- **Owner**: tab Dashboard, Produk, Laporan, Approval, Lainnya
  (Lainnya → Penjualan, Supplier, Pembelian, Karyawan, Audit, Profil, Notifikasi, Lokasi, Sensor).
- **Kasir**: tab Kasir (POS), Riwayat, Akun. Scan barcode via tombol header & root `/scan`.
- **Gudang**: tab Beranda, Stok, Penerimaan, Koreksi, Akun (+ Riwayat Stok, Stock Opname).

## Layar Kunci
- **Dashboard Owner**: kartu omzet hari ini, transaksi, estimasi laba kotor, omzet bulan;
  produk terlaris 7 hari; daftar stok kritis; quick actions.
- **POS Kasir**: pencarian + barcode, tambah ke keranjang, bilah keranjang
  (jumlah + subtotal), modal keranjang (stepper qty, diskon, metode bayar, pelanggan),
  konfirmasi → nota.
- **Nota**: rincian item, diskon, total, status; ajukan pembatalan (kasir).
- **Approval Owner**: segmented Pembatalan/Koreksi, kartu pengajuan, modal tinjau
  (catatan + setujui/tolak).
- **Stock Opname Gudang**: pilih produk → isi jumlah fisik → lihat selisih →
  kirim pengajuan koreksi (bukan ubah langsung).

## Accessibility
- Semua tombol/ikon ber-`accessibilityRole`/`accessibilityLabel`.
- Status memakai teks (mis. "Stok kritis", "Menunggu") bukan hanya warna.
- Loading/empty/error state eksplisit di setiap daftar.
- Touch target minimal 44px (`touchTarget`).