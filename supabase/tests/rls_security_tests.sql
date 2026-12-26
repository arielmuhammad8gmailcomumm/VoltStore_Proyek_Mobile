-- =====================================================================
-- VoltStore — Supabase RLS & Security Tests (Tahap 4)
-- Jalankan seluruh file di Supabase Dashboard → SQL Editor.
--
-- Cara pakai:
--   1. Pastikan migrasi 0001-0003, seed.sql, dan akun demo sudah dibuat.
--   2. Tempel seluruh isi file ini lalu Run.
--   3. Semua baris hasil harus berstatus "LULUS". Bila ada "GAGAL",
--      periksa policy/function yang disebut pada kolom keterangan.
--
-- Catatan: file ini hanya MEMBACA data dan menguji operasi tulis yang
-- seharusnya ditolak. Semua perubahan dibungkus transaksi yang di-Rollback.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- BAGIAN A — Pemeriksaan katalog (deterministik, tidak butuh akun demo)
-- ---------------------------------------------------------------------
do $$
declare
  v_fail text[] := '{}';
  v_tbl text;
  v_cnt int;
begin
  -- A1: semua tabel di schema public mengaktifkan RLS
  for v_tbl in
    select c.relname from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
  loop
    if not exists (
      select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = v_tbl and c.relrowsecurity
    ) then
      v_fail := array_append(v_fail, 'A1 RLS nonaktif pada ' || v_tbl);
    end if;
  end loop;

  -- A2: audit_logs hanya punya policy SELECT (append-only dari client)
  select count(*) into v_cnt from pg_policies
  where schemaname = 'public' and tablename = 'audit_logs' and cmd <> 'SELECT';
  if v_cnt > 0 then
    v_fail := array_append(v_fail, 'A2 audit_logs punya policy tulis langsung');
  end if;

  -- A3: sales & sale_items tidak punya policy tulis langsung (hanya via RPC SECURITY DEFINER)
  select count(*) into v_cnt from pg_policies
  where schemaname = 'public' and tablename in ('sales', 'sale_items') and cmd in ('INSERT', 'UPDATE', 'DELETE');
  if v_cnt > 0 then
    v_fail := array_append(v_fail, 'A3 sales/sale_items punya policy tulis langsung');
  end if;

  -- A4: semua fungsi SECURITY DEFINER di public menetapkan search_path
  select count(*) into v_cnt
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%');
  if v_cnt > 0 then
    v_fail := array_append(v_fail, 'A4 ' || v_cnt || ' fungsi SECURITY DEFINER tanpa search_path');
  end if;

  -- A5: 7 RPC bisnis ada dan dapat dieksekusi authenticated
  select count(*) into v_cnt
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname in ('complete_sale','receive_purchase','request_cancellation','review_cancellation',
                      'request_stock_correction','review_stock_correction','adjust_stock')
    and has_function_privilege('authenticated', p.oid, 'EXECUTE');
  if v_cnt <> 7 then
    v_fail := array_append(v_fail, 'A5 hanya ' || v_cnt || '/7 RPC bisnis dapat dieksekusi authenticated');
  end if;

  -- A6: helper internal (log_audit, notify_user, notify_role) tidak dapat dieksekusi client
  select count(*) into v_cnt
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname in ('log_audit','notify_user','notify_role')
    and (has_function_privilege('authenticated', p.oid, 'EXECUTE')
         or has_function_privilege('anon', p.oid, 'EXECUTE'));
  if v_cnt > 0 then
    v_fail := array_append(v_fail, 'A6 helper internal dapat dieksekusi client');
  end if;

  if cardinality(v_fail) = 0 then
    raise notice 'LULUS — Bagian A: seluruh pemeriksaan katalog (RLS, policy, fungsi) terpenuhi';
  else
    raise exception 'GAGAL — Bagian A: %', array_to_string(v_fail, ' | ');
  end if;
end $$;

-- ---------------------------------------------------------------------
-- BAGIAN B — Skenario runtime dengan akun demo (butuh seed-users.mjs)
-- Setiap blok mencetak NOTICE "LULUS ..." atau melempar exception "GAGAL ...".
-- ---------------------------------------------------------------------
do $$
declare
  v_owner uuid; v_kasir uuid; v_gudang uuid;
  v_uid uuid;
  v_cnt int; v_before text; v_after text;
  v_sale uuid; v_product uuid;
begin
  select id into v_owner  from auth.users where email = 'owner@voltstore.id';
  select id into v_kasir  from auth.users where email = 'kasir@voltstore.id';
  select id into v_gudang from auth.users where email = 'gudang@voltstore.id';

  if v_owner is null or v_kasir is null or v_gudang is null then
    raise notice 'LEWATI — Bagian B: akun demo belum dibuat (jalankan supabase/scripts/seed-users.mjs)';
    return;
  end if;

  select id, sale_price::text into v_product, v_before from public.products order by name limit 1;
  select id into v_sale from public.sales limit 1;

  -- Helper: pasang identitas JWT pengguna lalu ganti role ke authenticated
  -- (SET LOCAL ROLE di dalam blok ini hanya berlaku sampai ROLLBACK).

  -- B1: Kasir TIDAK dapat mengubah harga produk (UPDATE 0 baris)
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.products set sale_price = sale_price + 999999 where id = v_product;
  get diagnostics v_cnt = row_count;
  execute 'reset role';
  select sale_price::text into v_after from public.products where id = v_product;
  if v_cnt = 0 and v_after = v_before then
    raise notice 'LULUS B1 — Kasir ditolak mengubah harga produk';
  else
    raise exception 'GAGAL B1 — Kasir berhasil mengubah harga produk';
  end if;

  -- B2: Gudang TIDAK dapat membuat transaksi penjualan langsung (harus via RPC)
  perform set_config('request.jwt.claims', json_build_object('sub', v_gudang, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    insert into public.sales (invoice_number, cashier_id, subtotal, discount, total, payment_method)
    values ('TEST-' || gen_random_uuid(), v_gudang, 1000, 0, 1000, 'cash');
    execute 'reset role';
    raise exception 'GAGAL B2 — Gudang berhasil INSERT sales langsung';
  exception when insufficient_privilege then
    execute 'reset role';
    raise notice 'LULUS B2 — Gudang ditolak INSERT sales langsung (RLS)';
  end;

  -- B3: Pengguna TIDAK dapat menulis audit_logs
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    insert into public.audit_logs (user_id, action, table_name, record_id, new_data)
    values (v_kasir, 'test', 'products', v_product, '{}'::jsonb);
    execute 'reset role';
    raise exception 'GAGAL B3 — Pengguna berhasil INSERT audit_logs';
  exception when insufficient_privilege then
    execute 'reset role';
    raise notice 'LULUS B3 — Pengguna ditolak menulis audit_logs (RLS)';
  end;

  -- B4: Kasir TIDAK dapat mengubah role dirinya menjadi owner
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.profiles set role = 'owner' where id = v_kasir;
  get diagnostics v_cnt = row_count;
  execute 'reset role';
  select role::text into v_after from public.profiles where id = v_kasir;
  if v_cnt = 0 and v_after = 'cashier' then
    raise notice 'LULUS B4 — Kasir ditolak menaikkan role dirinya';
  else
    raise exception 'GAGAL B4 — Kasir berhasil mengubah role menjadi %', v_after;
  end if;

  -- B5: Kasir hanya melihat sales miliknya sendiri
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into v_cnt from public.sales where cashier_id <> v_kasir;
  execute 'reset role';
  if v_cnt = 0 then
    raise notice 'LULUS B5 — Kasir hanya melihat transaksi miliknya';
  else
    raise exception 'GAGAL B5 — Kasir dapat melihat % transaksi kasir lain', v_cnt;
  end if;

  -- B6: Kasir TIDAK dapat memanggil review_cancellation (bukan owner)
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.review_cancellation(gen_random_uuid(), true, 'uji');
    execute 'reset role';
    raise exception 'GAGAL B6 — Kasir berhasil memanggil review_cancellation';
  exception when others then
    execute 'reset role';
    if sqlerrm ilike '%FORBIDDEN%' then
      raise notice 'LULUS B6 — RPC review_cancellation menolak kasir (FORBIDDEN)';
    else
      raise exception 'GAGAL B6 — Error tak terduga: %', sqlerrm;
    end if;
  end;

  -- B7: Kasir TIDAK dapat memanggil complete_sale dengan role gudang/anon
  perform set_config('request.jwt.claims', json_build_object('sub', v_gudang, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.complete_sale(jsonb_build_array(jsonb_build_object('product_id', v_product, 'quantity', 1)), 'cash', null, 0);
    execute 'reset role';
    raise exception 'GAGAL B7 — Gudang berhasil memanggil complete_sale';
  exception when others then
    execute 'reset role';
    if sqlerrm ilike '%FORBIDDEN%' then
      raise notice 'LULUS B7 — RPC complete_sale menolak petugas gudang (FORBIDDEN)';
    else
      raise exception 'GAGAL B7 — Error tak terduga: %', sqlerrm;
    end if;
  end;

  -- B8: complete_sale menolak jumlah melebihi stok (INSUFFICIENT_STOCK)
  perform set_config('request.jwt.claims', json_build_object('sub', v_kasir, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.complete_sale(jsonb_build_array(jsonb_build_object('product_id', v_product, 'quantity', 999999)), 'cash', null, 0);
    execute 'reset role';
    raise exception 'GAGAL B8 — complete_sale menerima kuantitas melebihi stok';
  exception when others then
    execute 'reset role';
    if sqlerrm ilike '%INSUFFICIENT_STOCK%' then
      raise notice 'LULUS B8 — complete_sale menolak stok tidak cukup (INSUFFICIENT_STOCK)';
    else
      raise exception 'GAGAL B8 — Error tak terduga: %', sqlerrm;
    end if;
  end;

  -- B9: Owner dapat membaca seluruh sales & audit_logs
  perform set_config('request.jwt.claims', json_build_object('sub', v_owner, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into v_cnt from public.audit_logs;
  execute 'reset role';
  raise notice 'INFO B9 — Owner dapat membaca audit_logs (% baris)', v_cnt;

  raise notice 'SELESAI — Bagian B selesai. Semua NOTICE LULUS berarti pengujian keamanan lolos.';
end $$;

rollback;
