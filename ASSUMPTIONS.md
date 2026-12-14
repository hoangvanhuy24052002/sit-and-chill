# Assumptions

Decisions made where the spec was silent or unclear. Each one can be changed; where it matters, the place to change it is named.

## Business

- **One store.** The schema supports several stores (`store_id` everywhere), but the apps use one store, set by `NEXT_PUBLIC_STORE_ID` / `EXPO_PUBLIC_STORE_ID`. The seeded id is `11111111-1111-4111-8111-111111111111`.
- **Placeholder store details.** The address ("0000 Placeholder Street, Burnaby, BC V5H 0A0"), phone `(604) 555-0123`, email `hello@sitchill.example` and map coordinates are placeholders in `supabase/seed.sql`. In a running app, edit them in the `stores` table.
- **Placeholder hours.** Open daily 07:00–22:00 Pacific. The owner changes them in Staff → Settings.
- **Menu.** The menu is the 33 items in 5 categories (Coffee, Tea, Smoothies & Juices, Soda, Snacks) from the December 2026 update, seeded by `supabase/seeds/menu.sql`. See "Menu v2 and redesign" below.
- **Placeholder photos.** Menu photos are illustrated SVGs in `apps/web/public/menu/`. Real photos can be uploaded to the `menu-images` Storage bucket and set per item in Staff → Menu.
- **Pickup only.** Delivery goes through Uber Eats via a link only (no Uber API). The Uber Eats URL starts empty, so the button shows "Coming soon" and does nothing until the owner sets an `https://` URL.
- **Pickup numbers.**
  - Numbers run A-001…A-999 and reset each day at midnight Pacific time.
  - Past 999 orders in one day, numbering continues at B-001 instead of failing.
  - A number is assigned only when payment succeeds, so unpaid carts never use one up.
- **Pickup time.** Customers choose ASAP or a scheduled time.
  - ASAP means ready in about `pickup_lead_minutes` (10 by default).
  - Scheduled slots are every `slot_interval_minutes` (15 by default), today and tomorrow, within opening hours (`SLOT_DAYS` in `apps/web/lib/orders/service.ts`).
- **Pausing.** While online ordering is paused, the menu is still visible but checkout is refused, and checkout shows the pause message set in Staff → Settings.

## Tax (British Columbia)

- GST is 5% on every item. PST is 7% only on items in the `GST_PST` tax category. The seed puts the three sodas there (Soda Chanh, Soda Dâu, Soda Việt Quất) as sweetened carbonated drinks. Everything else is `GST_ONLY`. Older categories (`prepared_food_beverage`, `pst_taxable`) were mapped to these two by the menu v2 migration; old orders keep their own tax snapshot.
- Rates and categories are stored in the database (`tax_rates`, `tax_categories`, `tax_category_rates`). The owner can change the rates in Staff → Settings.
- Tax is calculated per tax type on the order subtotal and rounded half-up to the cent. Each order stores a snapshot of the rates it used.
- **Please confirm the classification of each item with your accountant.**
- The receipt footer shows "GST/HST registration number: [to be added]" (`apps/web/lib/email/receipt.ts`).

## Roles

| Can… | Staff | Owner |
|---|---|---|
| Use the order board and change order status | ✓ | ✓ |
| Pause or resume online ordering | ✓ | ✓ |
| Edit menu items, prices, photos and choices, and mark items sold out | ✓ | ✓ |
| Change hours, tax rates, lead time, slot interval and the Uber Eats URL | | ✓ |

- Staff accounts are rows in `staff_roles`. New staff sign up as customers, then the owner adds a row in the Supabase dashboard; there is no invite UI yet.
- The staff board is in the web app only, built for tablets. The mobile app is for customers.

## Payments

- Stripe runs in test mode in CAD, using Payment Intents created on the server. Card, Apple Pay and Google Pay are handled by the Payment Element on web and the PaymentSheet on mobile.
- Prices are always recalculated on the server; prices sent by the client are ignored.
- The Stripe webhook is the source of truth for payment. If the webhook is late, the order page also checks with Stripe.
- **Payment simulator.** Without Stripe keys (`PAYMENTS_MODE=mock`), a built-in simulator marks orders as paid, so the whole flow works with no Stripe account. It is refused in production unless `ALLOW_MOCK_PAYMENTS=true`.
- **Abandoned orders.** Orders that are started but never paid stay in `pending_payment` and are hidden from staff. Nothing cleans them up yet.
- **Refunds** are done in the Stripe dashboard. The app does not reflect refunds yet.
- **Apple Pay** on the web needs domain verification in Stripe (a hosted HTTPS domain). On iOS it needs a development build with the merchant id `merchant.ca.sitchill.app`; it does not work in Expo Go.

## Architecture

- **The web app hosts the API.** The mobile app calls the web app's `/api/*` routes for quotes, pickup slots, checkout and order status. It reads public data such as the menu and hours from Supabase directly.
- **Live order status.**
  - Guests receive live updates through a Supabase Realtime broadcast on an unguessable per-order topic.
  - Staff receive table changes protected by row-level security.
  - Both fall back to polling.
- **Guest orders** can be viewed only through a link containing a secret token. Signed-in customers also see their orders under Account.
- **Rate limiting** is in memory, per server instance. On Vercel with many instances it only slows abuse; move it to Redis or Upstash if needed.
- **Receipt emails** are sent by SMTP (Mailpit locally) in the customer's language.
- **Languages.** English is the default, with French and Vietnamese available. Vietnamese item names are always shown first, with the translation below. The chosen language is remembered in a cookie (web) and on the device (mobile).

## Compliance

- The privacy page is a plain-language draft written with PIPEDA and BC PIPA in mind. **It needs legal review** before launch, as do the contact details of the privacy officer.
- Marketing email consent (CASL) is a separate checkbox that is never pre-checked. It is stored with the order and is not required to buy.
- Accessibility targets WCAG 2.1 AA:
  - Colour pairs are contrast-checked in tests (`packages/ui/test/theme.test.ts`).
  - Touch targets are at least 44 px.
  - Focus is visible, status changes are announced, and animation respects reduced-motion settings.
- These are engineering measures, not a formal audit.

## Toolchain

- **React** is pinned to 19.3.0 in both apps so web and Expo share one version.
- **TypeScript** is 6.0, because typescript-eslint does not support 7.x yet.
- **Timezone data.** Pacific-time logic uses the runtime's timezone data. Under current data, BC stays on UTC−7 all year from November 2026, so tests check local wall-clock times rather than fixed UTC offsets.
- **Windows Smart App Control** blocked `turbo.exe` and Playwright's downloaded Chromium on the development machine.
  - The `*:no-turbo` scripts run the same tasks through `pnpm -r`.
  - `PW_CHANNEL=msedge` runs the end-to-end tests with the system Edge browser.
  - CI on Linux uses Turbo and Chromium as normal.

## Menu v2 and redesign (December 2026 update)

**Database** (`supabase/migrations/20261214000000_menu_v2.sql`, a new migration; old migrations untouched)

- **Column names follow the existing style.** `base_price_cents` was renamed to `price_regular_cents` and `price_large_cents` was added (empty = one size only). The tax column keeps its name, `tax_category_code`, with values `GST_ONLY` / `GST_PST`.
- **Size is a shared option group.** `size` has Regular and Large. It is linked only to items that have a large price, and Large costs the difference between the two prices. Saving a large price in Staff → Menu links it automatically; clearing it unlinks it.
- **Shared option groups.** These are temperature, sweetness, ice, milk, extra shot and toppings. Each item chooses which groups apply. An item can override the default choice (for example, Cà Phê Trứng defaults to Hot).
- **Ice is ignored when Temperature is Hot.** It is hidden in the apps, and the server drops it from pricing.
- **Toppings:** up to 3, $0.85 each.
- **No deletions.** The old option tables were copied into the new ones before being dropped. Orders, users and settings were not changed. Items and categories that are no longer on the menu are hidden, not deleted, because past orders point to them.

**Menu content**

- **Option groups per item.**
  - Temperature applies only to drinks that are good both ways (Bạc Xỉu, Cà Phê Muối, Cà Phê Trứng, Golden Lotus Tea, classic milk tea, Matcha Latte).
  - Coconut water and sugarcane juice have no sweetness option, because they are naturally sweet.
- **Allergens.** Dairy was added to the milk-based coffees (Cà Phê Sữa Đá, Bạc Xỉu, Cà Phê Muối) even where the spec did not list it, because they contain condensed milk or cream. Nothing was added where the spec gave no basis. **Please check every allergen list with the kitchen.**
- **Caffeine levels** were chosen as follows:
  - **High:** black and milk phin coffees and the cold brew.
  - **Medium:** coffees with lots of milk, egg or coconut, plus lotus tea and matcha.
  - **Low:** fruit teas, milk teas and cocoa.
  - **None:** smoothies, juices, sodas and food.
- **Vietnamese names not given in the spec:** "Cà Phê Ủ Lạnh Sit&Chill" for the cold brew. "Matcha Latte" stays the same in all languages, so no repeated subtitle is shown.
- **Placeholder images.** New illustrated SVGs were added for the items without art: cold brew, milk tea, coconut, cocoa, berry soda, chè and flan.

**Apps**

- **Carts saved before the update are cleared.** The storage key is now `sitchill.cart.v2` on web and mobile, because the option ids changed.
- **Staff limits.** Staff (not the owner) can create items only as `GST_ONLY`. Changing an item's tax category is still owner-only.
- **Bug fix.** Editing one field of an item in Staff → Menu could reset other fields (badges, caffeine) to their defaults. Edits now change only the fields that were sent.
- **Night Chill.** It follows the phone or computer setting until the customer picks a theme. The choice is remembered: in a `theme` cookie on the web, and on the phone in the app.
- **"Share my drink".** On the web it uses the browser's share sheet with a generated image, or downloads the image where sharing files is not supported. On mobile it uses the system share sheet (`react-native-view-shot` + `expo-sharing`).
- **"Your usuals"** shows the 4 drinks a signed-in customer orders most (same item and options) from their last 20 orders, at today's prices.
- **"Trending now"** shows Best Seller items first, then Must Try. It is not based on sales data yet.

## Sit&Chill rebrand and "Canada × Saigon" look (December 14, 2026)

- **Brand name.** Customers now see "Sit&Chill" everywhere: header, page titles, footer, emails, i18n text, Stripe descriptions and the Expo app name. The repo, Supabase project, slugs and database ids are unchanged. The store's display name is updated by the new migration `20261215000000_brand_sit_and_chill.sql`, which only changes a name that still contains "SIT&Chill".
- **Logo.** An original SVG mark (a low plastic stool, a phin coffee and a maple-leaf "steam" on a maple-red tile) plus the "Sit&Chill" wordmark. Files: `apps/web/public/brand/logo.svg`, `logo-dark.svg` and `logo-mark.svg`. Icons: `app/icon.svg`, `icon.png`, `apple-icon.png`, `favicon.ico`, and the Expo icon in `apps/mobile/assets/`. In the SVG files the wordmark is live text in Baloo 2 (with fallbacks). For print or merch, have a designer convert it to outlines.
- **Colours.** Maple red `#D52B1E` is the main colour. The light theme keeps the cream and coffee base, with lantern gold and Pacific teal accents. Night Chill now uses deep Pacific night-blue. The semantic token names did not change (`primary`, `blue`, `mango`…), so every component picked up the new colours automatically. All text pairs still pass the AA contrast tests.
- **Fonts.** Baloo 2 (display) and Be Vietnam Pro (body) already matched the brief (bold and friendly, full Vietnamese support, loaded with `next/font`), so they were kept.
- **Header.** Signed out, the header shows "Sign in" and "Join now"; signed in, it shows an Account pill with the first name, plus Staff for staff. On narrow phones (under 480px) these buttons sit on their own row so they always fit. Below 1024px, the nav, theme and language are behind a menu button. Only the layout idea comes from large coffee chains: no colours, fonts or wording beyond "Sign in / Join now".
- **About page.** Every unconfirmed fact sits in `about.founders` and starts with `TODO` in all three i18n files. Lines that start with "TODO" are hidden on the site. The address and hours come from the `stores` table, so the placeholder address there must be replaced too.
- **Menu grid.** 1 column under 360px, 2 on phones and tablets, 3 from 1024px, 4 from 1280px (web `.product-grid`; the mobile app uses the same breakpoints by screen width). Trending on the home page uses the same grid, showing up to 8 items.
- **Menu photos.** 33 menu photos and the home hero come from Unsplash under the Unsplash License (free for commercial use). They were found through the official API with the owner's Access Key (kept in the git-ignored `.env.photos`), cropped to 800×800 WebP (hero 880×1100), each under 150 KB, and stored in `public/menu` and `public/photos` (not hot-linked). Each one is reported to Unsplash, as their API rules ask. Photos with brand logos were avoided. Credits and close matches are listed in `apps/web/public/menu/CREDITS.md`. The old SVG illustrations stay in `public/menu` as the fallback for items with no photo.
