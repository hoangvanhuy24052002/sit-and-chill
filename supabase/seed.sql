-- =====================================================================
-- SIT&Chill seed data (local development / demo).
-- Prices are placeholders in CAD cents. Photos are illustrated placeholders
-- served by the web app from /menu/*.svg.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Store
-- ---------------------------------------------------------------------
insert into public.stores (id, slug, name, address_line1, city, province, postal_code, country,
                           phone, email, timezone, latitude, longitude, pickup_prefix)
values ('11111111-1111-4111-8111-111111111111', 'burnaby', 'SIT&Chill Burnaby',
        '0000 Placeholder Street', 'Burnaby', 'BC', 'V5H 0A0', 'CA',
        '(604) 555-0123', 'hello@sitchill.example', 'America/Vancouver',
        49.2276, -123.0076, 'A');

-- Open every day. Seeded generously so the demo works at most hours; edit in Staff → Settings.
insert into public.store_hours (store_id, weekday, opens, closes)
select '11111111-1111-4111-8111-111111111111', d, '07:00', '22:00'
from generate_series(0, 6) as d;

insert into public.settings (store_id, uber_eats_url, online_ordering_paused, pickup_lead_minutes, slot_interval_minutes)
values ('11111111-1111-4111-8111-111111111111', '', false, 10, 15);

-- ---------------------------------------------------------------------
-- Taxes (British Columbia)
--   GST 5% applies to everything we sell.
--   PST 7% applies only to PST-taxable items (e.g. sweetened carbonated soft drinks);
--   prepared food, coffee and tea are PST-exempt.
-- ---------------------------------------------------------------------
insert into public.tax_rates (code, name, rate_bps, active, sort_order) values
  ('GST', 'GST', 500, true, 1),
  ('PST', 'PST (BC)', 700, true, 2);

insert into public.tax_categories (code, name, description) values
  ('prepared_food_beverage', 'Prepared food & beverages', 'Coffee, tea, smoothies, juice and prepared food: GST only.'),
  ('pst_taxable', 'GST + PST', 'Sweetened carbonated beverages and other PST-taxable goods.'),
  ('zero_rated', 'Zero-rated', 'Basic groceries; no GST/PST.');

insert into public.tax_category_rates (category_code, rate_code) values
  ('prepared_food_beverage', 'GST'),
  ('pst_taxable', 'GST'),
  ('pst_taxable', 'PST');

-- ---------------------------------------------------------------------
-- Menu categories
-- ---------------------------------------------------------------------
insert into public.menu_categories (id, store_id, slug, name_en, name_fr, name_vi, sort_order) values
  ('22222222-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'coffee', 'Coffee', 'Café', 'Cà phê', 1),
  ('22222222-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'tea-and-more', 'Tea & more', 'Thé et plus', 'Trà & thức uống khác', 2),
  ('22222222-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'snacks', 'Snacks', 'Collations', 'Món ăn nhẹ', 3);

-- ---------------------------------------------------------------------
-- Menu items
-- ---------------------------------------------------------------------
insert into public.menu_items (store_id, category_id, slug, name_vi, name_en, name_fr,
  description_en, description_fr, description_vi, base_price_cents, image_url, tax_category_code, sort_order)
select '11111111-1111-4111-8111-111111111111', c.id, v.slug, v.name_vi, v.name_en, v.name_fr,
       v.d_en, v.d_fr, v.d_vi, v.price, v.img, v.tax, v.sort
from (values
  -- Coffee
  ('coffee', 'ca-phe-den-da', 'Cà Phê Đen Đá', 'Iced Black Coffee', 'Café noir glacé',
   'Strong Vietnamese robusta, slow-dripped through a phin over ice.',
   'Robusta vietnamien corsé, infusé lentement au phin, sur glace.',
   'Robusta đậm đà pha phin, rót trên đá.', 525, '/menu/phin-iced.svg', 'prepared_food_beverage', 1),
  ('coffee', 'ca-phe-sua-da', 'Cà Phê Sữa Đá', 'Iced Coffee with Condensed Milk', 'Café glacé au lait concentré',
   'The Saigon classic: phin coffee, sweet condensed milk, lots of ice.',
   'Le classique de Saigon : café au phin, lait concentré sucré, beaucoup de glace.',
   'Món kinh điển Sài Gòn: cà phê phin, sữa đặc, thật nhiều đá.', 575, '/menu/phin-iced.svg', 'prepared_food_beverage', 2),
  ('coffee', 'bac-xiu', 'Bạc Xỉu', 'White Coffee (more milk, less coffee)', 'Café blanc (plus de lait)',
   'Milky and mellow: a splash of phin coffee over condensed and fresh milk.',
   'Doux et lacté : un trait de café au phin sur lait concentré et lait frais.',
   'Nhiều sữa, ít cà phê, ngọt dịu.', 595, '/menu/phin-iced.svg', 'prepared_food_beverage', 3),
  ('coffee', 'ca-phe-trung', 'Cà Phê Trứng', 'Egg Coffee', 'Café aux œufs',
   'Hà Nội-style coffee topped with a silky whipped egg-yolk cream.',
   'Café à la façon de Hà Nội, coiffé d’une crème onctueuse aux jaunes d’œufs.',
   'Cà phê kiểu Hà Nội với lớp kem trứng béo mịn.', 725, '/menu/egg-coffee.svg', 'prepared_food_beverage', 4),
  ('coffee', 'ca-phe-muoi', 'Cà Phê Muối', 'Salted Cream Coffee', 'Café à la crème salée',
   'Huế’s favourite: phin coffee under a cap of lightly salted cream.',
   'Le favori de Huế : café au phin sous une crème légèrement salée.',
   'Đặc sản Huế: cà phê phin phủ lớp kem muối.', 675, '/menu/phin-iced.svg', 'prepared_food_beverage', 5),
  ('coffee', 'ca-phe-cot-dua', 'Cà Phê Cốt Dừa', 'Coconut Coffee', 'Café à la noix de coco',
   'Phin coffee blended with frozen coconut cream. Dessert in a cup.',
   'Café au phin mélangé à une crème de coco glacée. Un dessert dans un verre.',
   'Cà phê phin xay cùng cốt dừa đá.', 725, '/menu/coconut-coffee.svg', 'prepared_food_beverage', 6),
  ('coffee', 'ca-phe-phin-nong', 'Cà Phê Phin Nóng', 'Hot Phin Coffee', 'Café chaud au phin',
   'Brewed at your table-side pace, one slow drip at a time.',
   'Infusé goutte à goutte, à votre rythme.',
   'Phin nóng, nhỏ giọt từ từ.', 495, '/menu/phin-hot.svg', 'prepared_food_beverage', 7),
  -- Tea & more
  ('tea-and-more', 'tra-dao', 'Trà Đào', 'Peach Tea', 'Thé à la pêche',
   'Iced black tea with peach slices and lemongrass.',
   'Thé noir glacé, tranches de pêche et citronnelle.',
   'Trà đen, đào miếng và sả.', 595, '/menu/tea.svg', 'prepared_food_beverage', 1),
  ('tea-and-more', 'tra-tac', 'Trà Tắc', 'Kumquat Tea', 'Thé au kumquat',
   'Bright green tea shaken with fresh kumquat. The sidewalk thirst-quencher.',
   'Thé vert vif secoué avec du kumquat frais.',
   'Trà xanh lắc cùng tắc tươi, giải khát vỉa hè.', 495, '/menu/tea.svg', 'prepared_food_beverage', 2),
  ('tea-and-more', 'tra-sen', 'Trà Sen', 'Lotus Tea', 'Thé au lotus',
   'Delicate lotus-scented green tea, hot or iced.',
   'Thé vert délicatement parfumé au lotus, chaud ou glacé.',
   'Trà ướp sen thơm nhẹ, nóng hoặc đá.', 550, '/menu/tea.svg', 'prepared_food_beverage', 3),
  ('tea-and-more', 'matcha-latte', 'Matcha Latte', 'Matcha Latte', 'Latté matcha',
   'Stone-ground matcha whisked into your choice of milk.',
   'Matcha moulu à la pierre fouetté dans le lait de votre choix.',
   'Matcha xay đá hoà cùng sữa tuỳ chọn.', 625, '/menu/matcha.svg', 'prepared_food_beverage', 4),
  ('tea-and-more', 'sinh-to-bo', 'Sinh Tố Bơ', 'Avocado Smoothie', 'Smoothie à l’avocat',
   'Creamy avocado blended with condensed milk and ice.',
   'Avocat onctueux mélangé au lait concentré et à la glace.',
   'Bơ sánh mịn xay cùng sữa đặc và đá.', 725, '/menu/smoothie.svg', 'prepared_food_beverage', 5),
  ('tea-and-more', 'nuoc-mia', 'Nước Mía', 'Sugarcane Juice', 'Jus de canne à sucre',
   'Freshly pressed sugarcane with a squeeze of kumquat.',
   'Canne à sucre fraîchement pressée avec un filet de kumquat.',
   'Mía ép tươi, thêm chút tắc.', 550, '/menu/sugarcane.svg', 'prepared_food_beverage', 6),
  ('tea-and-more', 'soda-chanh', 'Soda Chanh', 'Lime Soda', 'Soda à la lime',
   'Sparkling soda with fresh lime and cane syrup. (Sweetened carbonated drink: GST + PST.)',
   'Soda pétillant, lime fraîche et sirop de canne. (Boisson gazeuse sucrée : TPS + TVP.)',
   'Soda chanh tươi và nước đường mía. (Nước ngọt có ga: GST + PST.)', 495, '/menu/soda.svg', 'pst_taxable', 7),
  -- Snacks
  ('snacks', 'banh-mi', 'Bánh Mì', 'Vietnamese Sandwich', 'Sandwich vietnamien',
   'Crackly baguette, pâté, pickled daikon & carrot, cilantro, chili.',
   'Baguette croustillante, pâté, daïkon et carotte marinés, coriandre, piment.',
   'Bánh mì giòn, pa-tê, đồ chua, ngò, ớt.', 950, '/menu/banh-mi.svg', 'prepared_food_beverage', 1),
  ('snacks', 'banh-bo', 'Bánh Bò', 'Honeycomb Rice Cake', 'Gâteau de riz alvéolé',
   'Chewy, airy pandan rice cake.',
   'Gâteau de riz moelleux et aérien au pandan.',
   'Bánh bò lá dứa dai, xốp.', 375, '/menu/cake.svg', 'prepared_food_beverage', 2),
  ('snacks', 'banh-da-lon', 'Bánh Da Lợn', 'Steamed Layer Cake', 'Gâteau à étages vapeur',
   'Layers of pandan and mung bean, steamed and sliced.',
   'Couches de pandan et de haricot mungo, cuites à la vapeur.',
   'Bánh da lợn lá dứa đậu xanh nhiều lớp.', 375, '/menu/cake.svg', 'prepared_food_beverage', 3)
) as v(cat, slug, name_vi, name_en, name_fr, d_en, d_fr, d_vi, price, img, tax, sort)
join public.menu_categories c on c.slug = v.cat;

-- ---------------------------------------------------------------------
-- Options helper (temporary, seed-only)
-- choices: jsonb array of [code, en, fr, vi, price_delta_cents, is_default]
-- ---------------------------------------------------------------------
create or replace function pg_temp.add_option(
  p_item_slugs text[], p_code text, p_en text, p_fr text, p_vi text,
  p_type public.selection_type, p_required boolean, p_max integer, p_sort integer, p_choices jsonb
) returns void language plpgsql as $$
declare
  v_item record;
  v_option_id uuid;
  v_choice jsonb;
  v_i integer;
begin
  for v_item in select id from public.menu_items where slug = any (p_item_slugs) loop
    insert into public.item_options (item_id, code, name_en, name_fr, name_vi, selection_type,
                                     is_required, min_select, max_select, sort_order)
    values (v_item.id, p_code, p_en, p_fr, p_vi, p_type, p_required,
            case when p_required then 1 else 0 end, p_max, p_sort)
    returning id into v_option_id;

    v_i := 0;
    for v_choice in select * from jsonb_array_elements(p_choices) loop
      v_i := v_i + 1;
      insert into public.option_choices (option_id, code, name_en, name_fr, name_vi,
                                         price_delta_cents, is_default, sort_order)
      values (v_option_id, v_choice ->> 0, v_choice ->> 1, v_choice ->> 2, v_choice ->> 3,
              (v_choice ->> 4)::integer, (v_choice ->> 5)::boolean, v_i);
    end loop;
  end loop;
end;
$$;

-- Size: every drink
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-sua-da','bac-xiu','ca-phe-trung','ca-phe-muoi','ca-phe-cot-dua',
        'ca-phe-phin-nong','tra-dao','tra-tac','tra-sen','matcha-latte','sinh-to-bo','nuoc-mia','soda-chanh'],
  'size', 'Size', 'Format', 'Cỡ ly', 'single', true, 1, 1,
  '[["regular","Regular (12 oz)","Régulier (12 oz)","Vừa (12 oz)",0,true],
    ["large","Large (16 oz)","Grand (16 oz)","Lớn (16 oz)",100,false]]');

-- Hot or iced (iced by default)
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-sua-da','bac-xiu','ca-phe-muoi','tra-dao','tra-tac','tra-sen','matcha-latte'],
  'temperature', 'Hot or iced', 'Chaud ou glacé', 'Nóng hay đá', 'single', true, 1, 2,
  '[["iced","Iced","Glacé","Đá",0,true],["hot","Hot","Chaud","Nóng",0,false]]');
-- Egg coffee is traditionally hot
select pg_temp.add_option(
  array['ca-phe-trung'],
  'temperature', 'Hot or iced', 'Chaud ou glacé', 'Nóng hay đá', 'single', true, 1, 2,
  '[["hot","Hot","Chaud","Nóng",0,true],["iced","Iced","Glacé","Đá",0,false]]');

-- Sweetness
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-sua-da','bac-xiu','ca-phe-trung','ca-phe-muoi','ca-phe-cot-dua',
        'ca-phe-phin-nong','tra-dao','tra-tac','tra-sen','matcha-latte','sinh-to-bo','soda-chanh'],
  'sweetness', 'Sweetness', 'Sucre', 'Độ ngọt', 'single', true, 1, 3,
  '[["0","0% (no sugar)","0 % (sans sucre)","0% (không đường)",0,false],
    ["25","25%","25 %","25%",0,false],
    ["50","50%","50 %","50%",0,false],
    ["75","75%","75 %","75%",0,false],
    ["100","100% (regular)","100 % (normal)","100% (bình thường)",0,true]]');

-- Milk: condensed by default for milk coffees
select pg_temp.add_option(
  array['ca-phe-sua-da','bac-xiu','ca-phe-muoi'],
  'milk', 'Milk', 'Lait', 'Sữa', 'single', true, 1, 4,
  '[["condensed","Condensed milk","Lait concentré","Sữa đặc",0,true],
    ["fresh","Fresh milk","Lait frais","Sữa tươi",0,false],
    ["oat","Oat milk","Lait d’avoine","Sữa yến mạch",75,false],
    ["coconut","Coconut milk","Lait de coco","Sữa dừa",75,false]]');
-- Black coffee: milk is optional
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-phin-nong'],
  'milk', 'Add milk', 'Ajouter du lait', 'Thêm sữa', 'single', false, 1, 4,
  '[["condensed","Condensed milk","Lait concentré","Sữa đặc",50,false],
    ["fresh","Fresh milk","Lait frais","Sữa tươi",50,false],
    ["oat","Oat milk","Lait d’avoine","Sữa yến mạch",75,false],
    ["coconut","Coconut milk","Lait de coco","Sữa dừa",75,false]]');
-- Matcha latte: fresh milk by default
select pg_temp.add_option(
  array['matcha-latte'],
  'milk', 'Milk', 'Lait', 'Sữa', 'single', true, 1, 4,
  '[["fresh","Fresh milk","Lait frais","Sữa tươi",0,true],
    ["condensed","Condensed milk","Lait concentré","Sữa đặc",0,false],
    ["oat","Oat milk","Lait d’avoine","Sữa yến mạch",75,false],
    ["coconut","Coconut milk","Lait de coco","Sữa dừa",75,false]]');

-- Extra shot: coffees
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-sua-da','bac-xiu','ca-phe-trung','ca-phe-muoi','ca-phe-cot-dua','ca-phe-phin-nong'],
  'extra_shot', 'Extra shot', 'Dose supplémentaire', 'Thêm cà phê', 'single', false, 1, 5,
  '[["extra_shot","Extra phin shot","Dose de phin en plus","Thêm một phin",125,false]]');

-- Toppings: up to 3
select pg_temp.add_option(
  array['ca-phe-den-da','ca-phe-sua-da','bac-xiu','ca-phe-cot-dua','tra-dao','tra-tac','tra-sen',
        'matcha-latte','sinh-to-bo'],
  'toppings', 'Toppings', 'Garnitures', 'Topping', 'multiple', false, 3, 6,
  '[["salted_cream","Salted cream","Crème salée","Kem muối",100,false],
    ["coconut_cream","Coconut cream","Crème de coco","Kem dừa",100,false],
    ["grass_jelly","Grass jelly","Gelée d’herbe","Sương sáo",75,false],
    ["tapioca_pearls","Tapioca pearls","Perles de tapioca","Trân châu",75,false],
    ["coconut_jelly","Coconut jelly","Gelée de coco","Thạch dừa",75,false]]');

-- Bánh mì filling
select pg_temp.add_option(
  array['banh-mi'],
  'filling', 'Filling', 'Garniture', 'Nhân', 'single', true, 1, 1,
  '[["pork","Grilled pork","Porc grillé","Thịt nướng",0,true],
    ["chicken","Lemongrass chicken","Poulet à la citronnelle","Gà sả",0,false],
    ["tofu","Crispy tofu (vegetarian)","Tofu croustillant (végé)","Đậu hũ chiên (chay)",-50,false]]');
select pg_temp.add_option(
  array['banh-mi'],
  'spice', 'Chili', 'Piment', 'Ớt', 'single', true, 1, 2,
  '[["mild","Mild","Doux","Ít cay",0,true],["spicy","Spicy","Épicé","Cay",0,false],
    ["none","No chili","Sans piment","Không ớt",0,false]]');

-- ---------------------------------------------------------------------
-- Demo accounts (local only!). Passwords are listed in the README.
-- ---------------------------------------------------------------------
create or replace function pg_temp.create_demo_user(p_id uuid, p_email text, p_password text, p_name text)
returns void language plpgsql as $$
begin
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
  ('aaaaaaaa-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'staff');
