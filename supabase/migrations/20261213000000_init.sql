-- =====================================================================
-- SIT&Chill — initial schema
-- Money is stored as integer cents (CAD). Times are timestamptz; the store's
-- business day is computed in its time zone (America/Vancouver).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------
create type public.order_status as enum (
  'pending_payment', 'received', 'preparing', 'ready', 'picked_up', 'cancelled'
);
create type public.staff_role as enum ('owner', 'staff');
create type public.pickup_type as enum ('asap', 'scheduled');
create type public.selection_type as enum ('single', 'multiple');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Store, hours, settings
-- ---------------------------------------------------------------------
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  address_line1 text not null default '',
  city text not null default 'Burnaby',
  province text not null default 'BC',
  postal_code text not null default '',
  country text not null default 'CA',
  phone text not null default '',
  email text not null default '',
  timezone text not null default 'America/Vancouver',
  latitude double precision,
  longitude double precision,
  pickup_prefix char(1) not null default 'A' check (pickup_prefix ~ '^[A-Z]$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger stores_updated_at before update on public.stores
  for each row execute function public.set_updated_at();

-- One row per open weekday (0 = Sunday). A missing weekday means closed.
create table public.store_hours (
  store_id uuid not null references public.stores (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  opens time not null,
  closes time not null,
  primary key (store_id, weekday),
  check (opens < closes)
);

create table public.settings (
  store_id uuid primary key references public.stores (id) on delete cascade,
  -- Empty string = "Coming soon" button. Only https URLs are accepted.
  uber_eats_url text not null default ''
    check (uber_eats_url = '' or uber_eats_url ~ '^https://[^\s]+\.[^\s]+$'),
  online_ordering_paused boolean not null default false,
  pause_message text not null default '' check (char_length(pause_message) <= 200),
  pickup_lead_minutes integer not null default 10 check (pickup_lead_minutes between 0 and 120),
  slot_interval_minutes integer not null default 15
    check (slot_interval_minutes in (5, 10, 15, 20, 30)),
  updated_at timestamptz not null default now()
);
create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Staff roles & profiles
-- ---------------------------------------------------------------------
create table public.staff_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  role public.staff_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, store_id)
);
create index staff_roles_store_idx on public.staff_roles (store_id);

-- Minimal data (PIPEDA / BC PIPA): name, phone, language, marketing consent.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  phone text check (char_length(phone) <= 30),
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'fr', 'vi')),
  -- CASL: record express consent and when it was given.
  marketing_opt_in boolean not null default false,
  marketing_opt_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role helpers (security definer so they can read staff_roles under RLS).
create or replace function public.has_store_role(
  p_store_id uuid,
  p_roles public.staff_role[] default array['owner', 'staff']::public.staff_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_roles sr
    where sr.user_id = (select auth.uid())
      and sr.store_id = p_store_id
      and sr.role = any (p_roles)
  );
$$;

create or replace function public.is_staff(p_store_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select public.has_store_role(p_store_id); $$;

create or replace function public.is_owner(p_store_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select public.has_store_role(p_store_id, array['owner']::public.staff_role[]); $$;

create or replace function public.is_any_staff()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff_roles where user_id = (select auth.uid())); $$;

-- Create a profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
  v_opt_in boolean := coalesce((new.raw_user_meta_data ->> 'marketing_opt_in') = 'true', false);
begin
  insert into public.profiles (id, full_name, preferred_locale, marketing_opt_in, marketing_opt_in_at)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
    case when v_locale in ('en', 'fr', 'vi') then v_locale else 'en' end,
    v_opt_in,
    case when v_opt_in then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Taxes (editable by the owner; never hardcoded in the app)
-- ---------------------------------------------------------------------
create table public.tax_rates (
  code text primary key check (code ~ '^[A-Z]{2,10}$'),
  name text not null,
  rate_bps integer not null check (rate_bps between 0 and 2500), -- 500 = 5.00%
  active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create trigger tax_rates_updated_at before update on public.tax_rates
  for each row execute function public.set_updated_at();

create table public.tax_categories (
  code text primary key check (code ~ '^[a-z_]+$'),
  name text not null,
  description text not null default ''
);

create table public.tax_category_rates (
  category_code text not null references public.tax_categories (code) on delete cascade,
  rate_code text not null references public.tax_rates (code) on delete cascade,
  primary key (category_code, rate_code)
);
create index tax_category_rates_rate_idx on public.tax_category_rates (rate_code);

-- ---------------------------------------------------------------------
-- Menu
-- ---------------------------------------------------------------------
create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  slug text not null,
  name_en text not null,
  name_fr text not null,
  name_vi text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  unique (store_id, slug)
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  category_id uuid not null references public.menu_categories (id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_vi text not null,
  name_en text not null,
  name_fr text not null,
  description_en text not null default '',
  description_fr text not null default '',
  description_vi text not null default '',
  base_price_cents integer not null check (base_price_cents between 0 and 10000),
  image_url text,
  tax_category_code text not null references public.tax_categories (code),
  is_visible boolean not null default true,
  is_sold_out boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, slug)
);
create index menu_items_category_idx on public.menu_items (category_id);
create index menu_items_tax_category_idx on public.menu_items (tax_category_code);
create trigger menu_items_updated_at before update on public.menu_items
  for each row execute function public.set_updated_at();

create table public.item_options (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.menu_items (id) on delete cascade,
  code text not null,
  name_en text not null,
  name_fr text not null,
  name_vi text not null,
  selection_type public.selection_type not null default 'single',
  is_required boolean not null default false,
  min_select integer not null default 0 check (min_select >= 0),
  max_select integer not null default 1 check (max_select >= 1),
  sort_order integer not null default 0,
  unique (item_id, code),
  check (min_select <= max_select)
);

create table public.option_choices (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.item_options (id) on delete cascade,
  code text not null,
  name_en text not null,
  name_fr text not null,
  name_vi text not null,
  price_delta_cents integer not null default 0 check (price_delta_cents between -1000 and 1000),
  is_default boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  unique (option_id, code)
);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id),
  -- Unguessable token: lets guests view their order and subscribe to its status.
  public_token uuid not null unique default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  status public.order_status not null default 'pending_payment',
  pickup_number text check (pickup_number ~ '^[A-Z]-\d{3}$'),
  business_date date,
  pickup_type public.pickup_type not null,
  pickup_at timestamptz,
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  customer_email text not null check (char_length(customer_email) <= 254),
  customer_phone text check (char_length(customer_phone) <= 30),
  locale text not null default 'en' check (locale in ('en', 'fr', 'vi')),
  marketing_opt_in boolean not null default false,
  notes text check (char_length(notes) <= 280),
  currency char(3) not null default 'CAD' check (currency = 'CAD'),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  gst_cents integer not null default 0 check (gst_cents >= 0),
  pst_cents integer not null default 0 check (pst_cents >= 0),
  tax_cents integer not null check (tax_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  gst_rate_bps integer not null default 0,
  pst_rate_bps integer not null default 0,
  -- Full snapshot of the tax lines used (code, name, rateBps, taxableCents, amountCents).
  tax_breakdown jsonb not null default '[]'::jsonb,
  stripe_payment_intent_id text unique,
  payment_mode text not null default 'stripe' check (payment_mode in ('stripe', 'mock')),
  receipt_sent_at timestamptz,
  paid_at timestamptz,
  ready_at timestamptz,
  picked_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_cents = subtotal_cents + tax_cents),
  check (status = 'pending_payment' or status = 'cancelled' or pickup_number is not null)
);
-- Belt and braces: two orders can never share a pickup number on the same day.
create unique index orders_pickup_number_unique
  on public.orders (store_id, business_date, pickup_number)
  where pickup_number is not null;
create index orders_board_idx on public.orders (store_id, status, created_at);
create index orders_user_idx on public.orders (user_id, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid references public.menu_items (id) on delete set null,
  -- Snapshots so receipts never change when the menu does.
  name_vi text not null,
  name_en text not null,
  name_fr text not null,
  quantity integer not null check (quantity between 1 and 20),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  line_total_cents integer not null check (line_total_cents >= 0),
  tax_category_code text not null,
  selections jsonb not null default '[]'::jsonb,
  note text check (char_length(note) <= 140),
  check (line_total_cents = unit_price_cents * quantity)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_menu_item_idx on public.order_items (menu_item_id);

create table public.order_status_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index order_status_events_order_idx on public.order_status_events (order_id, created_at);

-- Per-store, per-business-day counter used to hand out pickup numbers.
create table public.pickup_counters (
  store_id uuid not null references public.stores (id) on delete cascade,
  business_date date not null,
  last_sequence integer not null check (last_sequence >= 1),
  primary key (store_id, business_date)
);

-- Stripe webhook events already processed (idempotency + audit).
create table public.stripe_events (
  id text primary key,
  type text not null,
  payment_intent_id text,
  processed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Order functions
-- ---------------------------------------------------------------------

/*
 * Atomically allocates the next pickup number for a store and business day.
 * INSERT … ON CONFLICT DO UPDATE takes a row lock, so concurrent callers are
 * serialised and always receive distinct sequence numbers.
 *   1..999 → A-001..A-999, 1000.. → B-001.. (mirrors packages/core/src/pickup.ts)
 */
create or replace function public.next_pickup_number(p_store_id uuid, p_business_date date)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prefix text;
  v_seq integer;
begin
  select s.pickup_prefix into v_prefix from public.stores s where s.id = p_store_id;
  if v_prefix is null then
    raise exception 'unknown store %', p_store_id using errcode = 'P0002';
  end if;

  insert into public.pickup_counters as pc (store_id, business_date, last_sequence)
  values (p_store_id, p_business_date, 1)
  on conflict (store_id, business_date)
    do update set last_sequence = pc.last_sequence + 1
  returning pc.last_sequence into v_seq;

  return chr(((ascii(upper(v_prefix)) - 65 + (v_seq - 1) / 999) % 26) + 65)
    || '-' || lpad((((v_seq - 1) % 999) + 1)::text, 3, '0');
end;
$$;

/*
 * Creates an order in `pending_payment` with its items, atomically.
 * Called by the server only, with totals it computed itself.
 */
create or replace function public.create_pending_order(p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.orders (
    store_id, user_id, customer_name, customer_email, customer_phone, locale,
    marketing_opt_in, notes, pickup_type, pickup_at, subtotal_cents, gst_cents, pst_cents,
    tax_cents, total_cents, gst_rate_bps, pst_rate_bps, tax_breakdown, payment_mode
  ) values (
    (p_order ->> 'store_id')::uuid,
    nullif(p_order ->> 'user_id', '')::uuid,
    p_order ->> 'customer_name',
    lower(p_order ->> 'customer_email'),
    nullif(p_order ->> 'customer_phone', ''),
    p_order ->> 'locale',
    coalesce((p_order ->> 'marketing_opt_in')::boolean, false),
    nullif(p_order ->> 'notes', ''),
    (p_order ->> 'pickup_type')::public.pickup_type,
    (p_order ->> 'pickup_at')::timestamptz,
    (p_order ->> 'subtotal_cents')::integer,
    (p_order ->> 'gst_cents')::integer,
    (p_order ->> 'pst_cents')::integer,
    (p_order ->> 'tax_cents')::integer,
    (p_order ->> 'total_cents')::integer,
    (p_order ->> 'gst_rate_bps')::integer,
    (p_order ->> 'pst_rate_bps')::integer,
    coalesce(p_order -> 'tax_breakdown', '[]'::jsonb),
    coalesce(p_order ->> 'payment_mode', 'stripe')
  )
  returning id into v_id;

  insert into public.order_items (
    order_id, menu_item_id, name_vi, name_en, name_fr, quantity, unit_price_cents,
    line_total_cents, tax_category_code, selections, note
  )
  select
    v_id,
    (i ->> 'menu_item_id')::uuid,
    i ->> 'name_vi',
    i ->> 'name_en',
    i ->> 'name_fr',
    (i ->> 'quantity')::integer,
    (i ->> 'unit_price_cents')::integer,
    (i ->> 'line_total_cents')::integer,
    i ->> 'tax_category_code',
    coalesce(i -> 'selections', '[]'::jsonb),
    nullif(i ->> 'note', '')
  from jsonb_array_elements(p_items) as i;

  insert into public.order_status_events (order_id, from_status, to_status)
  values (v_id, null, 'pending_payment');

  return v_id;
end;
$$;

/*
 * Marks an order as paid and assigns its pickup number. Idempotent: calling it
 * again for an already-paid order changes nothing and returns newly_paid = false,
 * so Stripe webhook retries can never create duplicate orders or numbers.
 */
create or replace function public.mark_order_paid(
  p_order_id uuid,
  p_payment_intent_id text,
  p_amount_cents integer
)
returns table (order_id uuid, pickup_number text, newly_paid boolean)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_order public.orders%rowtype;
  v_tz text;
  v_date date;
  v_number text;
begin
  select * into v_order from public.orders o where o.id = p_order_id for update;
  if not found then
    raise exception 'order % not found', p_order_id using errcode = 'P0002';
  end if;

  if v_order.status <> 'pending_payment' then
    return query select v_order.id, v_order.pickup_number, false;
    return;
  end if;

  if v_order.total_cents <> p_amount_cents then
    raise exception 'amount mismatch for order %: expected %, got %',
      p_order_id, v_order.total_cents, p_amount_cents using errcode = '22000';
  end if;

  if v_order.stripe_payment_intent_id is not null
     and v_order.stripe_payment_intent_id <> p_payment_intent_id then
    raise exception 'payment intent mismatch for order %', p_order_id using errcode = '22000';
  end if;

  select s.timezone into v_tz from public.stores s where s.id = v_order.store_id;
  v_date := (now() at time zone v_tz)::date;
  v_number := public.next_pickup_number(v_order.store_id, v_date);

  update public.orders o
     set status = 'received',
         paid_at = now(),
         pickup_number = v_number,
         business_date = v_date,
         stripe_payment_intent_id = p_payment_intent_id
   where o.id = p_order_id;

  return query select p_order_id, v_number, true;
end;
$$;

/*
 * Staff status changes. Runs as definer but checks the caller's role itself,
 * so it can be called with the staff member's own JWT (changed_by = auth.uid()).
 */
create or replace function public.set_order_status(p_order_id uuid, p_status public.order_status)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'order not found' using errcode = 'P0002';
  end if;
  if not public.is_staff(v_order.store_id) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_status = 'pending_payment' or v_order.status = 'pending_payment' then
    raise exception 'unpaid orders cannot be changed by staff' using errcode = '22023';
  end if;

  update public.orders set status = p_status where id = p_order_id
  returning * into v_order;
  return v_order;
end;
$$;

-- Validates every status transition, whoever makes it (mirrors core/src/status.ts).
create or replace function public.orders_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    if not (
         (old.status = 'pending_payment' and new.status in ('received', 'cancelled'))
      or (old.status = 'received' and new.status in ('preparing', 'cancelled'))
      or (old.status = 'preparing' and new.status in ('ready', 'received', 'cancelled'))
      or (old.status = 'ready' and new.status in ('picked_up', 'preparing'))
    ) then
      raise exception 'invalid order status transition: % -> %', old.status, new.status
        using errcode = '22023';
    end if;
    if new.status = 'ready' then new.ready_at := now(); end if;
    if new.status = 'picked_up' then new.picked_up_at := now(); end if;
  end if;
  return new;
end;
$$;
create trigger orders_before_update before update on public.orders
  for each row execute function public.orders_before_update();

-- Audit trail + live broadcast to the customer's confirmation screen.
create or replace function public.orders_after_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.order_status_events (order_id, from_status, to_status, changed_by)
  values (new.id, old.status, new.status, (select auth.uid()));

  -- Public broadcast on an unguessable topic; works for guests without an account.
  begin
    perform realtime.send(
      jsonb_build_object(
        'id', new.id,
        'status', new.status,
        'pickup_number', new.pickup_number,
        'updated_at', new.updated_at
      ),
      'status',
      'order:' || new.public_token::text,
      false
    );
  exception when others then
    raise warning 'realtime broadcast failed: %', sqlerrm;
  end;
  return null;
end;
$$;
create trigger orders_after_status_change after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function public.orders_after_status_change();

-- Only the server (service_role) may create or pay orders.
revoke execute on function public.create_pending_order(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.mark_order_paid(uuid, text, integer) from public, anon, authenticated;
revoke execute on function public.next_pickup_number(uuid, date) from public, anon, authenticated;
grant execute on function public.create_pending_order(jsonb, jsonb) to service_role;
grant execute on function public.mark_order_paid(uuid, text, integer) to service_role;
grant execute on function public.next_pickup_number(uuid, date) to service_role;
revoke execute on function public.set_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated, service_role;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.stores enable row level security;
alter table public.store_hours enable row level security;
alter table public.settings enable row level security;
alter table public.staff_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.tax_rates enable row level security;
alter table public.tax_categories enable row level security;
alter table public.tax_category_rates enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.item_options enable row level security;
alter table public.option_choices enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_events enable row level security;
alter table public.pickup_counters enable row level security; -- no policies: server only
alter table public.stripe_events enable row level security;   -- no policies: server only

-- Public, read-only reference data
create policy "stores are public" on public.stores for select to anon, authenticated using (true);
create policy "owner updates store" on public.stores for update to authenticated
  using (public.is_owner(id)) with check (public.is_owner(id));

create policy "hours are public" on public.store_hours for select to anon, authenticated using (true);
create policy "owner manages hours" on public.store_hours for all to authenticated
  using (public.is_owner(store_id)) with check (public.is_owner(store_id));

create policy "settings are public" on public.settings for select to anon, authenticated using (true);
create policy "owner updates settings" on public.settings for update to authenticated
  using (public.is_owner(store_id)) with check (public.is_owner(store_id));

create policy "tax rates are public" on public.tax_rates for select to anon, authenticated using (true);
create policy "owner manages tax rates" on public.tax_rates for update to authenticated
  using (exists (select 1 from public.staff_roles where user_id = (select auth.uid()) and role = 'owner'))
  with check (exists (select 1 from public.staff_roles where user_id = (select auth.uid()) and role = 'owner'));
create policy "tax categories are public" on public.tax_categories for select to anon, authenticated using (true);
create policy "tax category rates are public" on public.tax_category_rates for select to anon, authenticated using (true);

-- Menu: customers see visible items; staff see and manage everything.
create policy "visible categories are public" on public.menu_categories for select to anon, authenticated
  using (is_visible or public.is_staff(store_id));
create policy "staff manage categories" on public.menu_categories for all to authenticated
  using (public.is_staff(store_id)) with check (public.is_staff(store_id));

create policy "visible items are public" on public.menu_items for select to anon, authenticated
  using (is_visible or public.is_staff(store_id));
create policy "staff manage items" on public.menu_items for all to authenticated
  using (public.is_staff(store_id)) with check (public.is_staff(store_id));

create policy "options are public" on public.item_options for select to anon, authenticated using (true);
create policy "staff manage options" on public.item_options for all to authenticated
  using (exists (select 1 from public.menu_items mi where mi.id = item_id and public.is_staff(mi.store_id)))
  with check (exists (select 1 from public.menu_items mi where mi.id = item_id and public.is_staff(mi.store_id)));

create policy "choices are public" on public.option_choices for select to anon, authenticated using (true);
create policy "staff manage choices" on public.option_choices for all to authenticated
  using (exists (
    select 1 from public.item_options io join public.menu_items mi on mi.id = io.item_id
    where io.id = option_id and public.is_staff(mi.store_id)))
  with check (exists (
    select 1 from public.item_options io join public.menu_items mi on mi.id = io.item_id
    where io.id = option_id and public.is_staff(mi.store_id)));

-- Profiles & roles
create policy "read own profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "read own role or owner reads store roles" on public.staff_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.is_owner(store_id));

-- Orders: customers read their own; staff read their store's. Writes go through functions.
create policy "customers read own orders" on public.orders for select to authenticated
  using (user_id = (select auth.uid()));
create policy "staff read store orders" on public.orders for select to authenticated
  using (public.is_staff(store_id));

create policy "read items of visible orders" on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_id
      and (o.user_id = (select auth.uid()) or public.is_staff(o.store_id))));

create policy "read events of visible orders" on public.order_status_events for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_id
      and (o.user_id = (select auth.uid()) or public.is_staff(o.store_id))));

-- Defence in depth: customers can never write orders directly.
revoke insert, update, delete on public.orders, public.order_items, public.order_status_events,
  public.pickup_counters, public.stripe_events from anon, authenticated;

-- ---------------------------------------------------------------------
-- Realtime: staff board listens to order changes (RLS applies).
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.orders;
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- Storage: public bucket for menu photos; staff can upload.
-- ---------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('menu-images', 'menu-images', true, 5242880,
            array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
    on conflict (id) do nothing;

    execute $p$
      create policy "staff upload menu images" on storage.objects for insert to authenticated
        with check (bucket_id = 'menu-images' and public.is_any_staff())
    $p$;
    execute $p$
      create policy "staff update menu images" on storage.objects for update to authenticated
        using (bucket_id = 'menu-images' and public.is_any_staff())
    $p$;
    execute $p$
      create policy "staff delete menu images" on storage.objects for delete to authenticated
        using (bucket_id = 'menu-images' and public.is_any_staff())
    $p$;
  end if;
end;
$$;
