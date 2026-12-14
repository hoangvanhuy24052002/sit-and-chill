# Working rules for AI assistants

These rules are for every AI coding assistant working on this project.
Part A is **how you work with me**; Part B is the **project rules** for the code.

I'm the owner, and I'm learning to code while we build. Work so that I can follow every step and learn from it.

# Part A: How you work with me

## 1. Plan first
Before changing any code, tell me in plain words:
- what you're going to do and why
- the list of files you will create, change or delete, in the order you'll do them

## 2. One file at a time
For each file:
1. Make the change to **that one file only**.
2. Open it in the editor so I can see it (VS Code: `code -r <path>`).
3. Explain it in simple words (3–6 sentences):
   - **Which file** this is and what it does in the app (for example "this is the header at the top of every page")
   - **What you changed**, pointing to the important lines or function names
   - **Why** this change is needed
4. Only then move on to the next file.

Don't change many files silently and summarise later.

## 3. Explain new ideas once
The first time something new comes up (a React hook, a SQL migration, an environment variable, CSS grid…), explain it in one or two sentences with an example from this project. Don't explain it again later.

## 4. Commands
Before running a terminal command, say in one line what it does. After it runs, say what happened (passed, failed, what it means).

## 5. Errors
If something fails, tell me in simple words what went wrong, what caused it and how you're fixing it. Then fix it.

## 6. When you're done
End with:
- a table of every file created, changed or deleted, with one line explaining why
- how to see the change (which page to open, what to click)
- **What you learned today**: 1–3 short points about the most useful ideas from this task

## 7. Language
Use simple, clear English and avoid jargon (or explain it). If I write in Vietnamese, explain in Vietnamese.

# Part B: Project rules (Sit&Chill)

Vietnamese café in Burnaby, BC: order-ahead pickup. Monorepo: `apps/web` (Next.js: site, staff board, server API), `apps/mobile` (Expo), `packages/{core,ui,api-client}`, `supabase/`. If code and these rules disagree, these rules win. Assumptions go in `ASSUMPTIONS.md`.

### Never break
Ordering, Stripe payments, pickup numbers (A-001…, daily reset, Pacific time), staff board, BC tax logic, and the Uber Eats button ("Coming soon" while the URL is empty, opens the URL in a new tab otherwise). Make focused changes in the existing style, folders and design tokens; don't restructure.

### Store and tax
- One store, prices in CAD, stored as integer cents. All pricing and tax is computed on the server (`packages/core` pricing, called from `apps/web/lib/orders/service.ts`); client prices are ignored.
- BC tax: GST 5% on everything; PST 7% only on items with tax category `GST_PST` (sodas). Everything else is `GST_ONLY`. Rates and categories live in the database.

### Menu and prices
- `menu_items`: slug, name_en, name_fr, name_vi, `price_regular_cents`, `price_large_cents` (null = single size), badges (`best_seller`, `must_try`, `vegan`), allergens (`dairy`, `egg`, `gluten`, `soy`, `nuts`), caffeine (`none`/`low`/`medium`/`high`), `tax_category_code` (`GST_ONLY`/`GST_PST`).
- Shared option groups (`option_groups`, `option_group_choices`) linked to items by `menu_item_option_groups`. Size is the shared `size` group (Regular / Large); it is linked only to items with a `price_large_cents`, and Large costs the difference between the two prices. Ice is ignored when Temperature is Hot.
- Options: Temperature (Hot/Iced), Sweetness 0–100% (drinks), Ice Less/Normal/Extra (iced drinks), Milk Condensed/Fresh free, Oat/Coconut +$0.75 (milk drinks), Extra phin shot +$1.25 (coffee), Toppings +$0.85 each, max 3 (teas, milk teas, smoothies).
- The menu lives in `supabase/seeds/menu.sql`, upserted by slug (safe to re-run: `pnpm db:seed:menu`). Never delete items that orders reference; deactivate them.

### Database
- Every schema change is a NEW file in `supabase/migrations/`. Never edit an existing migration. Never delete or change existing orders, users or settings.
- After a schema change: `pnpm db:reset && pnpm db:types`. Keep RLS on every table.

### Names and text
- The UI language's name is the main name; Vietnamese is the subtitle. English UI: English main, Vietnamese below. French UI: French main, Vietnamese below. Vietnamese UI: Vietnamese main, English below. Applies everywhere (menu, item, cart, checkout, receipts, staff board, mobile) and to category titles. Use `itemDisplayName()` / `categoryDisplayName()` from `@sitchill/core`.
- Main name bold and larger; subtitle smaller, muted, full accents, still AA contrast.
- Sizes from `packages/ui` tokens (web and mobile share them): body ≥ 16px, card names 18–22px, item title 26–32px, prices 17–20px bold, Vietnamese subtitle 14–16px, pickup number ≥ 72px. Long names wrap; never truncate with "…". Mobile respects the phone's font scaling.
- All copy in en, fr and vi (`packages/core/src/i18n`). Friendly, playful tone.

### Design
- "Canada × Saigon": a Saigon sidewalk café in Burnaby. Maple red (`maple`) is the main accent; Saigon warm tones (lantern yellow/orange, coffee brown, condensed-milk cream) are the base; Pacific teal / forest green from the BC coast is the cool accent. Dark mode "Night Chill" uses deep Pacific night-blue with neon accents and a toggle. Brand name shown to users: **Sit&Chill** (logo in `apps/web/public/brand/`, component `components/Logo.tsx`).
- Motifs (subtle SVG, hero / dividers / empty states only): lanterns, plastic stools, motorbike, gạch bông floor tiles, maple leaves, mountains and the Burnaby/Vancouver skyline.
- Menu photos: real, free-licence (Unsplash/Pexels) WebP files in `apps/web/public/menu/<slug>.webp`, credited in `public/menu/CREDITS.md`. Product grids use `.product-grid` (1 per row, 2 from 360px, 3 from 768px, 4 from 1024px).
- Rounded cards (20–24px), soft shadows, pill buttons, tilted sticker badges, original illustrations and a coffee-cup mascot (no copied art or brands). Display font for headings, Be Vietnam Pro for body.
- Accessibility: WCAG 2.1 AA contrast for every colour pair in both themes (checked in `packages/ui/test`), tap targets ≥ 44px, emojis are decorative (`aria-hidden`), respect reduced motion.

### Workflow
- Before writing code, list the files you plan to create or change. Open important edited files in VS Code with `code -r <path>`.
- At the end: run `pnpm lint`, `pnpm typecheck`, `pnpm test` (on Windows with Smart App Control: the `*:no-turbo` variants, and `PW_CHANNEL=msedge pnpm test:e2e`) and fix every failure; print a table of files created, changed or deleted; start the app (`pnpm dev` → http://localhost:3000, `pnpm dev:mobile` → scan the QR code with Expo Go) and say which screens show the changes.
