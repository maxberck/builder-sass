---
paths:
  - "src/app/commander/**"
  - "src/lib/order*"
  - "src/lib/orders*"
  - "src/app/api/cron/**"
  - "src/app/admin/clients/**"
  - "src/app/dashboard/page.tsx"
  - "src/components/landing/OrderButton.tsx"
  - "src/components/landing/DemoCard.tsx"
  - "scripts/storage-*.ts"
  - "e2e/order.e2e.ts"
  - "src/lib/atelier*"
  - "scripts/atelier*"
  - "e2e/atelier.e2e.ts"
  - "e2e/fake-storage.ts"
  - "vercel.json"
---

# Orders (project B « Commande », 2026-12-19)

Design: `docs/superpowers/specs/2026-12-19-commande-design.md`. No payment yet (billing project).

## Journey
- Entry points: landing bento « commander » on each of the 5 `FEATURED_DEMO_IDS` cards (hit area widened to 44 px by an `::after`, layout untouched), « Aucun ne vous ressemble ? … » under the bento (`/commander`), floating « Commander ce modèle » (`OrderButton`) on those 5 demos only. The floating button is app chrome (cobalt + white ring, reads on dark and light themes); `globals.css` (`data-order-dock`) pads the site's end so the footer stays clear, and below 640 px fades it in only after 40-60 vh of scroll (scroll timeline) so it stays off the hero on arrival and clear of the footer at the end of the page; without scroll timelines (Firefox Android, for one) it is always shown.
- URL key = `demoSiteKey` (`/commander?modele=kuro-izakaya`, `orderHref`); unknown key = « Autre style » (then « Le style souhaité » is required). DB stores the seed id (`demo-resto-kuro`), `modelName()` shows it.
- Signed out → `/login?mode=signup&next=/commander?...` (sign-up tab first, set by `src/proxy.ts`) (kept through signup and the e-mail code). Admin → redirected home. Open order (`RECEIVED` / `IN_PROGRESS`) → `/commander` shows it instead of a form: one open order per client (User row locked `FOR UPDATE` in `submitOrder`).
- Form (`OrderForm.tsx`): field errors at the field with typed values kept; draft (`uploadId`, texts, uploaded files) in `sessionStorage["commande:<uid>"]`, restored after a reload and re-checked against Storage (`resumeUploadsAction`); « Retirer » aborts an upload in flight; send disabled while uploading or with a failed file. Sent → `/commander?envoye=1`, admin e-mail « Nouvelle commande — <restaurant> » (`orderMail`: contact, every filled field, file names and sizes; files neither attached nor linked) in `after()`, dashboard card « Commande reçue » / « Votre site est en préparation ».
- Delivery (project C): `setOrderStatus` to `DELIVERED` deletes the client's trial sites in the same transaction (`guide-accueil.md`).
- Admin (`/admin/clients/[userId]`, `OrderSection`): fields, files (5-min signed forced-download URL), `RECEIVED → IN_PROGRESS → DELIVERED`, `CANCELLED` from either; « Marquer livrée » disabled until the client owns a site (the order's own site when `Order.siteId` is set, checked again in `setOrderStatus`).

## Workshop (project D, 2026-12-20, spec `docs/superpowers/specs/2026-12-20-atelier-admin-design.md`)
- The site of an order is built from the terminal: skill `atelier` (procedure and rules) over `scripts/atelier.ts` (commands) over `src/lib/atelier.ts` (database, `server-only`, imported by no route). Working files in `.atelier/<order>/` (gitignored, client data), deleted by `livrer`.
- `creer` copies a template without owner and sets `Order.siteId` (unique, `SetNull`) + `IN_PROGRESS` in one transaction under a lock on the Order row. The client sees nothing, and edits are not proposals, until `livrer` (`setSiteOwner`, preview token revoked, `setOrderStatus`; the status last, so it can be run again).
- `ecrire` = the editor's checks without the locked structure, plus a compare-and-set on `pageHash` under row locks (a save made in the editor meanwhile is never overwritten). Refuses a template, a trial, an owned site and a site with a domain (it has no `updateTag`). Writes `delivered` and `Page.title` too.
- `apercu --envoyer` needs a public `NEXT_PUBLIC_APP_DOMAIN`, `RESEND_API_KEY`, `MAIL_FROM` and `MAIL_REPLY_TO` (`sendBlocker`: `sendMail` alone answers true without a key outside production). A live link is kept and extended to 30 days.
- `photo` re-encodes every JPEG / HEIC upright (`upright`, `sips` through a BMP): `storeMedia` drops the EXIF orientation. `lire` moves every local version it replaces to `sauvegardes/`.
- `voir` never prints the profile's names, e-mail or phone.
- Tests: `src/lib/atelier.test.ts`, `scripts/atelier.test.ts` (in `verify:db`); browser journey `npx tsx --conditions=react-server --env-file=.env e2e/atelier.e2e.ts` (app on :3100, no e-mail, no Storage).

## Storage (Supabase, `src/lib/order-storage.ts`, server-only REST, no SDK)
- Private bucket `commandes` (20 MB, JPEG/PNG/WebP/HEIC/HEIF/PDF), created by `scripts/storage-setup.ts` (idempotent). Path `<userId>/<uploadId>/<random>.<ext>`; the original name lives only in `Order.files`. The browser PUTs straight to a signed URL (Vercel bodies cap at ~4.5 MB); CSP `connect-src` gets the origin of `SUPABASE_URL` at build time (`next.config.ts`).
- Submit trusts no client data: paths must be the caller's prefix, present in Storage, size and type read from Storage, younger than `ORPHAN_HOURS - 1`.
- Limits: 10 files per order (30 objects per form), 20 MB each; `orderupload:uid` 30/h and `orderupload:uid-day` 40/24 h (one account cannot fill the bucket), `ordersubmit:uid` 3/day (counted after field validation).

## Purge
- `GET /api/cron/purge-commandes`, Vercel Cron daily 04:00 UTC (`vercel.json`), `Authorization: Bearer <CRON_SECRET>` (≥ 32 chars, constant-time; else 401). Removes files of orders closed (`DELIVERED` / `CANCELLED`) for 30 days (`filesPurgedAt` set, the admin sees « Fichiers supprimés le … ») and orphans older than 24 h not referenced by an unpurged order (abandoned forms, deleted users). Answers `{ ok: true, orders, orphans }`.

## Tests
- Unit: `orders.test.ts`, `order-store.test.ts`, `order-storage.test.ts` (in `verify`).
- E2E: fake Storage `e2e/fake-storage.ts` (in memory; standalone `npx tsx e2e/fake-storage.ts 54399`). Start the app on the fake and the outbox, never the real Storage nor a real e-mail: `RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx next dev -p 3100` (a value set in the shell, empty included, beats the env file, but an unset one is filled from it: hence `RESEND_API_KEY=` empty, which `sendMail` trims to the outbox; check the CSP shows `connect-src … http://localhost:54399`), then `RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx tsx --conditions=react-server --env-file=.env e2e/order.e2e.ts` (starts the fake itself, so stop a standalone one first). It refuses to run with a non-empty `RESEND_API_KEY`, a `SUPABASE_URL` other than the fake, or a real order due for purge (the cron call would mark it purged in the shared DB).

## Deploy checklist
0. `MAIL_REPLY_TO` (the address clients answer to) in the environment `scripts/atelier.ts` runs with; the privacy policy must say that answers and files are read with Claude.
1. Supabase dashboard → API keys: create a secret key (`sb_secret_…`; the legacy `service_role` is deprecated).
2. Vercel env (Production and Preview): `SUPABASE_URL` (the project origin is enough, a path is ignored), `SUPABASE_SECRET_KEY`, `CRON_SECRET` (`openssl rand -hex 32`). `SUPABASE_URL` must be present at **build** time, or the CSP blocks the browser uploads.
3. Once: `npx tsx --env-file=.env scripts/storage-setup.ts` (then `npx tsx --conditions=react-server --env-file=.env scripts/storage-check.ts`: a real round trip on a throwaway prefix).
4. `npx prisma db push`, then `npx tsx --env-file=.env scripts/db-lockdown.ts` and `... --check` (11 tables).
5. Deploy; check the cron in Vercel → Cron Jobs.
6. On the deployed domain: one real browser upload through `/commander` (proves the CSP `connect-src` and Supabase CORS accept the production origin), and one authenticated cron call against the production build, twice: `curl -H "Authorization: Bearer $CRON_SECRET" https://<domaine>/api/cron/purge-commandes` → 200 `{ "ok": true, … }` both times.
