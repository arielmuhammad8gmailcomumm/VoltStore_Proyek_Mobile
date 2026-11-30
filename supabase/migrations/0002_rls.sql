-- ============================================================================
-- VoltStore — Migrasi 2: Row Level Security + helper role
-- ============================================================================

-- Helper: role pengguna yang sedang login (SECURITY DEFINER agar tidak
-- memicu rekursi RLS saat dibaca dari policy lain).
create or replace function public.get_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- Aktifkan RLS pada seluruh tabel yang menyimpan data sensitif
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.suppliers enable row level security;
alter table public.stock_movements enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.cancellation_requests enable row level security;
alter table public.stock_correction_requests enable row level security;
alter table public.approval_records enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

-- ============================================================================
-- profiles
-- ============================================================================
drop policy if exists "profiles_select_own_or_owner" on public.profiles;
create policy "profiles_select_own_or_owner"
  on public.profiles for select
  using (id = auth.uid() or public.get_user_role() = 'owner');

-- Owner dapat mengelola profil karyawan (termasuk mengubah role).
drop policy if exists "profiles_update_owner" on public.profiles;
create policy "profiles_update_owner"
  on public.profiles for update
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

-- Pengguna hanya dapat memperbarui profilnya sendiri DAN tidak boleh mengubah role.
drop policy if exists "profiles_update_self_no_role_change" on public.profiles;
create policy "profiles_update_self_no_role_change"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.get_user_role());

-- ============================================================================
-- categories
-- ============================================================================
drop policy if exists "categories_select_auth" on public.categories;
create policy "categories_select_auth"
  on public.categories for select
  using (auth.uid() is not null);

drop policy if exists "categories_manage_owner" on public.categories;
create policy "categories_manage_owner"
  on public.categories for all
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

-- ============================================================================
-- products
-- ============================================================================
drop policy if exists "products_select_auth" on public.products;
create policy "products_select_auth"
  on public.products for select
  using (auth.uid() is not null);

-- Hanya owner yang dapat menambah / mengubah / menghapus produk & harga.
drop policy if exists "products_insert_owner" on public.products;
create policy "products_insert_owner"
  on public.products for insert
  with check (public.get_user_role() = 'owner');

drop policy if exists "products_update_owner" on public.products;
create policy "products_update_owner"
  on public.products for update
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

drop policy if exists "products_delete_owner" on public.products;
create policy "products_delete_owner"
  on public.products for delete
  using (public.get_user_role() = 'owner');

-- ============================================================================
-- suppliers
-- ============================================================================
drop policy if exists "suppliers_select_auth" on public.suppliers;
create policy "suppliers_select_auth"
  on public.suppliers for select
  using (auth.uid() is not null);

drop policy if exists "suppliers_manage_owner" on public.suppliers;
create policy "suppliers_manage_owner"
  on public.suppliers for all
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

-- ============================================================================
-- stock_movements  (riwayat hanya dibaca owner & gudang; tulis via function)
-- ============================================================================
drop policy if exists "stock_movements_select_staff" on public.stock_movements;
create policy "stock_movements_select_staff"
  on public.stock_movements for select
  using (public.get_user_role() in ('owner', 'warehouse'));

-- ============================================================================
-- purchases
-- ============================================================================
drop policy if exists "purchases_select_staff" on public.purchases;
create policy "purchases_select_staff"
  on public.purchases for select
  using (public.get_user_role() in ('owner', 'warehouse'));

drop policy if exists "purchases_insert_owner" on public.purchases;
create policy "purchases_insert_owner"
  on public.purchases for insert
  with check (public.get_user_role() = 'owner');

drop policy if exists "purchases_update_owner" on public.purchases;
create policy "purchases_update_owner"
  on public.purchases for update
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

-- ============================================================================
-- purchase_items
-- ============================================================================
drop policy if exists "purchase_items_select_staff" on public.purchase_items;
create policy "purchase_items_select_staff"
  on public.purchase_items for select
  using (public.get_user_role() in ('owner', 'warehouse'));

drop policy if exists "purchase_items_manage_owner" on public.purchase_items;
create policy "purchase_items_manage_owner"
  on public.purchase_items for all
  using (public.get_user_role() = 'owner')
  with check (public.get_user_role() = 'owner');

-- ============================================================================
-- sales
-- ============================================================================
drop policy if exists "sales_select_owner_or_own" on public.sales;
create policy "sales_select_owner_or_own"
  on public.sales for select
  using (public.get_user_role() = 'owner' or cashier_id = auth.uid());

-- ============================================================================
-- sale_items
-- ============================================================================
drop policy if exists "sale_items_select_owner_or_own" on public.sale_items;
create policy "sale_items_select_owner_or_own"
  on public.sale_items for select
  using (
    public.get_user_role() = 'owner'
    or sale_id in (select id from public.sales where cashier_id = auth.uid())
  );

-- ============================================================================
-- cancellation_requests  (tulis & review via function)
-- ============================================================================
drop policy if exists "cancellation_select_owner_or_own" on public.cancellation_requests;
create policy "cancellation_select_owner_or_own"
  on public.cancellation_requests for select
  using (public.get_user_role() = 'owner' or requested_by = auth.uid());

-- ============================================================================
-- stock_correction_requests
-- ============================================================================
drop policy if exists "correction_select_owner_or_own" on public.stock_correction_requests;
create policy "correction_select_owner_or_own"
  on public.stock_correction_requests for select
  using (public.get_user_role() = 'owner' or requested_by = auth.uid());

-- ============================================================================
-- approval_records  (hanya owner yang membaca keputusan approval)
-- ============================================================================
drop policy if exists "approval_records_select_owner" on public.approval_records;
create policy "approval_records_select_owner"
  on public.approval_records for select
  using (public.get_user_role() = 'owner');

-- ============================================================================
-- audit_logs  (baca: owner semua / pengguna milik sendiri; TIDAK boleh ditulis)
-- ============================================================================
drop policy if exists "audit_logs_select" on public.audit_logs;
create policy "audit_logs_select"
  on public.audit_logs for select
  using (public.get_user_role() = 'owner' or user_id = auth.uid());

-- Tidak ada policy INSERT/UPDATE/DELETE => pengguna biasa tidak dapat
-- mengubah audit log. Penulisan hanya lewat function SECURITY DEFINER / trigger.

-- ============================================================================
-- notifications
-- ============================================================================
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
  on public.notifications for select
  using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
  on public.notifications for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own"
  on public.notifications for delete
  using (user_id = auth.uid());
