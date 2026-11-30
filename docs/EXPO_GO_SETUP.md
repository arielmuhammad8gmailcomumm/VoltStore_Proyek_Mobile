# Setup Expo Go & Menjalankan Aplikasi

## Prasyarat
- Node.js 20+ & npm
- Smartphone dengan **Expo Go** (versi yang mendukung **SDK 58**)
- HP dan komputer berada di **jaringan Wi-Fi yang sama** (mode LAN), atau gunakan `--tunnel`.

## Langkah
```bash
npm install
npx expo start
```
- Android: pindai QR di Expo Go (menu **Scan QR code**).
- iOS: pindai QR dengan aplikasi **Camera**, lalu buka di Expo Go.
- Jika HP tidak menemukan server: `npx expo start --tunnel`.

## Kompatibilitas Expo Go
Semua modul native yang dipakai tersedia di Expo Go SDK 58:
- `expo-camera` (barcode), `expo-location` (LBS), `expo-sensors`, `expo-notifications`
  (notifikasi lokal), `expo-network`, `expo-secure-store`, `expo-haptics`,
  `expo-image`, `expo-font`.

Tidak ada native module kustom, sehingga **tidak perlu** development build untuk demo.

## Izin Perangkat
- **Kamera** diminta saat membuka Scan Barcode.
- **Lokasi** diminta saat membuka menu Lokasi Toko (foreground saja).
- **Notifikasi** diminta saat aplikasi membutuhkan notifikasi lokal.
Semua izin diminta eksplisit; aplikasi tidak mengambil data diam-diam.

## Catatan
- Notifikasi **remote push** tidak dikonfigurasi (memerlukan server & kredensial FCM/APNs).
  Yang diimplementasikan adalah **local notification** yang kompatibel Expo Go.
- Barcode scanner memakai kamera belakang; uji dengan barcode produk dari seed
  (contoh: `8992755120004`).