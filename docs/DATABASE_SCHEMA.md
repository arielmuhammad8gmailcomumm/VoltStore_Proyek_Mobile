# Skema Database

Semua didefinisikan di `supabase/migrations/0001_schema.sql`.
Nama kolom memakai **snake_case**; tipe domain di `src/types/database.ts` selaras.

## Enums
`user_role` (owner, cashier, warehouse), `stock_movement_type` (initial, in, out,
adjustment, opname), `purchase_status` (pending, received, cancelled),
`sale_status` (completed, cancelled), `payment_method` (cash, qris, transfer, debit),
`request_status` (pending, approved, rejected), `correction_type` (increase, decrease),
`approval_action` (approved, rejected), `notification_type` (stock_low, approval, general).

## Tabel

### profiles
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| id | uuid PK → auth.users | 1:1 dengan auth user |
| full_name | text | nama |
| role | user_role | default `cashier` |
| phone | text | opsional |
| created_at / updated_at | timestamptz | trigger updated_at |

### categories
`id` uuid PK, `name` text UNIQUE, `created_at`.

### products
`id`, `name`, `barcode` (UNIQUE), `category_id` → categories, `brand`, `specification`,
`unit`, `cost_price` numeric(15,2), `sale_price` numeric(15,2), `min_stock` int,
`stock_quantity` int (check ≥ 0), `is_active` bool, `created_by` → profiles,
`created_at`, `updated_at`.

### suppliers
`id`, `name`, `contact_name`, `phone`, `email`, `address`, `created_at`.

### stock_movements
`id`, `product_id` → products, `movement_type`, `quantity` (bertanda: + masuk / − keluar),
`reference_type`, `reference_id`, `note`, `created_by`, `created_at`.
→ Setiap perubahan stok **selalu** tercatat di sini (tidak ada update stok tanpa jejak).

### purchases / purchase_items
`purchases`: `id`, `supplier_id`, `invoice_number`, `status`, `total`, `note`,
`created_by`, `received_by`, `received_at`, `created_at`.
`purchase_items`: `id`, `purchase_id`, `product_id`, `quantity`, `cost_price`, `subtotal`.

### sales / sale_items
`sales`: `id`, `cashier_id`, `customer_name`, `subtotal`, `discount`, `total`,
`payment_method`, `status`, `created_at`.
`sale_items`: `id`, `sale_id`, `product_id`, `quantity`, `unit_price`, `subtotal`.

### cancellation_requests
`id`, `sale_id`, `requested_by`, `reason`, `status`, `reviewed_by`, `review_note`,
`created_at`, `reviewed_at`.
Unique index parsial: satu pengajuan `pending` per transaksi.

### stock_correction_requests
`id`, `product_id`, `requested_by`, `correction_type`, `quantity` (>0), `reason`,
`status`, `reviewed_by`, `review_note`, `created_at`, `reviewed_at`.

### approval_records
`id`, `request_type`, `request_id`, `action`, `decided_by`, `note`, `created_at`.
Jejak keputusan approval.

### audit_logs
`id`, `user_id`, `action`, `entity`, `entity_id`, `changes` (jsonb), `created_at`.
Hanya ditulis oleh trigger/function SECURITY DEFINER; **tidak** dapat diubah user.

### notifications
`id`, `user_id`, `type`, `title`, `body`, `data` (jsonb), `is_read`, `created_at`.

## Fungsi Penting (0003)
- `complete_sale(items, payment, customer, discount)` — transaksi kasir atomik.
- `receive_purchase(purchase_id)` — terima barang, tambah stok.
- `request_cancellation`, `review_cancellation` — alur pembatalan.
- `request_stock_correction`, `review_stock_correction` — alur koreksi stok.
- `adjust_stock(product, actual_qty, note)` — stock opname oleh Owner.
- Helper internal: `get_user_role()`, `log_audit()`, `notify_user()`, `notify_role()`
  (execute di-revoke dari client), trigger `audit_product_price_change`.

## Integritas
- Foreign key dengan aksi `restrict`/`cascade`/`set null` sesuai semantik.
- `CHECK` pada harga/stok/quantity.
- Index: barcode, nama, kategori, sale/purchase items, audit, notifications.