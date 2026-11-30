# LBS & Sensor (Tahap 3)

## Location-Based Service (`src/app/location.tsx`)
- Modul: **expo-location**.
- Alur:
  1. `Location.hasServicesEnabledAsync()` — deteksi GPS mati → pesan jelas.
  2. `requestForegroundPermissionsAsync()` — izin diminta eksplisit (foreground saja).
  3. `getCurrentPositionAsync({ accuracy: High })` — ambil koordinat.
  4. `reverseGeocodeAsync()` — perkiraan alamat (best-effort).
- Ditampilkan: latitude, longitude, akurasi, perkiraan alamat, waktu.
- Error ditangani: izin ditolak, GPS nonaktif, kegagalan pengambilan.

### Penggunaan yang relevan
Informasi lokasi operasional toko / titik pencatatan aktivitas (mis. penerimaan barang).
**Bukan** bukti transaksi otomatis — VoltStore tidak mengklaim GPS sebagai validasi.
Lokasi diambil **hanya saat tombol ditekan** (tidak di latar belakang).

## Sensor (`src/app/sensors.tsx`)
- Modul: **expo-sensors** (`Accelerometer`, `Gyroscope`).
- Menampilkan data **real-time** (bukan angka statis): nilai X/Y/Z dan magnitudo
  accelerometer, serta X/Y/Z gyroscope.
- `setUpdateInterval(250ms)`; subscription `remove()` saat unmount **dan** saat aplikasi
  tidak aktif (lihat `useAppState`).
- `isAvailableAsync()` untuk mendeteksi perangkat tanpa sensor → badge status.
- Tombol Mulai/Hentikan membaca sensor.

### Justifikasi
Sensor bersifat demonstrasi akademik Tahap 3 yang terintegrasi dalam aplikasi
(contoh potensi: deteksi guncangan perangkat saat menerima/menata barang). Tidak
dipaksakan menjadi fitur bisnis inti.

## Izin & Privasi
- Lokasi: foreground, diminta saat dipakai.
- Sensor: tidak butuh izin khusus; berhenti saat tidak dipakai / background.