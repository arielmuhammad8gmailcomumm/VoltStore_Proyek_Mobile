-- ============================================================================
-- VoltStore — Migrasi 3: Business logic (SECURITY DEFINER functions) & audit
-- ============================================================================
-- Seluruh penulisan data sensitif (stok, transaksi, approval) dilakukan lewat
-- function di sini sehingga harga & stok tervalidasi di database, bukan dari
-- nilai yang dikirim client. Function memeriksa role pemanggil via auth.uid().

-- ----------------------------------------------------------------------------
-- Helper internal (TIDAK boleh dipanggil langsung oleh client)
-- ----------------------------------------------------------------------------

create or replace function public.log_audit(
  p_action text,
  p_entity text,
  p_entity_id uuid,
  p_changes jsonb default null,
  p_user_id uuid default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs (user_id, action, entity, entity_id, changes)
  values (coalesce(p_user_id, auth.uid()), p_action, p_entity, p_entity_id, p_changes);
end;
$$;

create or replace function public.notify_user(
  p_user_id uuid,
  p_type public.notification_type,
  p_title text,
  p_body text,
  p_data jsonb default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, data)
  values (p_user_id, p_type, p_title, p_body, p_data);
end;
$$;

create or replace function public.notify_role(
  p_role public.user_role,
  p_type public.notification_type,
  p_title text,
  p_body text,
  p_data jsonb default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, type, title, body, data)
  select id, p_type, p_title, p_body, p_data
  from public.profiles
  where role = p_role;
end;
$$;

-- Blokir pemanggilan langsung helper dari client.
revoke execute on function public.log_audit(text, text, uuid, jsonb, uuid) from public, anon, authenticated;
revoke execute on function public.notify_user(uuid, public.notification_type, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.notify_role(public.user_role, public.notification_type, text, text, jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- Pencatatan perubahan harga produk (trigger audit)
-- ----------------------------------------------------------------------------
create or replace function public.audit_product_price_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.cost_price is distinct from old.cost_price)
     or (new.sale_price is distinct from old.sale_price) then
    perform public.log_audit(
      'product.price_changed',
      'product',
      new.id,
      jsonb_build_object(
        'old_cost_price', old.cost_price,
        'new_cost_price', new.cost_price,
        'old_sale_price', old.sale_price,
        'new_sale_price', new.sale_price
      )
    );
  end if;
  return new;
end;
$$;

drop trigger if exists products_audit_price on public.products;
create trigger products_audit_price
  after update on public.products
  for each row execute function public.audit_product_price_change();

-- ----------------------------------------------------------------------------
-- complete_sale — transaksi kasir (harga & stok divalidasi di server)
-- ----------------------------------------------------------------------------
create or replace function public.complete_sale(
  p_items jsonb,
  p_payment_method text,
  p_customer_name text default null,
  p_discount numeric default 0
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_sale_id uuid;
  v_subtotal numeric := 0;
  v_total numeric := 0;
  item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_price numeric;
  v_stock integer;
  v_line numeric;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'cashier' then
    raise exception 'FORBIDDEN: hanya kasir yang dapat membuat transaksi';
  end if;

  if p_payment_method not in ('cash', 'qris', 'transfer', 'debit') then
    raise exception 'INVALID: metode pembayaran tidak valid';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'INVALID: keranjang kosong';
  end if;

  if coalesce(p_discount, 0) < 0 then
    raise exception 'INVALID: diskon tidak valid';
  end if;

  insert into public.sales (cashier_id, customer_name, subtotal, discount, total, payment_method)
  values (v_user, p_customer_name, 0, coalesce(p_discount, 0), 0, p_payment_method::public.payment_method)
  returning id into v_sale_id;

  for item in select * from jsonb_array_elements(p_items) loop
    v_product_id := (item ->> 'product_id')::uuid;
    v_qty := (item ->> 'quantity')::integer;

    if v_product_id is null or v_qty is null or v_qty <= 0 then
      raise exception 'INVALID: item keranjang tidak valid';
    end if;

    -- Harga & stok diambil dari DB dengan kunci baris (anti race condition).
    select sale_price, stock_quantity into v_price, v_stock
      from public.products
      where id = v_product_id and is_active = true
      for update;

    if not found then
      raise exception 'NOT_FOUND: produk tidak ditemukan atau nonaktif';
    end if;

    if v_stock < v_qty then
      raise exception 'INSUFFICIENT_STOCK: stok tidak cukup untuk %', (select name from public.products where id = v_product_id);
    end if;

    v_line := v_price * v_qty;
    v_subtotal := v_subtotal + v_line;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, subtotal)
    values (v_sale_id, v_product_id, v_qty, v_price, v_line);

    update public.products
      set stock_quantity = stock_quantity - v_qty
      where id = v_product_id;

    insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
    values (v_product_id, 'out', -v_qty, 'sale', v_sale_id, 'Penjualan', v_user);

    -- Notifikasi stok kritis ke owner jika stok menyentuh/menembus batas minimum.
    if exists (select 1 from public.products where id = v_product_id and stock_quantity <= min_stock) then
      perform public.notify_role('owner', 'stock_low',
        'Stok Kritis',
        (select name from public.products where id = v_product_id) || ' mencapai stok minimum.',
        jsonb_build_object('product_id', v_product_id));
    end if;
  end loop;

  v_total := greatest(v_subtotal - coalesce(p_discount, 0), 0);
  update public.sales set subtotal = v_subtotal, total = v_total where id = v_sale_id;

  perform public.log_audit('sale.completed', 'sale', v_sale_id,
    jsonb_build_object('total', v_total, 'payment_method', p_payment_method), v_user);

  return v_sale_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- receive_purchase — petugas gudang menerima barang & menambah stok
-- ----------------------------------------------------------------------------
create or replace function public.receive_purchase(p_purchase_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_status public.purchase_status;
  v_item record;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'warehouse' then
    raise exception 'FORBIDDEN: hanya petugas gudang yang dapat menerima barang';
  end if;

  select status into v_status from public.purchases where id = p_purchase_id for update;
  if not found then
    raise exception 'NOT_FOUND: pembelian tidak ditemukan';
  end if;
  if v_status <> 'pending' then
    raise exception 'INVALID: pembelian sudah diproses';
  end if;

  for v_item in select * from public.purchase_items where purchase_id = p_purchase_id loop
    update public.products set stock_quantity = stock_quantity + v_item.quantity where id = v_item.product_id;
    insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
    values (v_item.product_id, 'in', v_item.quantity, 'purchase', p_purchase_id, 'Penerimaan barang', v_user);
  end loop;

  update public.purchases
    set status = 'received', received_by = v_user, received_at = now()
    where id = p_purchase_id;

  perform public.log_audit('purchase.received', 'purchase', p_purchase_id, null, v_user);
end;
$$;

-- ----------------------------------------------------------------------------
-- request_cancellation — kasir mengajukan pembatalan transaksi
-- ----------------------------------------------------------------------------
create or replace function public.request_cancellation(p_sale_id uuid, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_status public.sale_status;
  v_existing int;
  v_req_id uuid;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'cashier' then
    raise exception 'FORBIDDEN: hanya kasir yang dapat mengajukan pembatalan';
  end if;

  if p_reason is null or length(trim(p_reason)) = 0 then
    raise exception 'INVALID: alasan pembatalan wajib diisi';
  end if;

  select status into v_status from public.sales where id = p_sale_id;
  if not found then
    raise exception 'NOT_FOUND: transaksi tidak ditemukan';
  end if;
  if v_status <> 'completed' then
    raise exception 'INVALID: transaksi ini tidak dapat dibatalkan';
  end if;

  select count(*) into v_existing
    from public.cancellation_requests
    where sale_id = p_sale_id and status = 'pending';
  if v_existing > 0 then
    raise exception 'INVALID: sudah ada pengajuan pembatalan untuk transaksi ini';
  end if;

  insert into public.cancellation_requests (sale_id, requested_by, reason)
  values (p_sale_id, v_user, p_reason)
  returning id into v_req_id;

  perform public.log_audit('cancellation.requested', 'cancellation_request', v_req_id,
    jsonb_build_object('sale_id', p_sale_id), v_user);

  perform public.notify_role('owner', 'approval',
    'Pengajuan Pembatalan', 'Ada pengajuan pembatalan transaksi yang perlu ditinjau.',
    jsonb_build_object('request_type', 'cancellation', 'request_id', v_req_id));

  return v_req_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- review_cancellation — owner menyetujui / menolak pembatalan
-- ----------------------------------------------------------------------------
create or replace function public.review_cancellation(p_request_id uuid, p_approve boolean, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_req record;
  v_item record;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'owner' then
    raise exception 'FORBIDDEN: hanya owner yang dapat meninjau pengajuan';
  end if;

  select * into v_req from public.cancellation_requests where id = p_request_id for update;
  if not found then
    raise exception 'NOT_FOUND: pengajuan tidak ditemukan';
  end if;
  if v_req.status <> 'pending' then
    raise exception 'INVALID: pengajuan sudah diproses';
  end if;

  if p_approve then
    for v_item in select * from public.sale_items where sale_id = v_req.sale_id loop
      update public.products set stock_quantity = stock_quantity + v_item.quantity where id = v_item.product_id;
      insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
      values (v_item.product_id, 'in', v_item.quantity, 'cancellation', v_req.sale_id, 'Pembatalan transaksi', v_user);
    end loop;
    update public.sales set status = 'cancelled' where id = v_req.sale_id;
  end if;

  update public.cancellation_requests
    set status = case when p_approve then 'approved' else 'rejected' end,
        reviewed_by = v_user,
        review_note = p_note,
        reviewed_at = now()
    where id = p_request_id;

  insert into public.approval_records (request_type, request_id, action, decided_by, note)
  values ('cancellation', p_request_id, case when p_approve then 'approved' else 'rejected' end, v_user, p_note);

  perform public.log_audit(
    'cancellation.' || case when p_approve then 'approved' else 'rejected' end,
    'cancellation_request', p_request_id, null, v_user);

  perform public.notify_user(v_req.requested_by, 'approval',
    'Status Pembatalan',
    'Pengajuan pembatalan Anda ' || case when p_approve then 'disetujui' else 'ditolak' end || '.',
    jsonb_build_object('request_type', 'cancellation', 'request_id', p_request_id));
end;
$$;

-- ----------------------------------------------------------------------------
-- request_stock_correction — petugas gudang mengajukan koreksi stok
-- ----------------------------------------------------------------------------
create or replace function public.request_stock_correction(
  p_product_id uuid,
  p_correction_type text,
  p_quantity integer,
  p_reason text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_req_id uuid;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'warehouse' then
    raise exception 'FORBIDDEN: hanya petugas gudang yang dapat mengajukan koreksi';
  end if;

  if p_correction_type not in ('increase', 'decrease') then
    raise exception 'INVALID: jenis koreksi tidak valid';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'INVALID: jumlah koreksi harus lebih dari nol';
  end if;
  if p_reason is null or length(trim(p_reason)) = 0 then
    raise exception 'INVALID: alasan koreksi wajib diisi';
  end if;

  insert into public.stock_correction_requests (product_id, requested_by, correction_type, quantity, reason)
  values (p_product_id, v_user, p_correction_type::public.correction_type, p_quantity, p_reason)
  returning id into v_req_id;

  perform public.log_audit('stock_correction.requested', 'stock_correction_request', v_req_id,
    jsonb_build_object('product_id', p_product_id, 'type', p_correction_type, 'quantity', p_quantity), v_user);

  perform public.notify_role('owner', 'approval',
    'Pengajuan Koreksi Stok', 'Ada pengajuan koreksi stok yang perlu ditinjau.',
    jsonb_build_object('request_type', 'stock_correction', 'request_id', v_req_id));

  return v_req_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- review_stock_correction — owner menyetujui / menolak koreksi stok
-- ----------------------------------------------------------------------------
create or replace function public.review_stock_correction(p_request_id uuid, p_approve boolean, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_req record;
  v_stock integer;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'owner' then
    raise exception 'FORBIDDEN: hanya owner yang dapat meninjau koreksi';
  end if;

  select * into v_req from public.stock_correction_requests where id = p_request_id for update;
  if not found then
    raise exception 'NOT_FOUND: pengajuan tidak ditemukan';
  end if;
  if v_req.status <> 'pending' then
    raise exception 'INVALID: pengajuan sudah diproses';
  end if;

  if p_approve then
    select stock_quantity into v_stock from public.products where id = v_req.product_id for update;
    if v_req.correction_type = 'decrease' and v_stock < v_req.quantity then
      raise exception 'INSUFFICIENT_STOCK: stok saat ini tidak mencukupi untuk koreksi';
    end if;

    if v_req.correction_type = 'increase' then
      update public.products set stock_quantity = stock_quantity + v_req.quantity where id = v_req.product_id;
      insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
      values (v_req.product_id, 'adjustment', v_req.quantity, 'stock_correction', v_req.id, 'Koreksi stok (disetujui)', v_user);
    else
      update public.products set stock_quantity = stock_quantity - v_req.quantity where id = v_req.product_id;
      insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
      values (v_req.product_id, 'adjustment', -v_req.quantity, 'stock_correction', v_req.id, 'Koreksi stok (disetujui)', v_user);
    end if;
  end if;

  update public.stock_correction_requests
    set status = case when p_approve then 'approved' else 'rejected' end,
        reviewed_by = v_user,
        review_note = p_note,
        reviewed_at = now()
    where id = p_request_id;

  insert into public.approval_records (request_type, request_id, action, decided_by, note)
  values ('stock_correction', p_request_id, case when p_approve then 'approved' else 'rejected' end, v_user, p_note);

  perform public.log_audit(
    'stock_correction.' || case when p_approve then 'approved' else 'rejected' end,
    'stock_correction_request', p_request_id, null, v_user);

  perform public.notify_user(v_req.requested_by, 'approval',
    'Status Koreksi Stok',
    'Pengajuan koreksi stok Anda ' || case when p_approve then 'disetujui' else 'ditolak' end || '.',
    jsonb_build_object('request_type', 'stock_correction', 'request_id', p_request_id));
end;
$$;

-- ----------------------------------------------------------------------------
-- adjust_stock — owner melakukan stock opname (mengatur jumlah aktual)
-- ----------------------------------------------------------------------------
create or replace function public.adjust_stock(p_product_id uuid, p_actual_quantity integer, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_role public.user_role;
  v_stock integer;
  v_delta integer;
begin
  if v_user is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role <> 'owner' then
    raise exception 'FORBIDDEN: hanya owner yang dapat melakukan stock opname';
  end if;

  if p_actual_quantity is null or p_actual_quantity < 0 then
    raise exception 'INVALID: jumlah aktual tidak valid';
  end if;

  select stock_quantity into v_stock from public.products where id = p_product_id for update;
  if not found then
    raise exception 'NOT_FOUND: produk tidak ditemukan';
  end if;

  v_delta := p_actual_quantity - v_stock;
  if v_delta <> 0 then
    update public.products set stock_quantity = p_actual_quantity where id = p_product_id;
    insert into public.stock_movements (product_id, movement_type, quantity, reference_type, reference_id, note, created_by)
    values (p_product_id, 'opname', v_delta, 'opname', null, coalesce(p_note, 'Stock opname'), v_user);
  end if;

  perform public.log_audit('stock.opname', 'product', p_product_id,
    jsonb_build_object('old_stock', v_stock, 'new_stock', p_actual_quantity, 'delta', v_delta), v_user);
end;
$$;
