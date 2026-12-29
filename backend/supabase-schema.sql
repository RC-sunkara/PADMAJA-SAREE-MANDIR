-- ==========================================================================
-- PADMAJA SAREE MANDIR — PHASE 2 PRODUCTION SUPABASE POSTGRES SCHEMA
-- Enables multi-device sync, private customer ledgers (khata), verified
-- payments, real-time order alerts, and Row-Level Security (RLS).
-- Run inside a PRIVATE Supabase project (never expose service_role key).
-- ==========================================================================

-- 1. Business Settings (single row, admin-only write)
create table if not exists business_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Padmaja Saree Mandir',
  whatsapp_number text not null,
  upi_id text not null,
  upi_payee_name text not null,
  studio_address text,
  bank_details text,
  gst_enabled boolean not null default false,
  gstin text,
  default_hsn text not null default '5007',
  gst_rate_pct numeric(5,2) not null default 5.00,
  delivery_options jsonb not null default '{}'::jsonb,
  addons jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Admin roles table (maps Supabase auth.users -> seller access)
create table if not exists staff_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff_inventory')),
  created_at timestamptz not null default now()
);

create or replace function is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from staff_roles
    where user_id = auth.uid() and role in ('owner', 'staff_inventory')
  );
$$;

create or replace function is_owner()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from staff_roles
    where user_id = auth.uid() and role = 'owner'
  );
$$;

-- 3. Weaver / Supplier Directory
create table if not exists suppliers (
  id text primary key,
  name text not null,
  cluster text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

-- 4. Sarees Catalog (public read for published items, private cost_price_inr!)
create table if not exists sarees (
  id text primary key,
  sku text unique not null,
  name text not null,
  weave text not null,
  region text not null,
  occasion text not null,
  price_inr integer not null check (price_inr >= 0),
  cost_price_inr integer default 0,
  stock integer not null default 0 check (stock >= 0),
  reserved_stock integer not null default 0 check (reserved_stock >= 0),
  status text not null check (status in ('In Stock', 'Only 1 Left', 'Sold Out', 'Draft')),
  description text,
  care text,
  main_photo text,
  model_photo text,
  model_pose_label text default 'Studio Editorial',
  supplier_id text references suppliers(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Public safe view hiding cost_price_inr and supplier_id
create or replace view public_sarees as
  select id, sku, name, weave, region, occasion, price_inr, stock, status,
         description, care, main_photo, model_photo, model_pose_label, created_at
  from sarees
  where status <> 'Draft';

-- 5. Customers / Long-Standing Patrons (strictly private — owner only!)
create table if not exists customers (
  id text primary key,
  name text not null,
  phone text not null,
  email text,
  city_country text,
  customer_since int,
  credit_limit_inr integer not null default 50000,
  notes text,
  reminder_opt_in boolean not null default false,
  last_reminded_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Append-Only Customer Ledger (Khata) — NEVER update balances in place
create table if not exists ledger_entries (
  id text primary key,
  customer_id text not null references customers(id) on delete restrict,
  entry_date date not null default current_date,
  type text not null check (type in ('OPENING_BALANCE', 'BILL', 'PAYMENT', 'RETURN_CREDIT', 'ADJUSTMENT')),
  direction text not null check (direction in ('DEBIT', 'CREDIT')),
  amount_inr integer not null check (amount_inr > 0),
  ref_id text,
  mode text,
  due_date date,
  memo text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Derived balance view (single source of truth for Pending Due)
create or replace view customer_balances as
  select
    c.id as customer_id,
    c.name,
    c.phone,
    coalesce(sum(case when l.direction = 'DEBIT' then l.amount_inr else 0 end), 0) as total_billed_inr,
    coalesce(sum(case when l.direction = 'CREDIT' then l.amount_inr else 0 end), 0) as total_paid_inr,
    greatest(0,
      coalesce(sum(case when l.direction = 'DEBIT' then l.amount_inr else 0 end), 0) -
      coalesce(sum(case when l.direction = 'CREDIT' then l.amount_inr else 0 end), 0)
    ) as pending_due_inr
  from customers c
  left join ledger_entries l on l.customer_id = c.id
  group by c.id, c.name, c.phone;

-- 7. Orders & Order Items
create table if not exists orders (
  id text primary key,
  bill_no text unique not null,
  customer_id text not null references customers(id),
  channel text not null check (channel in ('ONLINE', 'OFFLINE_WALKIN', 'WHATSAPP')),
  status text not null check (status in ('NEW', 'PENDING_VERIFY', 'CONFIRMED', 'FINISHING', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  delivery_method text not null,
  delivery_fee_inr integer not null default 0,
  addons jsonb not null default '[]'::jsonb,
  addons_fee_inr integer not null default 0,
  discount_inr integer not null default 0,
  gst_amount_inr integer not null default 0,
  subtotal_inr integer not null,
  total_inr integer not null,
  paid_inr integer not null default 0,
  payment_mode text,
  due_date date,
  tracking_code text,
  ut_ref text,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id bigserial primary key,
  order_id text not null references orders(id) on delete cascade,
  saree_id text references sarees(id),
  sku text,
  name text not null,
  weave text,
  qty integer not null check (qty > 0),
  rate_inr integer not null
);

-- 8. Payments & Verification Audit Log
create table if not exists payments (
  id text primary key,
  order_id text references orders(id),
  customer_id text not null references customers(id),
  amount_inr integer not null check (amount_inr > 0),
  mode text not null,
  ut_ref text,
  gateway_payment_id text,
  proof_url text,
  status text not null check (status in ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED')),
  memo text,
  created_at timestamptz not null default now()
);

-- 9. Custom Sourcing Requirements
create table if not exists requirements (
  id text primary key,
  customer_id text references customers(id),
  name text not null,
  phone text not null,
  occasion text,
  weave_pref text,
  color_pref text,
  budget_max_inr integer default 0,
  event_date date,
  city_country text,
  status text not null default 'NEW' check (status in ('NEW', 'MATCHING', 'SHARED', 'QUOTED', 'CONVERTED', 'CLOSED')),
  notes text,
  created_at timestamptz not null default now()
);

-- 10. Stock Logs & Alerts
create table if not exists stock_logs (
  id text primary key,
  saree_id text references sarees(id),
  sku text,
  delta integer not null,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists alerts (
  id text primary key,
  kind text not null,
  title text not null,
  body text,
  tab text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ==========================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ==========================================================================
alter table business_settings enable row level security;
alter table staff_roles enable row level security;
alter table suppliers enable row level security;
alter table sarees enable row level security;
alter table customers enable row level security;
alter table ledger_entries enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table requirements enable row level security;
alter table stock_logs enable row level security;
alter table alerts enable row level security;

create policy "owner_manage_settings" on business_settings for all using (is_owner()) with check (is_owner());
create policy "owner_manage_staff" on staff_roles for all using (is_owner()) with check (is_owner());
create policy "admin_manage_suppliers" on suppliers for all using (is_admin()) with check (is_admin());
create policy "admin_manage_sarees" on sarees for all using (is_admin()) with check (is_admin());
create policy "owner_manage_customers" on customers for all using (is_owner()) with check (is_owner());
create policy "owner_manage_ledger" on ledger_entries for all using (is_owner()) with check (is_owner());
create policy "owner_manage_orders" on orders for all using (is_owner()) with check (is_owner());
create policy "owner_manage_order_items" on order_items for all using (is_owner()) with check (is_owner());
create policy "owner_manage_payments" on payments for all using (is_owner()) with check (is_owner());
create policy "admin_manage_requirements" on requirements for all using (is_admin()) with check (is_admin());
create policy "admin_manage_stock_logs" on stock_logs for all using (is_admin()) with check (is_admin());
create policy "admin_manage_alerts" on alerts for all using (is_admin()) with check (is_admin());

-- Public storefront submissions go strictly through validated serverless endpoints
-- (/api/create-order, /api/submit-requirement, /api/track-order) using service_role
-- on the server so clients never write directly to orders/customers/ledger_entries.
