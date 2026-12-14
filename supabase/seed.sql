-- =====================================================================
-- Sit&Chill seed data (local development / demo).
-- Store, hours, settings, taxes and demo accounts. The menu is in seeds/menu.sql.
-- Every statement is safe to run again (nothing is duplicated or overwritten).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Store
-- ---------------------------------------------------------------------
insert into public.stores (id, slug, name, address_line1, city, province, postal_code, country,
                           phone, email, timezone, latitude, longitude, pickup_prefix)
values ('11111111-1111-4111-8111-111111111111', 'burnaby', 'Sit&Chill Burnaby',
        '0000 Placeholder Street', 'Burnaby', 'BC', 'V5H 0A0', 'CA',
        '(604) 555-0123', 'hello@sitchill.example', 'America/Vancouver',
        49.2276, -123.0076, 'A')
on conflict (id) do nothing;

-- Open every day. Seeded generously so the demo works at most hours; edit in Staff → Settings.
insert into public.store_hours (store_id, weekday, opens, closes)
select '11111111-1111-4111-8111-111111111111', d, '07:00', '22:00'
from generate_series(0, 6) as d
on conflict do nothing;

insert into public.settings (store_id, uber_eats_url, online_ordering_paused, pickup_lead_minutes, slot_interval_minutes)
values ('11111111-1111-4111-8111-111111111111', '', false, 10, 15)
on conflict (store_id) do nothing;

-- ---------------------------------------------------------------------
-- Taxes (British Columbia)
--   GST 5% applies to everything we sell.
--   PST 7% applies only to GST_PST items (sodas); coffee, tea, smoothies,
--   juice and prepared food are GST_ONLY.
-- ---------------------------------------------------------------------
insert into public.tax_rates (code, name, rate_bps, active, sort_order) values
  ('GST', 'GST', 500, true, 1),
  ('PST', 'PST (BC)', 700, true, 2)
on conflict (code) do nothing;

insert into public.tax_categories (code, name, description) values
  ('GST_ONLY', 'GST only', 'Coffee, tea, smoothies, juice and prepared food: 5% GST.'),
  ('GST_PST', 'GST + PST', 'Sodas and other PST-taxable goods: 5% GST + 7% BC PST.')
on conflict (code) do nothing;

insert into public.tax_category_rates (category_code, rate_code) values
  ('GST_ONLY', 'GST'),
  ('GST_PST', 'GST'),
  ('GST_PST', 'PST')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Demo accounts (local only!). Passwords are listed in the README.
-- ---------------------------------------------------------------------
create or replace function pg_temp.create_demo_user(p_id uuid, p_email text, p_password text, p_name text)
returns void language plpgsql as $$
begin
  if exists (select 1 from auth.users where id = p_id) then
    return;
  end if;
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change, phone_change_token, reauthentication_token
  ) values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', p_name, 'locale', 'en'),
    now(), now(), '', '', '', '', '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider,
                               last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id, p_id::text,
          jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
          'email', now(), now(), now());
end;
$$;

select pg_temp.create_demo_user('aaaaaaaa-0000-4000-8000-000000000001', 'owner@sitchill.test', 'ChillOwner123!', 'Demo Owner');
select pg_temp.create_demo_user('aaaaaaaa-0000-4000-8000-000000000002', 'staff@sitchill.test', 'ChillStaff123!', 'Demo Staff');
select pg_temp.create_demo_user('aaaaaaaa-0000-4000-8000-000000000003', 'customer@sitchill.test', 'ChillCustomer123!', 'Demo Customer');

insert into public.staff_roles (user_id, store_id, role) values
  ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'owner'),
  ('aaaaaaaa-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'staff')
on conflict do nothing;
