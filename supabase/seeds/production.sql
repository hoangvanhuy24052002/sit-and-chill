-- =====================================================================
-- Sit&Chill production data: store, hours, settings and taxes (no demo users).
-- Run once on a new hosted project, then run seeds/menu.sql.
-- Generated from the top of seed.sql; safe to run again.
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

