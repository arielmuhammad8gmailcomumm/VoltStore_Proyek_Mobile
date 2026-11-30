# Integrasi API & Pemrosesan Asinkron (Tahap 3)

## Client Terpusat
`src/lib/supabase.ts` membuat satu instance `supabase` (URL + anon/publishable key dari
`.env` via `EXPO_PUBLIC_*`). Semua akses data melalui **service layer** — tidak ada
`.from()`/`.rpc()` yang tersebar di layar.

## Service Layer (`src/services/`)
| File | Tanggung jawab |
| --- | --- |
| `authService` | login, logout, registrasi, reset, profil |
| `productService` | CRUD produk, kategori, cari barcode |
| `supplierService` | CRUD supplier |
| `inventoryService` | riwayat stok, stock opname (owner) |
| `salesService` | buat transaksi (RPC), riwayat, detail, ajukan pembatalan |
| `purchaseService` | buat pembelian, daftar, detail, terima barang (RPC) |
| `reportService` | dashboard owner/kasir, produk terlaris, laporan harian |
| `approvalService` | daftar & tinjau pembatalan/koreksi, ajukan koreksi |
| `auditService` | daftar audit log |
| `notificationService` | daftar notifikasi, unread, tandai baca |
| `employeeService` | daftar karyawan, ubah role |
| `_helpers.ts` | `mapError`, `checkError`, `callRpc` (error terpusat) |

## RPC (SECURITY DEFINER)
`complete_sale`, `receive_purchase`, `request_cancellation`, `review_cancellation`,
`request_stock_correction`, `review_stock_correction`, `adjust_stock` — dipanggil via
`callRpc()` yang memetakan error DB ke pesan ramah.

> Catatan tipe: client dibuat **tanpa generic `Database`**. Tipe domain (`Product`, `Sale`,
> dst.) di `src/types` di-cast pada lapisan service. Alasan: generic supabase-js v2 rapuh
> terhadap versi; casting terpusat menjaga layar tetap bertipe tanpa error.

## Asinkron & State
- `async/await` + `try/catch/finally` di service & handler.
- **TanStack Query** untuk caching server state (`staleTime` 30 dtk), refetch, dan
  invalidasi setelah mutasi (`queryClient.invalidateQueries`).
- **Zustand** untuk keranjang & toast (state UI lokal).
- Loading/error/success ditampilkan eksplisit; tidak memblokir UI thread.

## Penanganan Error
`mapError()` menerjemahkan error Supabase/PostgREST menjadi pesan aman:
- `INSUFFICIENT_STOCK` → "Stok tidak cukup…"
- `FORBIDDEN` → "Anda tidak memiliki izin…"
- `UNAUTHENTICATED` / JWT → "Sesi berakhir…"
- `duplicate key` → "Data sudah ada…"
- `network request failed` → "Tidak ada koneksi internet."
Pesan DB mentah sensitif tidak ditampilkan.

## Offline / Jaringan
- `useNetworkStatus()` (expo-network) → banner offline + mencegah checkout saat offline.
- Read-only cache via TanStack Query.
- **Tidak** mengklaim antrean transaksi offline multi-perangkat (butuh sinkronisasi &
  resolusi konflik). Bila diinginkan sebagai pengembangan lanjutan, perlu desain khusus.