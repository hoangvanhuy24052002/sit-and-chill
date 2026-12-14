# Sit&Chill: project status

What's live, what changed, and what the owner still needs to do.

## Change log

| Date | Change |
|---|---|
| 2026-12-13 | First build: web, mobile and Supabase backend (`fa45f22`). |
| 2026-12-13 | Menu v2 (37 items, two sizes, badges, allergens, caffeine), English-first names, Gen Z redesign and Night Chill (`fcab5c3`). |
| 2026-12-14 | Rebrand to **Sit&Chill**: new logo and icons, "Canada × Saigon" colours and motifs, new home hero, About page (`/about`), Sign in / Join now header, 4-per-row menu grid, real menu photos from Unsplash (credited in `apps/web/public/menu/CREDITS.md`). |

## Owner to-do

- [ ] **About page facts:** fill in `about.founders` (founding year, owner names) in `packages/core/src/i18n/en.ts`, `fr.ts` and `vi.ts`. While a line starts with `TODO`, it stays hidden.
- [ ] **Store address and contact:** replace the placeholder address, phone and email in the `stores` table (Supabase → Table editor). The About and Visit us pages read them from there.
- [ ] **Live database:** run `supabase db push` (or paste `supabase/migrations/20261215000000_brand_sit_and_chill.sql` into the SQL Editor) so the store name shows "Sit&Chill Burnaby".
- [ ] **Live menu photos:** open Supabase → SQL Editor, paste the whole of `supabase/seeds/menu.sql` and run it. Until then, the live site keeps the old illustrations. This is safe to re-run: it updates items by slug and keeps photos you uploaded in Staff → Menu.
- [ ] **Close-match photos:** 13 items use a similar photo rather than the exact dish (see the Note column in `apps/web/public/menu/CREDITS.md`). Replace them (and, over time, all stock photos) with real shop photos, either by uploading in Staff → Menu or by replacing the file at the same path.
- [ ] **Email receipts:** set up an SMTP provider (receipts are skipped until `SMTP_HOST` is set).
- [ ] **Payments:** the site uses the test simulator until Stripe keys are added.
