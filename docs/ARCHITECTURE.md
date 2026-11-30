# Arsitektur Sistem VoltStore

## Ringkasan
VoltStore adalah aplikasi **React Native + Expo (TypeScript)** yang terhubung **langsung**
ke **Supabase** (PostgreSQL + Auth + RLS + Functions) sebagai backend. Tidak ada server
NestJS/Express terpisah; keamanan data ditegakkan di database.

```
┌────────────────────────────┐        HTTPS (supabase-js)
│   React Native (Expo Go)   │  ───────────────────────────┐
│  Expo Router / Screens     │                             │
│  TanStack Query (cache)    │                             ▼
│  Zustand (cart/toast)      │                 ┌──────────────────────────┐
│  Services layer            │                 │        Supabase          │
└────────────────────────────┘                 │  Auth (JWT)              │
                                               │  PostgreSQL + RLS        │
                                               │  SECURITY DEFINER funcs  │
                                               │  Triggers (audit)        │
                                               └──────────────────────────┘
```

## Lapisan Frontend
| Lapisan | Lokasi | Tanggung jawab |
| --- | --- | --- |
| Routes (screens) | `src/app/**` | UI per role, form, navigasi (Expo Router). |
| Feature components | `src/features/**` | Auth context & guard, scanner, komponen produk, akun. |
| UI kit | `src/components/ui/**` | Design system: Button, Input, Card, Badge, dll. |
| Services | `src/services/**` | Satu-satunya tempat query Supabase (`.from`, `.rpc`). |
| State server | TanStack Query | Caching, refetch, invalidasi setelah mutasi. |
| State lokal | Zustand | Keranjang kasir, toast. |
| Lib | `src/lib/**` | Supabase client, SecureStore adapter, queryClient, util. |
| Constants | `src/constants/**` | Tema, role & permission map, config env. |
| Types | `src/types/**` | Tipe domain (snake_case selaras kolom DB). |

## Alur Data Kritis (contoh: transaksi kasir)
1. Kasir menambah produk ke **keranjang** (Zustand, hanya `product_id` + `quantity`).
2. Saat konfirmasi, `salesService.completeSale()` memanggil RPC **`complete_sale`**.
3. Function (SECURITY DEFINER) memvalidasi role, mengambil **harga & stok dari DB**
   (`SELECT ... FOR UPDATE`), menghitung total, menulis `sales`/`sale_items`,
   mengurangi `products.stock_quantity`, menulis `stock_movements`, audit log,
   dan notifikasi stok kritis — semuanya **atomik** dalam satu transaksi.
4. Client **tidak pernah** mengirim total/harga; nilai dihitung server.

## Keamanan
- Autentikasi: Supabase Auth (email/password). Token sesi disimpan di **SecureStore**.
- Otorisasi: **RLS** per baris + pemeriksaan role di **SECURITY DEFINER function**.
- Tidak ada `service_role` key di client.
- Audit log tidak dapat ditulis/diubah pengguna biasa (tidak ada policy INSERT/UPDATE).

## Navigasi & Guard
- `src/app/_layout.tsx`: provider (QueryClient, Auth, SafeArea) + `RootGuard`.
- `RootGuard` mengarahkan: belum login → `/login`; sudah login → beranda role;
  memblokir akses ke grup role lain. Keamanan data tetap di RLS.
- Tabs per role: `(owner)`, `(cashier)`, `(warehouse)` → folder `owner/`, `cashier/`, `warehouse/`.
- Detail/form (produk, supplier, pembelian, nota) berada di root stack (menimpa tabs).

## Keputusan Teknis
- **Mode terang** dipaksa (`userInterfaceStyle: light`) agar kontras konsisten.
- **`typedRoutes` dimatikan** untuk fleksibilitas href.
- Client Supabase dibuat **tanpa generic `Database`** karena pengetikan generik
  supabase-js v2 rapuh; tipe domain di-cast di lapisan service (lihat `docs/API_INTEGRATION.md`).
- Perhitungan laporan (dashboard/top produk) dilakukan di client dari data transaksi
  (skala satu toko / MVP), dapat dipindah ke DB function saat data membesar.