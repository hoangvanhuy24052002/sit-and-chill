-- =====================================================================
-- Sit&Chill menu (CAD, prices in cents).
-- Safe to run again: categories, option groups, choices and items are
-- upserted by slug/code, so nothing is ever duplicated.
--   pnpm db:seed:menu      (local database)
-- Re-running resets names, prices, badges and options to the values below.
-- Sold-out flags and uploaded photos (non-placeholder image URLs) are kept.
-- Items or categories that are no longer listed here are hidden, not deleted,
-- because past orders may reference them.
-- =====================================================================
begin;

-- ---------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------
create temp table seed_categories (slug text, name_en text, name_fr text, name_vi text, sort_order int);
insert into seed_categories values
  ('coffee',           'Vietnamese Coffee',     'Café vietnamien',   'Cà Phê',              1),
  ('tea',              'Tea',                   'Thés',              'Trà',                 2),
  ('smoothies-juices', 'Smoothies & Juices',    'Smoothies et jus',  'Sinh Tố & Nước',      3),
  ('soda',             'Soda',                  'Sodas',             'Soda',                4),
  ('snacks',           'Snacks & Desserts',     'Collations et desserts', 'Ăn Vặt',         5);

insert into public.menu_categories (store_id, slug, name_en, name_fr, name_vi, sort_order, is_visible)
select '11111111-1111-4111-8111-111111111111', slug, name_en, name_fr, name_vi, sort_order, true
  from seed_categories
on conflict (store_id, slug) do update
  set name_en = excluded.name_en, name_fr = excluded.name_fr, name_vi = excluded.name_vi,
      sort_order = excluded.sort_order, is_visible = true;

update public.menu_categories
   set is_visible = false
 where store_id = '11111111-1111-4111-8111-111111111111'
   and slug not in (select slug from seed_categories);

-- ---------------------------------------------------------------------
-- Option groups (shared by many items)
-- ---------------------------------------------------------------------
create temp table seed_groups (code text, name_en text, name_fr text, name_vi text,
                               selection_type public.selection_type, is_required boolean,
                               min_select int, max_select int, sort_order int);
insert into seed_groups values
  ('size',        'Size',            'Format',            'Kích cỡ',     'single',   true,  1, 1, 1),
  ('temperature', 'Hot or iced',     'Chaud ou glacé',    'Nóng hay đá', 'single',   true,  1, 1, 2),
  ('sweetness',   'Sweetness',       'Sucre',             'Độ ngọt',     'single',   true,  1, 1, 3),
  ('ice',         'Ice',             'Glace',             'Đá',          'single',   true,  1, 1, 4),
  ('milk',        'Milk',            'Lait',              'Sữa',         'single',   false, 0, 1, 5),
  ('extra_shot',  'Extra phin shot', 'Shot de phin',      'Thêm shot',   'multiple', false, 0, 1, 6),
  ('toppings',    'Toppings',        'Garnitures',        'Topping',     'multiple', false, 0, 3, 7);

insert into public.option_groups (store_id, code, name_en, name_fr, name_vi, selection_type,
                                  is_required, min_select, max_select, sort_order)
select '11111111-1111-4111-8111-111111111111', code, name_en, name_fr, name_vi, selection_type,
       is_required, min_select, max_select, sort_order
  from seed_groups
on conflict (store_id, code) do update
  set name_en = excluded.name_en, name_fr = excluded.name_fr, name_vi = excluded.name_vi,
      selection_type = excluded.selection_type, is_required = excluded.is_required,
      min_select = excluded.min_select, max_select = excluded.max_select, sort_order = excluded.sort_order;

-- [group, code, en, fr, vi, price delta (cents), default for the group, sort]
create temp table seed_choices (group_code text, code text, name_en text, name_fr text, name_vi text,
                                price_delta_cents int, is_default boolean, sort_order int);
insert into seed_choices values
  ('size', 'regular', 'Regular 16oz', 'Régulier 16 oz', 'Vừa 16oz', 0, true, 1),
  ('size', 'large',   'Large 22oz',   'Grand 22 oz',    'Lớn 22oz', 0, false, 2),
  ('temperature', 'iced', 'Iced', 'Glacé', 'Đá',   0, true, 1),
  ('temperature', 'hot',  'Hot',  'Chaud', 'Nóng', 0, false, 2),
  ('sweetness', '0',   '0%',   '0 %',   '0%',   0, false, 1),
  ('sweetness', '25',  '25%',  '25 %',  '25%',  0, false, 2),
  ('sweetness', '50',  '50%',  '50 %',  '50%',  0, false, 3),
  ('sweetness', '75',  '75%',  '75 %',  '75%',  0, false, 4),
  ('sweetness', '100', '100%', '100 %', '100%', 0, true, 5),
  ('ice', 'less',   'Less ice',   'Moins de glace', 'Ít đá',           0, false, 1),
  ('ice', 'normal', 'Normal ice', 'Glace normale',  'Đá bình thường',  0, true, 2),
  ('ice', 'extra',  'Extra ice',  'Plus de glace',  'Nhiều đá',        0, false, 3),
  ('milk', 'condensed', 'Condensed milk', 'Lait concentré sucré', 'Sữa đặc',         0, false, 1),
  ('milk', 'fresh',     'Fresh milk',     'Lait frais',           'Sữa tươi',        0, false, 2),
  ('milk', 'oat',       'Oat milk',       'Boisson d''avoine',     'Sữa yến mạch',   75, false, 3),
  ('milk', 'coconut',   'Coconut milk',   'Lait de coco',          'Nước cốt dừa',   75, false, 4),
  ('extra_shot', 'shot', 'Extra phin shot', 'Shot de phin supplémentaire', 'Thêm một shot phin', 125, false, 1),
  ('toppings', 'tapioca',       'Tapioca pearls',        'Perles de tapioca',       'Trân châu',  85, false, 1),
  ('toppings', 'grass_jelly',   'Grass jelly (Sương Sáo)', 'Gelée d''herbe (Sương Sáo)', 'Sương sáo', 85, false, 2),
  ('toppings', 'coconut_jelly', 'Coconut jelly',         'Gelée de coco',           'Thạch dừa',  85, false, 3),
  ('toppings', 'lychee_jelly',  'Lychee jelly',          'Gelée de litchi',         'Thạch vải',  85, false, 4),
  ('toppings', 'cream_foam',    'Salted cream foam',     'Mousse de crème salée',   'Kem muối',   85, false, 5),
  ('toppings', 'flan',          'Flan',                  'Flan',                    'Bánh flan',  85, false, 6);

insert into public.option_group_choices (group_id, code, name_en, name_fr, name_vi,
                                         price_delta_cents, is_default, sort_order)
select g.id, c.code, c.name_en, c.name_fr, c.name_vi, c.price_delta_cents, c.is_default, c.sort_order
  from seed_choices c
  join public.option_groups g
    on g.store_id = '11111111-1111-4111-8111-111111111111' and g.code = c.group_code
on conflict (group_id, code) do update
  set name_en = excluded.name_en, name_fr = excluded.name_fr, name_vi = excluded.name_vi,
      price_delta_cents = excluded.price_delta_cents, is_default = excluded.is_default,
      sort_order = excluded.sort_order;

-- ---------------------------------------------------------------------
-- Items
--   options: option group codes in display order; "group:choice" sets this
--   item's default choice (e.g. milk:condensed, temperature:hot).
--   size is listed only for items with a large price.
-- ---------------------------------------------------------------------
create temp table seed_items (
  category text, slug text, name_en text, name_fr text, name_vi text,
  description_en text, description_fr text, description_vi text,
  price_regular int, price_large int, badges text[], allergens text[], caffeine text,
  tax text, image text, options text[]
);

insert into seed_items values
-- Vietnamese Coffee / Cà Phê (GST only)
('coffee', 'ca-phe-den-da', 'Iced Black Phin Coffee', 'Café phin noir glacé', 'Cà Phê Đen Đá',
 'Bold Vietnamese robusta, slow-dripped through a phin over ice.',
 'Robusta vietnamien corsé, filtré lentement au phin, sur glace.',
 'Robusta đậm đà, nhỏ giọt chậm qua phin, uống với đá.',
 525, 625, '{}', '{}', 'high', 'GST_ONLY', '/menu/ca-phe-den-da.webp',
 array['size', 'sweetness', 'ice', 'extra_shot']),
('coffee', 'ca-phe-sua-da', 'Iced Coffee with Condensed Milk', 'Café glacé au lait concentré', 'Cà Phê Sữa Đá',
 'The Saigon classic: strong phin coffee and sweet condensed milk over ice.',
 'Le classique de Saïgon : café phin fort et lait concentré sucré, sur glace.',
 'Món kinh điển Sài Gòn: cà phê phin đậm với sữa đặc, uống với đá.',
 575, 675, '{best_seller}', '{dairy}', 'high', 'GST_ONLY', '/menu/ca-phe-sua-da.webp',
 array['size', 'sweetness', 'ice', 'milk:condensed', 'extra_shot']),
('coffee', 'bac-xiu', 'Milky White Coffee', 'Café blanc au lait', 'Bạc Xỉu',
 'More milk than coffee: creamy, gentle and sweet.',
 'Plus de lait que de café : doux, crémeux et sucré.',
 'Nhiều sữa hơn cà phê: béo, nhẹ và ngọt.',
 600, 700, '{best_seller}', '{dairy}', 'medium', 'GST_ONLY', '/menu/bac-xiu.webp',
 array['size', 'temperature:iced', 'sweetness', 'ice', 'milk:condensed', 'extra_shot']),
('coffee', 'ca-phe-muoi', 'Salted Cream Coffee', 'Café à la crème salée', 'Cà Phê Muối',
 'Phin coffee topped with a fluffy, lightly salted cream. Sweet-salty heaven.',
 'Café phin coiffé d''une crème légère et salée. Sucré-salé divin.',
 'Cà phê phin phủ lớp kem muối béo nhẹ. Mặn ngọt hài hòa.',
 650, 750, '{best_seller}', '{dairy}', 'high', 'GST_ONLY', '/menu/ca-phe-muoi.webp',
 array['size', 'temperature:iced', 'sweetness', 'ice', 'milk:condensed', 'extra_shot']),
('coffee', 'ca-phe-trung', 'Egg Coffee', 'Café aux œufs', 'Cà Phê Trứng',
 'Hanoi''s famous drink: coffee under a whipped, custardy egg cream.',
 'La célèbre boisson de Hanoï : café sous une crème aux œufs fouettée.',
 'Đặc sản Hà Nội: cà phê dưới lớp kem trứng đánh bông.',
 700, null, '{must_try}', '{egg,dairy}', 'medium', 'GST_ONLY', '/menu/ca-phe-trung.webp',
 array['temperature:hot', 'sweetness', 'extra_shot']),
('coffee', 'ca-phe-cot-dua', 'Coconut Coffee Slush', 'Café granité à la noix de coco', 'Cà Phê Cốt Dừa',
 'Frozen coconut cream blended smooth, with a shot of phin coffee.',
 'Crème de coco glacée et onctueuse, avec un shot de café phin.',
 'Cốt dừa xay đá mịn, thêm cà phê phin.',
 725, 825, '{must_try}', '{}', 'medium', 'GST_ONLY', '/menu/ca-phe-cot-dua.webp',
 array['size', 'sweetness', 'extra_shot']),
('coffee', 'ca-phe-sua-chua', 'Yogurt Coffee', 'Café au yogourt', 'Cà Phê Sữa Chua',
 'Tangy Vietnamese yogurt with a pour of phin coffee. Surprisingly good.',
 'Yogourt vietnamien acidulé et café phin. Étonnamment bon.',
 'Sữa chua chua nhẹ với cà phê phin. Ngon bất ngờ.',
 700, null, '{}', '{dairy}', 'medium', 'GST_ONLY', '/menu/ca-phe-sua-chua.webp',
 array['sweetness', 'ice', 'extra_shot']),
('coffee', 'ca-phe-phin-nong', 'Hot Phin Drip', 'Café phin chaud', 'Cà Phê Phin Nóng',
 'Brewed at your table-side phin, drop by drop. Add milk if you like.',
 'Infusé goutte à goutte dans un phin. Avec ou sans lait.',
 'Pha phin nóng từng giọt. Thêm sữa tùy thích.',
 500, null, '{}', '{}', 'high', 'GST_ONLY', '/menu/ca-phe-phin-nong.webp',
 array['sweetness', 'milk', 'extra_shot']),
('coffee', 'sitchill-cold-brew', 'Sit&Chill Cold Brew', 'Infusion à froid Sit&Chill', 'Cà Phê Ủ Lạnh Sit&Chill',
 'Vietnamese beans steeped cold for 18 hours. Smooth, bold, never bitter.',
 'Grains vietnamiens infusés à froid 18 heures. Doux, corsé, jamais amer.',
 'Hạt cà phê Việt ủ lạnh 18 tiếng. Êm, đậm, không đắng.',
 575, 675, '{}', '{}', 'high', 'GST_ONLY', '/menu/sitchill-cold-brew.webp',
 array['size', 'sweetness', 'ice', 'milk', 'extra_shot']),

-- Tea / Trà (GST only)
('tea', 'tra-dao-cam-sa', 'Peach, Orange & Lemongrass Tea', 'Thé pêche, orange et citronnelle', 'Trà Đào Cam Sả',
 'Peach slices, fresh orange and lemongrass over black tea.',
 'Tranches de pêche, orange fraîche et citronnelle sur thé noir.',
 'Đào miếng, cam tươi và sả trên nền trà đen.',
 625, 725, '{}', '{}', 'low', 'GST_ONLY', '/menu/tra-dao-cam-sa.webp',
 array['size', 'sweetness', 'ice', 'toppings']),
('tea', 'tra-tac', 'Kumquat Iced Tea', 'Thé glacé au kumquat', 'Trà Tắc',
 'Sidewalk favourite: green tea with squeezed kumquat. Zesty and cold.',
 'Le préféré des trottoirs : thé vert et kumquat pressé. Vif et glacé.',
 'Món vỉa hè: trà xanh vắt tắc, chua ngọt mát lạnh.',
 525, 625, '{}', '{}', 'low', 'GST_ONLY', '/menu/tra-tac.webp',
 array['size', 'sweetness', 'ice', 'toppings']),
('tea', 'tra-sen-vang', 'Golden Lotus Tea', 'Thé au lotus doré', 'Trà Sen Vàng',
 'Lotus-scented oolong with crunchy lotus seeds. Floral and calm.',
 'Oolong parfumé au lotus et graines de lotus croquantes. Floral et apaisant.',
 'Trà ô long hương sen với hạt sen giòn. Thơm dịu, thư thái.',
 650, 750, '{}', '{}', 'medium', 'GST_ONLY', '/menu/tra-sen-vang.webp',
 array['size', 'temperature:iced', 'sweetness', 'ice', 'toppings']),
('tea', 'tra-vai', 'Lychee Tea', 'Thé au litchi', 'Trà Vải',
 'Jasmine tea shaken with juicy lychees.',
 'Thé au jasmin secoué avec des litchis juteux.',
 'Trà lài lắc cùng vải thiều mọng nước.',
 600, 700, '{}', '{}', 'low', 'GST_ONLY', '/menu/tra-vai.webp',
 array['size', 'sweetness', 'ice', 'toppings']),
('tea', 'tra-sua-truyen-thong', 'Classic Milk Tea', 'Thé au lait classique', 'Trà Sữa Truyền Thống',
 'Strong black tea and creamy milk. Add pearls, obviously.',
 'Thé noir corsé et lait crémeux. Avec des perles, bien sûr.',
 'Trà đen đậm và sữa béo. Thêm trân châu là chuẩn.',
 575, 675, '{}', '{dairy}', 'low', 'GST_ONLY', '/menu/tra-sua-truyen-thong.webp',
 array['size', 'temperature:iced', 'sweetness', 'ice', 'milk:fresh', 'toppings']),
('tea', 'tra-sua-khoai-mon', 'Taro Milk Tea', 'Thé au lait au taro', 'Trà Sữa Khoai Môn',
 'Real taro, black tea and milk. Purple, nutty, cozy.',
 'Vrai taro, thé noir et lait. Violet, gourmand, réconfortant.',
 'Khoai môn thật, trà đen và sữa. Tím, bùi, dễ ghiền.',
 625, 725, '{}', '{dairy}', 'low', 'GST_ONLY', '/menu/tra-sua-khoai-mon.webp',
 array['size', 'sweetness', 'ice', 'milk:fresh', 'toppings']),
('tea', 'matcha-latte', 'Matcha Latte', 'Matcha latte', 'Matcha Latte',
 'Ceremonial-grade matcha whisked into milk.',
 'Matcha de qualité cérémoniale fouetté dans du lait.',
 'Matcha thượng hạng đánh cùng sữa.',
 625, 725, '{}', '{dairy}', 'medium', 'GST_ONLY', '/menu/matcha-latte.webp',
 array['size', 'temperature:iced', 'sweetness', 'ice', 'milk:fresh', 'toppings']),

-- Smoothies & Juices / Sinh Tố & Nước (GST only)
('smoothies-juices', 'sinh-to-bo', 'Avocado Smoothie', 'Smoothie à l''avocat', 'Sinh Tố Bơ',
 'Creamy avocado blended with condensed milk. A Vietnamese dessert in a cup.',
 'Avocat onctueux mixé au lait concentré. Un dessert vietnamien en verre.',
 'Bơ béo xay với sữa đặc. Món tráng miệng trong ly.',
 750, null, '{}', '{dairy}', 'none', 'GST_ONLY', '/menu/sinh-to-bo.webp',
 array['sweetness', 'toppings']),
('smoothies-juices', 'sinh-to-mang-cau', 'Soursop Smoothie', 'Smoothie au corossol', 'Sinh Tố Mãng Cầu',
 'Tangy-sweet soursop, blended smooth and frosty.',
 'Corossol acidulé et sucré, mixé bien froid.',
 'Mãng cầu chua ngọt, xay mịn mát lạnh.',
 750, null, '{}', '{dairy}', 'none', 'GST_ONLY', '/menu/sinh-to-mang-cau.webp',
 array['sweetness', 'toppings']),
('smoothies-juices', 'sinh-to-xoai', 'Mango Smoothie', 'Smoothie à la mangue', 'Sinh Tố Xoài',
 'Ripe mango, blended thick. Sunshine in a cup.',
 'Mangue bien mûre, mixée épaisse. Du soleil en verre.',
 'Xoài chín xay sánh mịn. Nắng trong ly.',
 700, null, '{}', '{dairy}', 'none', 'GST_ONLY', '/menu/sinh-to-xoai.webp',
 array['sweetness', 'toppings']),
('smoothies-juices', 'nuoc-mia', 'Fresh Sugarcane Juice', 'Jus de canne à sucre frais', 'Nước Mía',
 'Pressed to order with a squeeze of kumquat.',
 'Pressé à la commande, avec un trait de kumquat.',
 'Ép tại chỗ, thêm chút tắc.',
 550, null, '{vegan}', '{}', 'none', 'GST_ONLY', '/menu/nuoc-mia.webp',
 array['ice']),
('smoothies-juices', 'nuoc-dua-tuoi', 'Fresh Young Coconut', 'Noix de coco fraîche', 'Nước Dừa Tươi',
 'A whole young coconut, opened for you. Sip, then scoop.',
 'Une jeune noix de coco entière, ouverte pour vous. Buvez, puis dégustez.',
 'Nguyên trái dừa non. Uống nước rồi nạo cơm.',
 650, null, '{vegan}', '{}', 'none', 'GST_ONLY', '/menu/nuoc-dua-tuoi.webp',
 array[]::text[]),
('smoothies-juices', 'rau-ma-dau-xanh', 'Pennywort & Mung Bean Drink', 'Boisson centella et haricots mungo', 'Rau Má Đậu Xanh',
 'Fresh pennywort blended with sweet mung bean. Green, cooling, earthy.',
 'Centella fraîche mixée avec des haricots mungo. Vert, rafraîchissant.',
 'Rau má xay cùng đậu xanh. Xanh mát, thanh nhiệt.',
 600, null, '{}', '{}', 'none', 'GST_ONLY', '/menu/rau-ma-dau-xanh.webp',
 array['sweetness', 'ice']),
('smoothies-juices', 'ca-cao-da', 'Iced Vietnamese Cocoa', 'Cacao vietnamien glacé', 'Ca Cao Đá',
 'Rich Vietnamese cocoa with condensed milk over ice.',
 'Cacao vietnamien riche et lait concentré, sur glace.',
 'Ca cao Việt đậm vị với sữa đặc và đá.',
 550, 650, '{}', '{dairy}', 'low', 'GST_ONLY', '/menu/ca-cao-da.webp',
 array['size', 'sweetness', 'ice', 'milk:condensed']),

-- Soda (GST + PST)
('soda', 'soda-chanh', 'Lime Soda', 'Soda à la lime', 'Soda Chanh',
 'Fresh lime, a little sugar and lots of bubbles.',
 'Lime fraîche, un peu de sucre et beaucoup de bulles.',
 'Chanh tươi, chút đường và thật nhiều bọt ga.',
 500, null, '{vegan}', '{}', 'none', 'GST_PST', '/menu/soda-chanh.webp',
 array['sweetness', 'ice']),
('soda', 'soda-dau', 'Strawberry Soda', 'Soda aux fraises', 'Soda Dâu',
 'House strawberry syrup and sparkling water.',
 'Sirop de fraises maison et eau pétillante.',
 'Siro dâu nhà làm và nước có ga.',
 550, null, '{vegan}', '{}', 'none', 'GST_PST', '/menu/soda-dau.webp',
 array['sweetness', 'ice']),
('soda', 'soda-viet-quat', 'Blueberry Soda', 'Soda aux bleuets', 'Soda Việt Quất',
 'BC blueberries, fizz and a twist of lime.',
 'Bleuets de la C.-B., bulles et un zeste de lime.',
 'Việt quất BC, bọt ga và chút chanh.',
 550, null, '{vegan}', '{}', 'none', 'GST_PST', '/menu/soda-viet-quat.webp',
 array['sweetness', 'ice']),

-- Snacks & Desserts / Ăn Vặt (GST only)
('snacks', 'banh-mi-thit-nguoi', 'Classic Cold Cut Bánh Mì', 'Bánh mì classique aux charcuteries', 'Bánh Mì Thịt Nguội',
 'Vietnamese cold cuts, pâté, mayo, pickles, cucumber, cilantro and chili.',
 'Charcuteries vietnamiennes, pâté, mayo, légumes marinés, concombre, coriandre et piment.',
 'Thịt nguội, pa tê, bơ, đồ chua, dưa leo, ngò và ớt.',
 950, null, '{}', '{gluten,egg}', 'none', 'GST_ONLY', '/menu/banh-mi-thit-nguoi.webp',
 array[]::text[]),
('snacks', 'banh-mi-ga-nuong', 'Lemongrass Grilled Chicken Bánh Mì', 'Bánh mì au poulet grillé à la citronnelle', 'Bánh Mì Gà Nướng',
 'Lemongrass chicken off the grill, pickles, cilantro and chili mayo.',
 'Poulet grillé à la citronnelle, légumes marinés, coriandre et mayo épicée.',
 'Gà nướng sả, đồ chua, ngò và sốt mayo cay.',
 995, null, '{}', '{gluten,egg}', 'none', 'GST_ONLY', '/menu/banh-mi-ga-nuong.webp',
 array[]::text[]),
('snacks', 'banh-mi-chay', 'Tofu & Mushroom Bánh Mì', 'Bánh mì tofu et champignons', 'Bánh Mì Chay',
 'Crispy tofu, soy-glazed mushrooms, pickles and herbs. Fully vegan.',
 'Tofu croustillant, champignons laqués au soja, légumes marinés et herbes. 100 % végane.',
 'Đậu hũ chiên giòn, nấm sốt tương, đồ chua và rau thơm. Thuần chay.',
 925, null, '{vegan}', '{gluten,soy}', 'none', 'GST_ONLY', '/menu/banh-mi-chay.webp',
 array[]::text[]),
('snacks', 'banh-bo-nuong', 'Pandan Honeycomb Cake', 'Gâteau nid d''abeille au pandan', 'Bánh Bò Nướng',
 'Chewy, springy pandan-coconut cake with its signature honeycomb crumb.',
 'Gâteau pandan-coco moelleux et élastique, à la mie alvéolée.',
 'Bánh bò lá dứa nướng, dai mềm, rễ tre đẹp mắt.',
 375, null, '{}', '{egg}', 'none', 'GST_ONLY', '/menu/banh-bo-nuong.webp',
 array[]::text[]),
('snacks', 'banh-da-lon', 'Layered Pandan Mung Bean Cake', 'Gâteau étagé pandan et haricots mungo', 'Bánh Da Lợn',
 'Soft, chewy steamed layers of pandan and mung bean.',
 'Couches vapeur moelleuses de pandan et de haricots mungo.',
 'Bánh hấp nhiều lớp lá dứa và đậu xanh, dẻo mềm.',
 375, null, '{vegan}', '{}', 'none', 'GST_ONLY', '/menu/banh-da-lon.webp',
 array[]::text[]),
('snacks', 'che-ba-mau', 'Three-Colour Dessert Cup', 'Coupe dessert trois couleurs', 'Chè Ba Màu',
 'Red beans, mung bean, pandan jelly, coconut cream and crushed ice.',
 'Haricots rouges, haricots mungo, gelée pandan, crème de coco et glace pilée.',
 'Đậu đỏ, đậu xanh, thạch lá dứa, nước cốt dừa và đá bào.',
 650, null, '{}', '{}', 'none', 'GST_ONLY', '/menu/che-ba-mau.webp',
 array[]::text[]),
('snacks', 'banh-flan', 'Caramel Flan with Coffee', 'Flan caramel au café', 'Bánh Flan',
 'Silky caramel custard with a splash of phin coffee and crushed ice.',
 'Flan caramel soyeux, un trait de café phin et de la glace pilée.',
 'Bánh flan mềm mịn, rưới cà phê phin và đá bào.',
 450, null, '{}', '{egg,dairy}', 'low', 'GST_ONLY', '/menu/banh-flan.webp',
 array[]::text[]);

insert into public.menu_items (store_id, category_id, slug, name_en, name_fr, name_vi,
                               description_en, description_fr, description_vi,
                               price_regular_cents, price_large_cents, badges, allergens, caffeine,
                               tax_category_code, image_url, is_visible, sort_order)
select '11111111-1111-4111-8111-111111111111', c.id, i.slug, i.name_en, i.name_fr, i.name_vi,
       i.description_en, i.description_fr, i.description_vi,
       i.price_regular, i.price_large, i.badges, i.allergens, i.caffeine,
       i.tax, i.image, true, (row_number() over ())::int
  from seed_items i
  join public.menu_categories c
    on c.store_id = '11111111-1111-4111-8111-111111111111' and c.slug = i.category
on conflict (store_id, slug) do update
  set category_id = excluded.category_id,
      name_en = excluded.name_en, name_fr = excluded.name_fr, name_vi = excluded.name_vi,
      description_en = excluded.description_en, description_fr = excluded.description_fr,
      description_vi = excluded.description_vi,
      price_regular_cents = excluded.price_regular_cents, price_large_cents = excluded.price_large_cents,
      badges = excluded.badges, allergens = excluded.allergens, caffeine = excluded.caffeine,
      tax_category_code = excluded.tax_category_code,
      -- keep real photos uploaded by staff; refresh placeholders only
      image_url = case
        when public.menu_items.image_url is null or public.menu_items.image_url like '/menu/%'
          then excluded.image_url
        else public.menu_items.image_url
      end,
      is_visible = true,
      sort_order = excluded.sort_order;

update public.menu_items
   set is_visible = false
 where store_id = '11111111-1111-4111-8111-111111111111'
   and slug not in (select slug from seed_items);

-- Option links for the listed items (replaced each run).
delete from public.menu_item_option_groups l
 using public.menu_items mi
 where mi.id = l.item_id
   and mi.store_id = '11111111-1111-4111-8111-111111111111'
   and mi.slug in (select slug from seed_items);

insert into public.menu_item_option_groups (item_id, group_id, default_choice_id, sort_order)
select mi.id, g.id, ch.id, o.ord::int
  from seed_items i
  cross join lateral unnest(i.options) with ordinality as o (spec, ord)
  join public.menu_items mi
    on mi.store_id = '11111111-1111-4111-8111-111111111111' and mi.slug = i.slug
  join public.option_groups g
    on g.store_id = mi.store_id and g.code = split_part(o.spec, ':', 1)
  left join public.option_group_choices ch
    on ch.group_id = g.id and ch.code = nullif(split_part(o.spec, ':', 2), '');

drop table seed_categories, seed_groups, seed_choices, seed_items;

commit;
