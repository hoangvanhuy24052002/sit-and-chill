# SIT&Chill — Vietnamese coffee ordering

Order-ahead pickup for SIT&Chill in Burnaby, BC. The project has three parts:

- **Web app** (Next.js): the customer site, the staff board and the server API.
- **Mobile app** (Expo): the customer app for iOS and Android.
- **Supabase**: Postgres, Auth, Realtime and Storage.

Payments go through Stripe (CAD, test mode). The apps are available in English, French and Vietnamese.

```
apps/
  web/            Next.js App Router: customer site, staff board (/staff), API routes (/api/*)
  mobile/         Expo (expo-router): customer app
packages/
  core/           Pricing, BC tax, hours and pickup slots, order status, Zod schemas, i18n strings
  ui/             Design tokens (colours, fonts, spacing), generated theme.css, contrast checks
  api-client/     Supabase queries, HTTP client for /api, Realtime subscriptions
supabase/
  migrations/     Schema, row-level security, order and payment functions, Realtime triggers
  seed.sql        Store, hours, taxes, demo users
  seeds/menu.sql  The menu: 5 categories, 33 items, shared option groups (safe to re-run)
  tests/          pgTAP database tests
```

## What customers see

- **Names in their language first.** English, French or Vietnamese is the big name, with the Vietnamese name underneath (English underneath in the Vietnamese app). Names wrap and are never cut off.
- **Home:** a greeting, Trending now, Your usuals (one-tap reorder when signed in), category chips and Uber Eats.
- **Menu:** category tabs, Vegan and No-caffeine filters, and a "+" to add a drink with its usual options in 2 taps.
- **Item:** option chips (only the ones that apply; Ice disappears for hot drinks), allergens and a caffeine meter.
- **A sticky cart bar** with the count and total. Apple Pay / Google Pay come first at checkout.
- **Order ready:** confetti, a lantern glow, a big pickup number, haptics on phones, and "Share my drink".
- **Night Chill:** a dark theme with neon accents. On the web, switch it from the header or the Account page; in the app, from Account. Animations stop when the device asks for reduced motion.

## Requirements

- Node 22.18 or newer, and pnpm 10 (`corepack enable` sets up pnpm).
- Docker Desktop, which the local Supabase stack runs in.
- Optional:
  - The [Stripe CLI](https://docs.stripe.com/stripe-cli), for real Stripe test payments.
  - Android Studio or Xcode, or the Expo Go app, for mobile.

## Run it locally

```bash
pnpm install
pnpm db:start                     # Supabase in Docker: applies migrations and seed
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
pnpm dev                          # web app at http://localhost:3000
```

On Windows with Smart App Control, the root `pnpm dev` (which uses turbo) can be blocked; run `pnpm dev` inside `apps/web` instead.

The example env files already contain the standard local Supabase keys, so nothing else is needed. Without Stripe keys, checkout uses the **built-in payment simulator**: a "Pay … (test simulator)" button marks the order paid.

| What | Where |
|---|---|
| Customer site | http://localhost:3000 |
| Staff board / menu / settings | http://localhost:3000/staff |
| Supabase Studio (database UI) | http://127.0.0.1:54323 |
| Mailpit (receipt and auth emails) | http://127.0.0.1:54324 |

Useful database commands:

- `pnpm db:reset` re-applies the migrations and both seeds (`seed.sql`, then `seeds/menu.sql`), wiping local data.
- `pnpm db:seed:menu` reloads just the menu without touching orders, users or settings.
- `pnpm db:test` runs the database tests.
- `pnpm db:stop` stops the stack.

### Mobile

```bash
pnpm dev                          # the mobile app talks to the web app's API, so keep it running
pnpm dev:mobile                   # Expo dev server: press a (Android) / i (iOS), or scan the QR code with Expo Go
```

Set the URLs in `apps/mobile/.env` for your device:

- **Android emulator:** `http://10.0.2.2:3000` and `http://10.0.2.2:54321` (the defaults).
- **iOS simulator:** `http://127.0.0.1:…`.
- **Real phone:** your computer's LAN IP, e.g. `http://192.168.1.20:3000`.

Expo Go is enough for the simulator. Card payments with Stripe's PaymentSheet, and Apple Pay or Google Pay, need a development build (`pnpm --filter @sitchill/mobile exec expo run:android` or `run:ios`).

## Demo logins

| Role | Email | Password |
|---|---|---|
| Owner | owner@sitchill.test | ChillOwner123! |
| Staff | staff@sitchill.test | ChillStaff123! |
| Customer | customer@sitchill.test | ChillCustomer123! |

- **Owner:** everything, including hours, tax rates, lead time and the Uber Eats URL.
- **Staff:** the order board, menu editing and sold-out, and pausing online ordering.

Sign in at `/account`; staff then go to `/staff`. Locally, new sign-ups are not asked to confirm their email (`enable_confirmations` is false in `supabase/config.jsonc`); turn it on for production.

## Stripe (test mode)

1. In the Stripe dashboard, switch to **test mode** and copy your keys into `apps/web/.env.local`:
   ```
   STRIPE_SECRET_KEY=sk_test_…
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_…
   ```
   For mobile, also set `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` in `apps/mobile/.env`.
2. Forward webhooks to the local app:
   ```bash
   stripe login
   pnpm stripe:listen    # prints whsec_… → put it in STRIPE_WEBHOOK_SECRET, restart pnpm dev
   ```
3. Use these test cards, with any future expiry, any CVC and any postal code:

| Card | Result |
|---|---|
| 4242 4242 4242 4242 | Succeeds |
| 4000 0025 0000 3155 | Asks for 3-D Secure authentication |
| 4000 0000 0000 9995 | Declined (insufficient funds) |
| 4000 0000 0000 0002 | Declined (generic) |

**Wallets:**

- Google Pay appears in Chrome when a card is saved in your Google account.
- Apple Pay on the web needs a verified domain: Stripe dashboard → Settings → Payment method domains. It will not show on `localhost`.

To force a mode, set `PAYMENTS_MODE=mock` or `PAYMENTS_MODE=stripe`.

**How a payment completes:**

1. The server prices the cart itself and creates a PaymentIntent.
2. The `payment_intent.succeeded` webhook marks the order paid and assigns the pickup number.
3. Webhooks are idempotent, so Stripe retries are safe.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test          # unit tests (Vitest): core pricing/tax/hours, ui contrast, api-client, web webhook/env/receipts, mobile
pnpm db:test       # pgTAP: pickup numbers, payment idempotency, status transitions, access control
pnpm test:e2e      # Playwright: needs `pnpm db:start`; starts the web app itself
pnpm check         # lint + typecheck + test
```

On Windows with Smart App Control, `turbo.exe` and Playwright's own Chromium may be blocked:

- Use `pnpm check:no-turbo` (and `lint:no-turbo`, `typecheck:no-turbo`, `test:no-turbo`) instead.
- Run the end-to-end tests with `PW_CHANNEL=msedge pnpm test:e2e`, which uses the installed Edge.

CI (`.github/workflows/ci.yml`) runs three jobs on every push and pull request:

1. Lint, typecheck and unit tests.
2. The database tests against a fresh Supabase.
3. The end-to-end tests with the payment simulator.

## Change the content

- **Menu, prices, photos, sold-out:** Staff → Menu. Each item has a Regular and an optional Large price, badges (Best Seller, Must Try, Vegan), allergens, caffeine level, tax category (owner only) and the option groups that apply. Option prices (milk, extra shot, toppings…) are shared and edited once. Photos upload to the `menu-images` Storage bucket.
- **Reload the standard menu:** `pnpm db:seed:menu`. It updates items by slug (no duplicates), keeps sold-out flags and uploaded photos, and hides items that are not in the file.
- **Hours, pause ordering, lead time, Uber Eats link, tax rates:** Staff → Settings. The Uber Eats button says "Coming soon" until an `https://` link is saved.
- **Store address, phone, email:** the `stores` table (Supabase Studio), or `supabase/seed.sql` for fresh installs.
- **Text in all three languages:** `packages/core/src/i18n/{en,fr,vi}.ts`.
- **Colours and fonts:** `packages/ui/src/tokens.ts`. Then run `pnpm --filter @sitchill/ui gen:css`, and the contrast tests check them.
- **After a schema change:** add a migration in `supabase/migrations/`, then run `pnpm db:reset && pnpm db:types`.

## Deploy

### Supabase (hosted)

1. Create a project at supabase.com, in the Canada (Central) region for data residency.
2. Link it and push the schema:
   ```bash
   pnpm exec supabase login
   pnpm exec supabase link --project-ref <ref>
   pnpm exec supabase db push
   ```
   `seed.sql` is **not** pushed. Create the store, hours, settings, taxes and menu, either by running the relevant parts of `seed.sql` in the SQL editor with real details (skip the demo users) or through Staff → Menu once an owner exists.
3. Set up Authentication:
   - URL configuration: set the site URL to your domain, and add `https://<domain>/auth/callback` to the redirect URLs.
   - SMTP: configure a real email provider.
4. Make yourself owner. Sign up in the app, then run:
   `insert into staff_roles (user_id, store_id, role) values ('<your user id>', '<store id>', 'owner');`

### Web on Vercel

1. Import the repo. Set the root directory to `apps/web`; Vercel detects pnpm and Turborepo.
2. Set these environment variables, using the Production values:
   - From Supabase → Settings → API: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
   - `NEXT_PUBLIC_STORE_ID`, and `APP_URL=https://<domain>`.
   - `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and `STRIPE_WEBHOOK_SECRET`.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` and `EMAIL_FROM`.
3. Set up the Stripe webhook: Developers → Webhooks → add `https://<domain>/api/stripe/webhook`. Subscribe to `payment_intent.succeeded` and `payment_intent.payment_failed`, then copy the signing secret.
4. Add your domain under Stripe → Payment method domains, for Apple Pay and Google Pay.

### Mobile on Expo EAS

```bash
cd apps/mobile
npm i -g eas-cli && eas login
eas init                                   # creates the EAS project id
eas env:create --name EXPO_PUBLIC_API_URL --value https://<domain>          # and the other EXPO_PUBLIC_* vars
eas build --platform all --profile production
eas submit --platform ios                  # / android
```

- **iOS:** register the Apple Pay merchant id `merchant.ca.sitchill.app` in your Apple developer account and in Stripe.
- **Android:** Google Pay works with the Stripe key alone in test mode.
- **Before submitting to the stores:** update the bundle ids in `app.json` (`ca.sitchill.app`).

## Before launch

- Add live Stripe keys and run a real $1 test order.
- Replace the placeholder address, phone and hours, and add real menu photos and prices.
- Add the Uber Eats store URL, the GST registration number (receipt footer) and the privacy officer contact.
- Have the privacy policy reviewed.

[ASSUMPTIONS.md](ASSUMPTIONS.md) lists every assumption made while building.
