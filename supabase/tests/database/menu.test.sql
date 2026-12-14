-- Menu v2: seeded menu, tax categories, option groups and constraints.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select is((select count(*)::int from public.menu_items where is_visible), 33, 'the seeded menu has 33 items');
select is((select count(distinct slug)::int from public.menu_items), (select count(*)::int from public.menu_items),
  'slugs are unique');

select is(
  (select array_agg(rate_code order by rate_code) from public.tax_category_rates where category_code = 'GST_ONLY'),
  array['GST'], 'GST_ONLY items pay GST only');
select is(
  (select array_agg(rate_code order by rate_code) from public.tax_category_rates where category_code = 'GST_PST'),
  array['GST', 'PST'], 'GST_PST items pay GST and PST');
select is((select tax_category_code from public.menu_items where slug = 'soda-chanh'), 'GST_PST', 'sodas are GST_PST');
select is((select tax_category_code from public.menu_items where slug = 'ca-phe-sua-da'), 'GST_ONLY', 'coffee is GST_ONLY');

select is((select max_select from public.option_groups where code = 'toppings'), 3, 'at most 3 toppings');
select is(
  (select count(*)::int from public.menu_item_option_groups l
     join public.option_groups g on g.id = l.group_id
     join public.menu_items mi on mi.id = l.item_id
    where g.code = 'size' and mi.price_large_cents is null),
  0, 'only two-price items offer a size');

select throws_ok(
  $$ update public.menu_items set badges = '{spicy}' where slug = 'tra-tac' $$,
  '23514', null, 'unknown badges are rejected');
select throws_ok(
  $$ update public.menu_items set price_large_cents = 100 where slug = 'tra-tac' $$,
  '23514', null, 'large cannot cost less than regular');
select throws_ok(
  $$ update public.menu_items set tax_category_code = 'pst_taxable' where slug = 'tra-tac' $$,
  '23514', null, 'tax category must be GST_ONLY or GST_PST');

set local role anon;
select ok((select count(*) from public.option_group_choices) > 0, 'guests can read option choices');
reset role;

select * from finish();
rollback;
