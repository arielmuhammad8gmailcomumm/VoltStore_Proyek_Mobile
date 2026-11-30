# Telephony & Komunikasi + Notifikasi

## Telephony (Hubungi Supplier / Kontak)
- Layar: `src/app/supplier/[id].tsx`.
- Memakai **React Native `Linking`**:
  - Telepon: `Linking.openURL('tel:<nomor>')` — dicek `Linking.canOpenURL` dulu.
  - SMS: `Linking.openURL('sms:<nomor>?body=...')`.
- Nomor divalidasi via `phoneHref`/`smsHref` (`src/lib/utils.ts`): minimal 7 digit.
- Aksi selalu memerlukan **interaksi pengguna** (tombol ditekan).
- Bila aplikasi telepon tidak tersedia → toast "Aplikasi telepon tidak tersedia".

> VoltStore **tidak** membaca riwayat panggilan dan **tidak** mengirim SMS diam-diam.

## Notifikasi (`src/hooks/use-notifications.ts`)
- Modul: **expo-notifications** (kompatibel Expo Go SDK 58).
- `setNotificationHandler` menampilkan notifikasi saat aplikasi di foreground
  (`shouldShowBanner`, `shouldShowList`, `shouldPlaySound`).
- Permintaan izin eksplisit (`requestPermissionsAsync`) + channel Android `default`.
- **Local notification** via `scheduleNotificationAsync({ trigger: null })`.
- Hook `useNotifications()` menyediakan `granted`, `permissionDenied`,
  `requestPermission()`, `notify(title, body, data)`.

### Notifikasi in-app (database)
- Tabel `notifications` diisi oleh function SECURITY DEFINER:
  - `stock_low` → ke Owner saat stok menyentuh batas minimum setelah penjualan.
  - `approval` → ke Owner saat ada pengajuan; ke pemohon saat keputusan.
- Layar `src/app/notifications.tsx`: daftar, tandai dibaca, tandai semua.
- Badge unread di header dashboard (Owner/Gudang).

## Batasan yang Diakui
- **Remote push** (FCM/APNs) **belum** dikonfigurasi — memerlukan server & kredensial.
  Yang diimplementasikan adalah notifikasi lokal + notifikasi in-app dari DB.
- Expo Go tidak mendukung push remote penuh; untuk itu perlu development build.