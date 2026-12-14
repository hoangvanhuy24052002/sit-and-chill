# Sit&Chill: project status

What's live, what changed, and what the owner still needs to do.

## Live setup

| Piece | Where |
| --- | --- |
| Website | <https://sit-and-chill.vercel.app> (Vercel, deploys automatically from `main`) |
| Server code | Vercel region `yul1` (Montréal), set in `apps/web/vercel.json` |
| Database and login | Supabase project `umlhrpnferldyydmzili`, region `ca-central-1` (Montréal) |
| Staff accounts on live | `owner@sitchill.test` (owner) and `staff@sitchill.test` (staff), created in Supabase → Authentication with **their own passwords**, not the README demo passwords |

## Change log

| Date | Change |
| --- | --- |
| 2026-12-13 | First build: web, mobile and Supabase backend (`fa45f22`). |
| 2026-12-13 | Menu v2 (37 items, two sizes, badges, allergens, caffeine), English-first names, Gen Z redesign and Night Chill (`fcab5c3`). |
| 2026-12-14 | Rebrand to **Sit&Chill**: new logo and icons, "Canada × Saigon" colours and motifs, new home hero, About page (`/about`), Sign in / Join now header, 4-per-row menu grid, real menu photos from Unsplash (credited in `apps/web/public/menu/CREDITS.md`). |
| 2026-12-14 | Menu categories moved into a side drawer, VN / EN / FR language switch on web and mobile, slightly smaller type (`fd812c5`, `7103d42`). |
| 2026-12-14 | Sign-in and Join now show the real reason when they fail (e.g. "email not confirmed"), with a **Send the link again** button, on web and mobile (`765594d`). |
| 2026-12-14 | Staff board: new orders now appear live without reloading (the live connection now loads the staff login first). The board also refreshes when the tab comes back into view and every 20 s. Instant loader when switching staff tabs (`f514e10`). |
| 2026-12-14 | Staff board sound button is a real on/off switch (`fa96ec9`). |
| 2026-12-14 | Faster site: menu, hours and settings are cached on the server for up to 60 s (staff saves clear the cache at once; checkout always reads prices fresh), instant loader on every page, instant language switch (`dfab36b`). Server code moved to Montréal next to the database (`512df99`). |

## Owner to-do

- [x] **Live menu photos:** ran `supabase/seeds/menu.sql` in the SQL Editor. It's safe to re-run after menu changes: it updates items by slug and keeps photos uploaded in Staff → Menu.
- [x] **Owner and staff accounts on live:** created and given their roles.
- [ ] **About page facts:** fill in `about.founders` (founding year, owner names) in `packages/core/src/i18n/en.ts`, `fr.ts` and `vi.ts`. While a line starts with `TODO`, it stays hidden.
- [ ] **Store address and contact:** replace the placeholder address, phone and email in the `stores` table (Supabase → Table editor). The About and Visit us pages read them from there.
- [ ] **Live database:** run `supabase db push` (or paste `supabase/migrations/20261215000000_brand_sit_and_chill.sql` into the SQL Editor) so the store name shows "Sit&Chill Burnaby".
- [ ] **Close-match photos:** 13 items use a similar photo rather than the exact dish (see the Note column in `apps/web/public/menu/CREDITS.md`). Replace them (and, over time, all stock photos) with real shop photos, either by uploading in Staff → Menu or by replacing the file at the same path.
- [ ] **Email sending (SMTP):** Supabase's built-in email only sends a few emails an hour, so new customers may not get their confirmation link. Set up an SMTP provider in Supabase → Authentication → Emails. Receipts are also skipped until `SMTP_HOST` is set.
- [ ] **Payments:** the site uses the test simulator until Stripe keys are added.
