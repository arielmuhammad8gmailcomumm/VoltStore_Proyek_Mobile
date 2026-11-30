# Inventaris & Penjualan

## Manajemen Produk (Owner)
- Layar: `src/app/owner/products.tsx` (daftar), `src/app/product/new.tsx` (tambah/edit),
  `src/app/product/[id].tsx` (detail + riwayat stok).
- Field: nama, barcode, kategori, merek, spesifikasi, satuan, harga modal, harga jual,
  stok minimum, stok awal. Harga hanya dapat diubah Owner (RLS `products_update_owner`).
- Pencarian multi-kolom (nama/merek/spesifikasi/barcode) via PostgREST `or(...ilike)`.
- Stok kritis = `stock_quantity <= min_stock` (badge + filter).

## Inventaris (Gudang & Owner)
- **Penerimaan barang**: `receive_purchase` menambah stok sesuai `purchase_items`.
- **Stock opname (Owner)**: `adjust_stock(product, actual_qty)` → selisih dicatat
  sebagai movement `opname`.
- **Koreksi stok (Gudang)**: gudang **mengajukan** (`request_stock_correction`);
  Owner menyetujui (`review_stock_correction`) → stok berubah + movement `adjustment`.
- **Riwayat pergerakan**: `src/app/warehouse/movements.tsx` & detail produk.
- Tidak ada perubahan stok tanpa baris di `stock_movements`.

## Alur Penjualan (Kasir)
Layar POS: `src/app/cashier/index.tsx`.
1. Cari produk / scan barcode → tambah ke keranjang (Zustand).
2. Ubah qty, terapkan diskon (opsional), pilih metode bayar, nama pelanggan (opsional).
3. Konfirmasi → `salesService.completeSale()` → RPC `complete_sale`.
4. Server: validasi role kasir, ambil harga & stok dari DB (`FOR UPDATE`), hitung subtotal
   & total, cek stok, tulis `sales`/`sale_items`, kurangi stok, tulis `stock_movements`,
   audit log, notifikasi stok kritis ke Owner. **Atomik**.
5. Client diarahkan ke nota (`/sale/[id]`). Keranjang dikosongkan.

### Perhitungan
- Subtotal = Σ(harga_jual × qty) — dihitung **server** dari `products.sale_price`.
- Total = max(subtotal − diskon, 0).
- Frontend **tidak** mengirim harga/total; hanya `product_id` + `quantity`.

## Riwayat & Pembatalan
- Kasir melihat transaksinya (`/cashier/transactions`), Owner melihat semua (`/owner/sales`).
- Kasir mengajukan pembatalan dari nota (alasan wajib). Owner meninjau di Approval.
  Jika disetujui: stok dikembalikan (`movement 'in'`, reference `cancellation`),
  `sales.status = 'cancelled'`, tercatat di audit. Transaksi tidak dihapus.

## Pembelian & Supplier (Owner)
- Supplier CRUD (`/owner/suppliers`, `/supplier/*`).
- Pembelian (`/purchase/new`) memilih supplier + item (qty, harga modal) → `purchases`
  status `pending`. Gudang menerima di `/purchase/[id]` (`receive_purchase`) → status
  `received`, stok bertambah, movement `in`.