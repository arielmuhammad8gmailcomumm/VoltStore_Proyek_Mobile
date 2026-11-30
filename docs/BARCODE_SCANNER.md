# Barcode Scanner

## Implementasi
- Komponen: `src/features/barcode/BarcodeScanner.tsx` memakai **expo-camera**
  (`CameraView` + `useCameraPermissions` + `onBarcodeScanned`).
- Layar: `src/app/scan.tsx` (root, dapat diakses semua role).
- Format barcode: EAN-13, EAN-8, UPC-A/E, CODE128, CODE39, CODABAR, ITF14, QR.
- Perilaku:
  - **Kasir**: hasil scan dicari via `productService.findByBarcode()` → langsung
    ditambahkan ke keranjang (dengan cek stok).
  - **Owner / Gudang**: hasil scan membuka detail produk.
  - Barcode tidak ditemukan → toast error.
- Guard anti-duplikat: hasil scan dikunci ±1.5 detik agar tidak memicu berulang.
- Tombol senter (torch) tersedia.

## Izin
- Kamera diminta eksplisit (`requestPermission`); jika ditolak, tampil tombol
  "Izinkan Kamera" / "Buka Pengaturan". Tidak ada akses kamera diam-diam.
- Konfigurasi izin di `app.json` (plugin `expo-camera`).

## Pengujian
Gunakan produk seed dengan barcode EAN-13, contoh:
- `8992755120004` — Lampu LED Philips 12W
- `8992755120008` — Stopkontak Broco
- `8992755120012` — Pipa Conduit PVC 5/8"

Scan dari layar HP lain atau cetak/tampilkan barcode, atau gunakan gambar barcode.
Hasil harus menampilkan/menambahkan produk yang benar.

## Catatan
- `expo-camera` tersedia di Expo Go SDK 58 — tidak perlu development build.
- Bila perangkat tidak punya kamera/perizinan, komponen menampilkan state yang jelas.