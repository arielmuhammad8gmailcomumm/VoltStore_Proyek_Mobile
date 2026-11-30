-- ============================================================================
-- VoltStore — Migrasi 1: Schema dasar (ekstensi, enum, tabel, index, trigger)
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('owner', 'cashier', 'warehouse');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.stock_movement_type as enum ('initial', 'in', 'out', 'adjustment', 'opname');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.purchase_status as enum ('pending', 'received', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.sale_status as enum ('completed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'qris', 'transfer', 'debit');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.request_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.correction_type as enum ('increase', 'decrease');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.approval_action as enum ('approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_type as enum ('stock_low', 'approval', 'general');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Tabel
-- ----------------------------------------------------------------------------

-- Profil pengguna, terhubung 1:1 dengan auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role public.user_role not null default 'cashier',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  barcode text unique,
  category_id uuid references public.categories (id) on delete set null,
  brand text,
  specification text,
  unit text not null default 'pcs',
  cost_price numeric(15,2) not null default 0 check (cost_price >= 0),
  sale_price numeric(15,2) not null default 0 check (sale_price >= 0),
  min_stock integer not null default 5 check (min_stock >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  contact_name text,
  phone text,
  email text,
  address text,
  created_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products (id) on delete cascade,
  movement_type public.stock_movement_type not null,
  quantity integer not null,
  reference_type text,
  reference_id uuid,
  note text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default uuid_generate_v4(),
  supplier_id uuid not null references public.suppliers (id) on delete restrict,
  invoice_number text,
  status public.purchase_status not null default 'pending',
  total numeric(15,2) not null default 0 check (total >= 0),
  note text,
  created_by uuid references public.profiles (id) on delete set null,
  received_by uuid references public.profiles (id) on delete set null,
  received_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.purchase_items (
  id uuid primary key default uuid_generate_v4(),
  purchase_id uuid not null references public.purchases (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  cost_price numeric(15,2) not null check (cost_price >= 0),
  subtotal numeric(15,2) not null check (subtotal >= 0)
);

create table if not exists public.sales (
  id uuid primary key default uuid_generate_v4(),
  cashier_id uuid not null references public.profiles (id) on delete restrict,
  customer_name text,
  subtotal numeric(15,2) not null check (subtotal >= 0),
  discount numeric(15,2) not null default 0 check (discount >= 0),
  total numeric(15,2) not null check (total >= 0),
  payment_method public.payment_method not null default 'cash',
  status public.sale_status not null default 'completed',
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(15,2) not null check (unit_price >= 0),
  subtotal numeric(15,2) not null check (subtotal >= 0)
);

create table if not exists public.cancellation_requests (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references public.sales (id) on delete cascade,
  requested_by uuid not null references public.profiles (id) on delete restrict,
  reason text not null,
  status public.request_status not null default 'pending',
  reviewed_by uuid references public.profiles (id) on delete set null,
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- Maksimal satu pengajuan pembatalan yang masih pending per transaksi
create unique index if not exists one_pending_cancellation_per_sale
  on public.cancellation_requests (sale_id)
  where status = 'pending';

create table if not exists public.stock_correction_requests (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products (id) on delete cascade,
  requested_by uuid not null references public.profiles (id) on delete restrict,
  correction_type public.correction_type not null,
  quantity integer not null check (quantity > 0),
  reason text not null,
  status public.request_status not null default 'pending',
  reviewed_by uuid references public.profiles (id) on delete set null,
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.approval_records (
  id uuid primary key default uuid_generate_v4(),
  request_type text not null,
  request_id uuid not null,
  action public.approval_action not null,
  decided_by uuid not null references public.profiles (id) on delete restrict,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  changes jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type public.notification_type not null default 'general',
  title text not null,
  body text not null,
  data jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Index
-- ----------------------------------------------------------------------------
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_name_idx on public.products (name);
create index if not exists products_barcode_idx on public.products (barcode);
create index if not exists stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index if not exists purchase_items_purchase_idx on public.purchase_items (purchase_id);
create index if not exists sale_items_sale_idx on public.sale_items (sale_id);
create index if not exists sales_created_idx on public.sales (created_at desc);
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs (entity, entity_id);
create index if not exists notifications_user_idx on public.notifications (user_id, is_read);

-- ----------------------------------------------------------------------------
-- Trigger: updated_at otomatis
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Trigger: buat profil otomatis saat pengguna baru mendaftar
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'cashier'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
