# Requirement Traceability Matrix (RTM)

Pemetaan kebutuhan SRS VoltStore → implementasi. Status: ✅ diimplementasikan ·
⚠️ sebagian/keterbatasan · ❌ di luar lingkup MVP.

## A. Autentikasi & Hak Akses
| ID | Kebutuhan (SRS) | Implementasi | Status |
| --- | --- | --- | --- |
| A1 | Login akun | `src/app/login.tsx`, `services/authService.ts` | ✅ |
| A2 | Sesi persisten & token aman | `lib/storage.ts` (SecureStore), `AuthContext` | ✅ |
| A3 | Role owner/kasir/gudang | `types/database.ts`, `constants/roles.ts`, tabel `profiles` | ✅ |
| A4 | RBAC di backend (bukan hanya UI) | `0002_rls.sql`, `0003_functions.sql` | ✅ |
| A5 | Kelola akun karyawan | `src/app/owner/employees.tsx`, `services/employeeService.ts` | ✅ |
| A6 | Pengguna tak bisa ubah role sendiri | policy `profiles_update_self_no_role_change` | ✅ |

## B. Manajemen Produk & Inventaris
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| B1 | CRUD produk + harga | `owner/products.tsx`, `product/new.tsx`, `productService` | ✅ |
| B2 | Kategori, merek, spesifikasi, satuan | tabel `products`, form produk | ✅ |
| B3 | Harga modal & jual (owner saja) | RLS `products_update_owner` + UI | ✅ |
| B4 | Stok & batas minimum | `products.stock_quantity/min_stock`, badge stok kritis | ✅ |
| B5 | Riwayat pergerakan stok | `stock_movements`, `warehouse/movements.tsx`, `product/[id]` | ✅ |
| B6 | Barang masuk/keluar | `receive_purchase`, `complete_sale` | ✅ |
| B7 | Stock opname | `adjust_stock` (owner), opname gudang → koreksi | ✅ |

## C. Kasir & Penjualan
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| C1 | Keranjang & kalkulasi | `stores/cart.ts`, `cashier/index.tsx` | ✅ |
| C2 | Metode pembayaran | enum `payment_method`, `Select` | ✅ |
| C3 | Nota digital | `sale/[id].tsx` | ✅ |
| C4 | Stok berkurang setelah transaksi | `complete_sale` (atomik) | ✅ |
| C5 | Riwayat transaksi (milik kasir) | `cashier/transactions.tsx` + RLS | ✅ |
| C6 | Harga/total divalidasi server | `complete_sale` (ambil dari DB) | ✅ |

## D. Pembelian & Supplier
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| D1 | Data supplier CRUD | `owner/suppliers.tsx`, `supplier/*` | ✅ |
| D2 | Pencatatan pembelian | `purchase/new.tsx`, `purchaseService` | ✅ |
| D3 | Penerimaan barang | `purchase/[id].tsx`, `receive_purchase` | ✅ |
| D4 | Stok bertambah sesuai diterima | `receive_purchase` | ✅ |

## E. Dashboard & Laporan
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| E1 | Ringkasan omzet & transaksi | `owner/index.tsx`, `reportService` | ✅ |
| E2 | Produk terlaris | `reportService.getTopProducts` | ✅ |
| E3 | Stok kritis | `reportService`, filter low stock | ✅ |
| E4 | Estimasi laba kotor | `reportService` (harga jual − modal) | ✅ |
| E5 | Laporan per periode | `owner/reports.tsx` (7/30/bulan) | ✅ |

## F. Approval Workflow
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| F1 | Kasir ajukan pembatalan | `request_cancellation`, `sale/[id].tsx` | ✅ |
| F2 | Owner setujui/tolak + alasan | `review_cancellation`, `owner/approvals.tsx` | ✅ |
| F3 | Gudang ajukan koreksi stok | `request_stock_correction`, `warehouse/opname.tsx` | ✅ |
| F4 | Owner setujui/tolak koreksi | `review_stock_correction` | ✅ |

## G. Audit Log
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| G1 | Catat aktivitas penting | `audit_logs`, `log_audit()`, trigger harga | ✅ |
| G2 | Tidak dapat diubah user biasa | tanpa policy INSERT/UPDATE/DELETE | ✅ |
| G3 | Owner lihat semua; lain milik sendiri | policy `audit_logs_select`, `owner/audit.tsx` | ✅ |

## H. Pencarian & Barcode
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| H1 | Cari nama/kategori/merek/spesifikasi | `productService.listProducts` (or ilike) | ✅ |
| H2 | Scan barcode | `features/barcode/BarcodeScanner.tsx`, `scan.tsx` | ✅ |
| H3 | Tambah ke keranjang via scan | `scan.tsx` (role kasir) | ✅ |

## I. Tahap 3 (API, LBS, Sensor, Komunikasi, Lifecycle)
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| I1 | Integrasi API | service layer + Supabase client | ✅ |
| I2 | Pemrosesan asinkron | async/await + TanStack Query + loading/error | ✅ |
| I3 | Offline/network handling | `useNetworkStatus`, banner, retry | ✅ |
| I4 | LBS | `location.tsx` (expo-location) | ✅ |
| I5 | Sensor | `sensors.tsx` (accelerometer/gyroscope) | ✅ |
| I6 | Telephony/SMS | `supplier/[id].tsx` (Linking) | ✅ |
| I7 | Notifikasi | `use-notifications.ts`, `notifications.tsx` | ⚠️ lokal + in-app; remote push belum |
| I8 | App lifecycle | `use-app-state.ts` | ✅ |

## J. Non-Fungsional
| ID | Kebutuhan | Implementasi | Status |
| --- | --- | --- | --- |
| J1 | Keamanan (RLS, tanpa secret di client) | 0002/0003, `.env` anon only | ✅ |
| J2 | Konsistensi data (atomik) | SECURITY DEFINER functions | ✅ |
| J3 | UI/UX mobile profesional | design system + UI kit | ✅ |
| J4 | Expo Go compatible | expo-doctor 20/20 | ✅ |
| J5 | Dokumentasi | README + 20 docs | ✅ |
| J6 | Uji runtime Supabase | butuh project pengguna | ⚠️ belum diverifikasi |