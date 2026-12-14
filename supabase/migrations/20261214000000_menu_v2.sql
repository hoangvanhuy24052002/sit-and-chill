-- =====================================================================
-- Menu v2
--   * two-size pricing (price_regular_cents / price_large_cents)
--   * badges, allergens, caffeine level
--   * tax categories GST_ONLY / GST_PST
--   * option groups shared between items (option_groups, option_group_choices)
--     linked to items by menu_item_option_groups
-- Existing orders, users and settings are not touched. Order lines keep their
-- own snapshots (names, prices, tax category, selections), so history is safe.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tax categories: GST_ONLY (5% GST) and GST_PST (5% GST + 7% PST)
-- ---------------------------------------------------------------------
alter table public.tax_categories drop constraint if exists tax_categories_code_check;
alter table public.tax_categories add constraint tax_categories_code_check check (code ~ '^[A-Za-z_]+$');

insert into public.tax_categories (code, name, description) values
  ('GST_ONLY', 'GST only', 'Coffee, tea, smoothies, juice and prepared food: 5% GST.'),
  ('GST_PST', 'GST + PST', 'Sodas and other PST-taxable goods: 5% GST + 7% BC PST.')
on conflict (code) do nothing;

-- Rate links (only where the rates already exist; seed.sql adds them on a fresh install).
insert into public.tax_category_rates (category_code, rate_code)
select v.category_code, v.rate_code
from (values ('GST_ONLY', 'GST'), ('GST_PST', 'GST'), ('GST_PST', 'PST')) as v (category_code, rate_code)
where exists (select 1 from public.tax_rates r where r.code = v.rate_code)
on conflict do nothing;

update public.menu_items
   set tax_category_code = case
     when tax_category_code in (select category_code from public.tax_category_rates where rate_code = 'PST')
       then 'GST_PST'
     else 'GST_ONLY'
   end
 where tax_category_code not in ('GST_ONLY', 'GST_PST');

alter table public.menu_items alter column tax_category_code set default 'GST_ONLY';
alter table public.menu_items add constraint menu_items_tax_category_check
  check (tax_category_code in ('GST_ONLY', 'GST_PST'));

-- Old categories are no longer used by any item (order lines store the code as text).
delete from public.tax_categories where code not in ('GST_ONLY', 'GST_PST');

-- ---------------------------------------------------------------------
-- Menu items: two prices, badges, allergens, caffeine
-- ---------------------------------------------------------------------
alter table public.menu_items rename column base_price_cents to price_regular_cents;

alter table public.menu_items
  add column price_large_cents integer,
  add column badges text[] not null default '{}',
  add column allergens text[] not null default '{}',
  add column caffeine text not null default 'none';

alter table public.menu_items
  add constraint menu_items_price_large_check
    check (price_large_cents is null or (price_large_cents >= price_regular_cents and price_large_cents <= 10000)),
  add constraint menu_items_badges_check
    check (badges <@ array['best_seller', 'must_try', 'vegan']::text[]),
  add constraint menu_items_allergens_check
    check (allergens <@ array['dairy', 'egg', 'gluten', 'soy', 'nuts']::text[]),
  add constraint menu_items_caffeine_check
    check (caffeine in ('none', 'low', 'medium', 'high'));

comment on column public.menu_items.price_regular_cents is 'Regular (16oz) or single-size price, CAD cents.';
comment on column public.menu_items.price_large_cents is 'Large (22oz) price, CAD cents. NULL = single size.';

-- Keep the large price of existing items (it used to be a "size/large" option surcharge).
update public.menu_items mi
   set price_large_cents = mi.price_regular_cents + oc.price_delta_cents
  from public.item_options io
  join public.option_choices oc on oc.option_id = io.id and oc.code = 'large'
 where io.item_id = mi.id and io.code = 'size' and oc.price_delta_cents >= 0;

-- ---------------------------------------------------------------------
-- Shared option groups
-- ---------------------------------------------------------------------
create table public.option_groups (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  code text not null check (code ~ '^[a-z0-9]+([_-][a-z0-9]+)*$'),
  name_en text not null,
  name_fr text not null,
  name_vi text not null,
  selection_type public.selection_type not null default 'single',
  is_required boolean not null default false,
  min_select integer not null default 0 check (min_select >= 0),
  max_select integer not null default 1 check (max_select >= 1),
  sort_order integer not null default 0,
  unique (store_id, code),
  check (min_select <= max_select)
);

create table public.option_group_choices (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.option_groups (id) on delete cascade,
  code text not null,
  name_en text not null,
  name_fr text not null,
  name_vi text not null,
  price_delta_cents integer not null default 0 check (price_delta_cents between -1000 and 1000),
  is_default boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  unique (group_id, code),
  unique (group_id, id)
);

-- Which option groups apply to which item. default_choice_id overrides the
-- group's default for this item (e.g. Egg Coffee defaults to Hot).
create table public.menu_item_option_groups (
  item_id uuid not null references public.menu_items (id) on delete cascade,
  group_id uuid not null references public.option_groups (id) on delete cascade,
  default_choice_id uuid,
  sort_order integer not null default 0,
  primary key (item_id, group_id),
  foreign key (group_id, default_choice_id)
    references public.option_group_choices (group_id, id) on delete set null (default_choice_id)
);
create index menu_item_option_groups_group_idx on public.menu_item_option_groups (group_id);

-- Copy the old per-item options into shared groups, matched by code.
insert into public.option_groups (store_id, code, name_en, name_fr, name_vi, selection_type,
                                  is_required, min_select, max_select, sort_order)
select distinct on (mi.store_id, io.code)
       mi.store_id, io.code, io.name_en, io.name_fr, io.name_vi, io.selection_type,
       io.is_required, io.min_select, io.max_select, io.sort_order
  from public.item_options io
  join public.menu_items mi on mi.id = io.item_id
 where io.code <> 'size' and io.code ~ '^[a-z0-9]+([_-][a-z0-9]+)*$'
 order by mi.store_id, io.code, io.sort_order;

insert into public.option_group_choices (group_id, code, name_en, name_fr, name_vi,
                                         price_delta_cents, is_default, is_available, sort_order)
select distinct on (g.id, oc.code)
       g.id, oc.code, oc.name_en, oc.name_fr, oc.name_vi,
       oc.price_delta_cents, oc.is_default, oc.is_available, oc.sort_order
  from public.option_choices oc
  join public.item_options io on io.id = oc.option_id
  join public.menu_items mi on mi.id = io.item_id
  join public.option_groups g on g.store_id = mi.store_id and g.code = io.code
 order by g.id, oc.code, oc.sort_order;

insert into public.menu_item_option_groups (item_id, group_id, default_choice_id, sort_order)
select io.item_id, g.id,
       (select c.id
          from public.option_choices oc
          join public.option_group_choices c on c.group_id = g.id and c.code = oc.code
         where oc.option_id = io.id and oc.is_default
         order by oc.sort_order
         limit 1),
       io.sort_order
  from public.item_options io
  join public.menu_items mi on mi.id = io.item_id
  join public.option_groups g on g.store_id = mi.store_id and g.code = io.code;

-- Size: one shared group per store. Its prices come from each item's two prices.
insert into public.option_groups (store_id, code, name_en, name_fr, name_vi, selection_type,
                                  is_required, min_select, max_select, sort_order)
select s.id, 'size', 'Size', 'Format', 'Kích cỡ', 'single', true, 1, 1, 0
  from public.stores s
on conflict (store_id, code) do nothing;

insert into public.option_group_choices (group_id, code, name_en, name_fr, name_vi, price_delta_cents, is_default, sort_order)
select g.id, v.code, v.name_en, v.name_fr, v.name_vi, 0, v.is_default, v.sort_order
  from public.option_groups g
 cross join (values
   ('regular', 'Regular 16oz', 'Régulier 16 oz', 'Vừa 16oz', true, 1),
   ('large', 'Large 22oz', 'Grand 22 oz', 'Lớn 22oz', false, 2)
 ) as v (code, name_en, name_fr, name_vi, is_default, sort_order)
 where g.code = 'size'
on conflict (group_id, code) do nothing;

insert into public.menu_item_option_groups (item_id, group_id, sort_order)
select mi.id, g.id, 0
  from public.menu_items mi
  join public.option_groups g on g.store_id = mi.store_id and g.code = 'size'
 where mi.price_large_cents is not null
on conflict do nothing;

drop table public.option_choices;
drop table public.item_options;

-- ---------------------------------------------------------------------
-- Row-level security: menu data is public to read, staff manage it.
-- ---------------------------------------------------------------------
alter table public.option_groups enable row level security;
alter table public.option_group_choices enable row level security;
alter table public.menu_item_option_groups enable row level security;

create policy "option groups are public" on public.option_groups
  for select to anon, authenticated using (true);
create policy "staff manage option groups" on public.option_groups for all to authenticated
  using (public.is_staff(store_id)) with check (public.is_staff(store_id));

create policy "option group choices are public" on public.option_group_choices
  for select to anon, authenticated using (true);
create policy "staff manage option group choices" on public.option_group_choices for all to authenticated
  using (exists (select 1 from public.option_groups g where g.id = group_id and public.is_staff(g.store_id)))
  with check (exists (select 1 from public.option_groups g where g.id = group_id and public.is_staff(g.store_id)));

create policy "item option links are public" on public.menu_item_option_groups
  for select to anon, authenticated using (true);
create policy "staff manage item option links" on public.menu_item_option_groups for all to authenticated
  using (exists (select 1 from public.menu_items mi where mi.id = item_id and public.is_staff(mi.store_id)))
  with check (exists (select 1 from public.menu_items mi where mi.id = item_id and public.is_staff(mi.store_id)));
