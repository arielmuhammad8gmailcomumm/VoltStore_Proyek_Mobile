-- ============================================================================
-- VoltStore — Seed data referensi (kategori, supplier, produk, stok awal)
-- ============================================================================
-- Jalankan setelah migrasi. Tidak menyentuh auth.users (akun demo dibuat
-- lewat supabase/scripts/seed-users.mjs). Produk memakai barcode EAN-13
-- realistis agar fitur barcode scanner dapat langsung diuji.

-- ----------------------------------------------------------------------------
-- Kategori
-- ----------------------------------------------------------------------------
insert into public.categories (id, name) values
  ('10000000-0000-0000-0000-000000000001', 'Kabel'),
  ('10000000-0000-0000-0000-000000000002', 'Lampu'),
  ('10000000-0000-0000-0000-000000000003', 'Saklar & Stopkontak'),
  ('10000000-0000-0000-0000-000000000004', 'MCB & Pengaman'),
  ('10000000-0000-0000-0000-000000000005', 'Pipa & Conduit'),
  ('10000000-0000-0000-0000-000000000006', 'Aksesoris Listrik')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Supplier
-- ----------------------------------------------------------------------------
insert into public.suppliers (id, name, contact_name, phone, email, address) values
  ('20000000-0000-0000-0000-000000000001', 'PT Sinar Listrik Nusantara', 'Budi Hartono', '081234567801', 'sales@sinarlistrik.id', 'Jl. Raya Industri No. 10, Jakarta'),
  ('20000000-0000-0000-0000-000000000002', 'CV Kabel Jaya Abadi', 'Siti Rahma', '081234567802', 'cs@kabeljaya.id', 'Jl. Kabel Mas No. 22, Surabaya'),
  ('20000000-0000-0000-0000-000000000003', 'PT Cahaya Teknik Elektrikal', 'Andi Wijaya', '081234567803', 'admin@cahayateknik.id', 'Jl. Gatot Subroto No. 5, Malang')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Produk (beberapa sengaja stok rendah agar status "stok kritis" terlihat)
-- ----------------------------------------------------------------------------
insert into public.products
  (id, name, barcode, category_id, brand, specification, unit, cost_price, sale_price, min_stock, stock_quantity) values
  ('30000000-0000-0000-0000-000000000001', 'Kabel NYM 2x1.5 mm²', '8992755120001', '10000000-0000-0000-0000-000000000001', 'Supreme', 'Kabel listrik NYM 2 inti, 1.5mm, roll 50 meter', 'roll', 235000, 275000, 10, 8),
  ('30000000-0000-0000-0000-000000000002', 'Kabel NYM 3x2.5 mm²', '8992755120002', '10000000-0000-0000-0000-000000000001', 'Supreme', 'Kabel listrik NYM 3 inti, 2.5mm, roll 50 meter', 'roll', 385000, 450000, 8, 30),
  ('30000000-0000-0000-0000-000000000003', 'Kabel NYAF 1x2.5 mm²', '8992755120003', '10000000-0000-0000-0000-000000000001', 'Kabelindo', 'Kabel serabut NYAF 2.5mm, roll 100 meter', 'roll', 180000, 215000, 10, 25),
  ('30000000-0000-0000-0000-000000000004', 'Lampu LED Philips 12W', '8992755120004', '10000000-0000-0000-0000-000000000002', 'Philips', 'Lampu LED putih 12W, fitting E27', 'pcs', 18500, 25000, 20, 120),
  ('30000000-0000-0000-0000-000000000005', 'Lampu LED Philips 18W', '8992755120005', '10000000-0000-0000-0000-000000000002', 'Philips', 'Lampu LED putih 18W, fitting E27', 'pcs', 28000, 38000, 15, 80),
  ('30000000-0000-0000-0000-000000000006', 'Lampu Pijar 60W', '8992755120006', '10000000-0000-0000-0000-000000000002', 'Osram', 'Lampu pijar 60W, fitting E27', 'pcs', 5500, 9000, 25, 45),
  ('30000000-0000-0000-0000-000000000007', 'Saklar Seri Broco', '8992755120007', '10000000-0000-0000-0000-000000000003', 'Broco', 'Saklar seri 2 gang, putih', 'pcs', 9500, 14000, 30, 200),
  ('30000000-0000-0000-0000-000000000008', 'Stopkontak Broco', '8992755120008', '10000000-0000-0000-0000-000000000003', 'Broco', 'Stopkontak tanam 1 lubang, putih', 'pcs', 12000, 17500, 25, 15),
  ('30000000-0000-0000-0000-000000000009', 'MCB 1P 6A Schneider', '8992755120009', '10000000-0000-0000-0000-000000000004', 'Schneider', 'Miniature Circuit Breaker 1 pole 6 Ampere', 'pcs', 22000, 32000, 10, 60),
  ('30000000-0000-0000-0000-000000000010', 'MCB 1P 16A Schneider', '8992755120010', '10000000-0000-0000-0000-000000000004', 'Schneider', 'Miniature Circuit Breaker 1 pole 16 Ampere', 'pcs', 25000, 36000, 10, 50),
  ('30000000-0000-0000-0000-000000000011', 'MCB 2P 10A Schneider', '8992755120011', '10000000-0000-0000-0000-000000000004', 'Schneider', 'Miniature Circuit Breaker 2 pole 10 Ampere', 'pcs', 52000, 70000, 8, 35),
  ('30000000-0000-0000-0000-000000000012', 'Pipa Conduit PVC 5/8"', '8992755120012', '10000000-0000-0000-0000-000000000005', 'Maspion', 'Pipa conduit PVC 5/8 inch, panjang 3 meter', 'batang', 15000, 21000, 20, 90),
  ('30000000-0000-0000-0000-000000000013', 'Pipa Conduit PVC 3/4"', '8992755120013', '10000000-0000-0000-0000-000000000005', 'Maspion', 'Pipa conduit PVC 3/4 inch, panjang 3 meter', 'batang', 19000, 26000, 15, 70),
  ('30000000-0000-0000-0000-000000000014', 'Klem Pipa 5/8"', '8992755120014', '10000000-0000-0000-0000-000000000006', 'Maspion', 'Klem pipa conduit 5/8 inch, isi 10', 'pcs', 1500, 3000, 50, 400),
  ('30000000-0000-0000-0000-000000000015', 'Isolasi Listrik', '8992755120015', '10000000-0000-0000-0000-000000000006', 'Nitto', 'Isolasi listrik vinyl, warna hitam', 'pcs', 6000, 10000, 20, 100),
  ('30000000-0000-0000-0000-000000000016', 'Terminal Strip 4 Lubang', '8992755120016', '10000000-0000-0000-0000-000000000006', 'Legrand', 'Terminal strip 4 lubang, 15 Ampere', 'pcs', 4500, 8000, 20, 130)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Pergerakan stok awal (agar riwayat konsisten dengan stok produk)
-- ----------------------------------------------------------------------------
insert into public.stock_movements (product_id, movement_type, quantity, note)
select id, 'initial', stock_quantity, 'Stok awal (seed)'
from public.products
on conflict do nothing;
