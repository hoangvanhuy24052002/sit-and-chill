-- Database guarantees for orders, pickup numbers and access control.
-- Run with: pnpm db:test   (supabase test db)
begin;
create extension if not exists pgtap with schema extensions;

select plan(14);

-- Pickup numbers ------------------------------------------------------------
select is(
  public.next_pickup_number('11111111-1111-4111-8111-111111111111', '2030-01-01'),
  'A-001', 'first number of the day is A-001');
select is(
  public.next_pickup_number('11111111-1111-4111-8111-111111111111', '2030-01-01'),
  'A-002', 'numbers increase within a day');
select is(
  public.next_pickup_number('11111111-1111-4111-8111-111111111111', '2030-01-02'),
  'A-001', 'numbers reset on a new business date');

update public.pickup_counters set last_sequence = 998
 where store_id = '11111111-1111-4111-8111-111111111111' and business_date = '2030-01-01';
select is(
  public.next_pickup_number('11111111-1111-4111-8111-111111111111', '2030-01-01'),
  'A-999', 'sequence 999 is A-999');
select is(
  public.next_pickup_number('11111111-1111-4111-8111-111111111111', '2030-01-01'),
  'B-001', 'after A-999 the letter rolls to B');

-- Orders and payment ----------------------------------------------------------
create temp table t_order as
select public.create_pending_order(
  jsonb_build_object(
    'store_id', '11111111-1111-4111-8111-111111111111',
    'customer_name', 'Test Guest', 'customer_email', 'Guest@Example.com', 'locale', 'en',
    'pickup_type', 'asap', 'subtotal_cents', 600, 'gst_cents', 30, 'pst_cents', 0,
    'tax_cents', 30, 'total_cents', 630, 'gst_rate_bps', 500, 'pst_rate_bps', 700,
    'payment_mode', 'mock'),
  '[]'::jsonb) as id;
grant select on t_order to authenticated, anon;

select is((select status::text from public.orders where id = (select id from t_order)),
  'pending_payment', 'new orders wait for payment');

select throws_ok(
  $$ select * from public.mark_order_paid((select id from t_order), 'pi_test', 999) $$,
  '22000', null, 'a wrong amount is rejected');

select is(
  (select newly_paid from public.mark_order_paid((select id from t_order), 'pi_test', 630)),
  true, 'first payment marks the order paid');
select is(
  (select newly_paid from public.mark_order_paid((select id from t_order), 'pi_test', 630)),
  false, 'a repeated webhook changes nothing');
select ok(
  (select pickup_number from public.orders where id = (select id from t_order)) ~ '^[A-Z]-\d{3}$',
  'paid order has a pickup number');

select throws_ok(
  $$ update public.orders set status = 'ready' where id = (select id from t_order) $$,
  '22023', null, 'status cannot skip from received to ready');

-- Access control --------------------------------------------------------------
set local role anon;
select is((select count(*) from public.orders)::int, 0, 'guests cannot list orders');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-4000-8000-000000000003","role":"authenticated"}';
select throws_ok(
  $$ select public.set_order_status((select id from t_order), 'preparing') $$,
  '42501', null, 'customers cannot change order status');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}';
select is(
  (select (public.set_order_status((select id from t_order), 'preparing')).status::text),
  'preparing', 'staff can move an order to preparing');
reset role;

select * from finish();
rollback;
