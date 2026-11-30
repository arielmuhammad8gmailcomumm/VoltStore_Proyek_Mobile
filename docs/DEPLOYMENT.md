# Deployment

## Ringkasan
| Aspek | Catatan |
| --- | --- |
| Frontend | Expo (SDK 58). Demo via **Expo Go**. |
| Backend | Supabase (hosted). Tidak ada server terpisah. |
| Environment | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |

## 1. Backend (Supabase)
- Ikuti `docs/SUPABASE_SETUP.md`: buat project, jalankan migrasi (`0001`→`0002`→`0003`),
  `seed.sql`, dan buat akun demo.
- **Produksi**: aktifkan konfirmasi email, atur password policy, rotasi key,
  batasi akses dashboard. Jangan pernah menaruh `service_role` di aplikasi.
- Backup database secara berkala (Dashboard → Database → Backups).

## 2. Konfigurasi Aplikasi
- Set `.env` (produksi/uji) dengan URL & anon/publishable key project yang benar.
- `app.json`: ubah `bundleIdentifier`/`package`, nama, ikon, splash sesuai identitas.

## 3. Build
### Development build (opsional, untuk fitur push / native penuh)
```bash
npx expo install expo-dev-client
eas build --profile development --platform android
```

### Build produksi (EAS)
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android     # APK/AAB
eas build --platform ios         # perlu akun Apple
```

## 4. Catatan EAS
- `service_role` tidak boleh masuk bundle. Variabel `EXPO_PUBLIC_*` akan tertanam di
  bundle klien — hanya untuk nilai publik (URL & anon key).
- Fitur remote push perlu `eas credentials` + FCM/APNs.

## 5. Checklist Rilis
- [ ] Migrasi & seed dijalankan di project produksi.
- [ ] Akun owner asli dibuat, role benar.
- [ ] `.env` diisi, `npx expo-doctor` lulus.
- [ ] Uji alur Owner/Kasir/Gudang di perangkat nyata.
- [ ] Verifikasi RLS (uji akses lintas role).
- [ ] Ikon/splash/nama aplikasi final.