# Assumptions

Decisions made where the spec was silent or unclear. Each one can be changed; where it matters, the place to change it is named.

## Business

- **One store.** The schema supports several stores (`store_id` everywhere), but the apps use one store, set by `NEXT_PUBLIC_STORE_ID` / `EXPO_PUBLIC_STORE_ID`. The seeded id is `11111111-1111-4111-8111-111111111111`.
- **Placeholder store details.** The address ("0000 Placeholder Street, Burnaby, BC V5H 0A0"), phone `(604) 555-0123`, email `hello@sitchill.example` and map coordinates are placeholders in `supabase/seed.sql`. In a running app, edit them in the `stores` table.
- **Placeholder hours.** Open daily 07:00–22:00 Pacific. The owner changes them in Staff → Settings.
- **Placeholder menu and prices.** The seed has 17 items: Vietnamese coffees, teas, smoothies, Soda Chanh and snacks, priced in CAD. Bánh mì is a single item with a filling option, not one item per filling.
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

- GST is 5% on every item. PST is 7% only on items in the `pst_taxable` tax category; the seed puts only Soda Chanh there, as a sweetened carbonated drink. Coffee, tea, smoothies and prepared food are treated as PST-exempt.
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
