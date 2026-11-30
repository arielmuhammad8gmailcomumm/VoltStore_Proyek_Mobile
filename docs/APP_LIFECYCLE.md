# App Lifecycle

## Implementasi
- `src/hooks/use-app-state.ts`:
  - `useAppState()` — melacak `AppState` (`active`/`background`/`inactive`) via
    `AppState.addEventListener('change', …)`.
  - Cleanup: subscription di-`remove()` saat unmount (tidak ada listener ganda / leak).
  - `useOnForeground(cb)` — menjalankan callback saat aplikasi kembali ke foreground
    (penugasan ref dilakukan di `useEffect`, bukan saat render).

## Integrasi
- **Sensor** (`src/app/sensors.tsx`): subscription accelerometer/gyroscope hanya aktif
  saat `appState === 'active'`; berhenti otomatis saat background, lanjut saat aktif.
- **Network**: `useNetworkStatus()` (expo-network) memberi status real-time; banner offline
  ditampilkan dan checkout dicegah saat offline.
- **Notifikasi**: handler foreground diatur di modul `use-notifications`.
- **Auth**: token di-refresh supabase-js; sesi persisten via SecureStore saat app dibuka ulang.

## Prinsip
- Tidak ada listener yang terpasang berulang.
- Tidak ada memory leak (semua subscription dibersihkan pada cleanup).
- Request jaringan tidak berjalan sia-sia di background; data penting tersimpan
  (sesi & cache query).