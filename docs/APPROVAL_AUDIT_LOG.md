# Approval Workflow & Audit Log

## Approval: Pembatalan Transaksi
- **Kasir** (`/sale/[id]`): tombol "Ajukan Pembatalan" → isi alasan → RPC
  `request_cancellation(sale_id, reason)`.
  - Validasi: role kasir, transaksi `completed`, tidak ada pengajuan pending (unique index).
  - Membuat `cancellation_requests` (status `pending`), audit, dan notifikasi ke Owner.
- **Owner** (`/owner/approvals`): segmented "Pembatalan" → modal tinjau → RPC
  `review_cancellation(request_id, approve, note)`.
  - Jika setujui: stok tiap item dikembalikan (`movement 'in'`, reference `cancellation`),
    `sales.status = 'cancelled'`; status request `approved`.
  - Jika tolak: status `rejected`.
  - Tercatat di `approval_records` + audit + notifikasi ke kasir.

## Approval: Koreksi Stok
- **Gudang** (`/warehouse/opname` → `/warehouse/corrections`): pilih produk, isi jumlah
  fisik, lihat selisih → RPC `request_stock_correction(product_id, type, qty, reason)`.
  Membuat `stock_correction_requests` (pending) + notifikasi Owner.
- **Owner** (`/owner/approvals`): segmented "Koreksi Stok" → tinjau.
  - Setujui: stok disesuaikan (`movement 'adjustment'`), status `approved`.
    Untuk `decrease`, dicek agar stok tidak negatif.
  - Tolak: status `rejected`.
  - Tercatat di `approval_records` + audit + notifikasi ke gudang.

## Audit Log
Tabel `audit_logs` mencatat: `user_id`, `action`, `entity`, `entity_id`, `changes` (jsonb),
`created_at`.

Aksi yang dicatat:
- `sale.completed`, `cancellation.requested/approved/rejected`
- `purchase.received`
- `stock_correction.requested/approved/rejected`, `stock.opname`
- `product.price_changed` (trigger otomatis saat harga modal/jual berubah)

Akses:
- Owner melihat semua log (`/owner/audit`).
- Kasir/Gudang hanya melihat log miliknya.
- **Tidak ada** policy INSERT/UPDATE/DELETE untuk pengguna → audit tidak dapat
  dimanipulasi. Penulisan hanya lewat `log_audit()` (SECURITY DEFINER) yang
  execute-nya di-revoke dari client.