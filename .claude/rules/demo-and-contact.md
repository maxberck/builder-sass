---
paths:
  - "prisma/restaurants/**"
  - "prisma/seed-restaurants.ts"
  - "src/lib/demo*"
  - "src/app/demo/**"
  - "src/lib/contact*"
  - "src/app/api/contact/**"
  - "src/components/puck-blocks/contact/**"
  - "src/app/dashboard/sites/*/messages/**"
---

# Demo Sites, Template Previews & Contact Submissions

## Restaurant Demo Sites (`npm run seed:restaurants`)
- `prisma/seed-restaurants.ts` upserts 65 admin-owned demo sites (`RESTAURANTS` in `prisma/restaurants/index.ts`) from `prisma/restaurants/*.ts` (fixed ids `demo-resto-*`, domains `<slug>.localhost`, 4 published pages each: `/`, `/carte`, `/histoire`, `/contact`, one theme preset and one `motion` preset each plus `ornaments: "none"`, all in the Puck root props). Run `prisma/seed.ts` first (needs the admin user). Re-running overwrites those pages (editor changes to them are lost).
- `*.localhost` resolves to 127.0.0.1 in Chrome/Playwright with no hosts file: open `http://kuro-izakaya.localhost:3100/`.
- Published pages are cached (`cacheLife("max")`) until the editor publishes them: restart `next dev` after re-seeding.
- `prisma/restaurants/restaurants.test.ts` checks the structure; `CHECK_IMAGES=1` also HEAD-checks every Unsplash URL.
- Landing `#modeles`: exactly 5 cards for `featuredDemos` (`FEATURED_DEMO_IDS` in `src/lib/demo.ts`: distinct styles, each motion once, test-enforced in `demo.test.ts`), then a "Voir les 65 démos" button; no text-link list. The landing "modèles" nav link goes to `/demos`.
- `/demos` (`src/app/demos/page.tsx`): all 65 `RESTAURANTS` as `DemoCard detailed` (cover photo, name, `showcase.concept` · `showcase.city`, the four style layers = `showcase.style` + `showcase.layers` [grid, surface, type]). `DemoCard`, the `wipe` chip/button classes, `Fill`, `SectionTitle` and `BRAND` live in `src/components/landing/ui.tsx`, shared with the landing. `wideCard(i, n)` (`src/lib/demo.ts`, simulated in `demo.test.ts` for 2–65 cards) picks the wide cards per breakpoint so neither the 2- nor the 3-column grid leaves an empty cell.
- Site pages set `title: { absolute }` so client sites never inherit the SaaS `%s · Socle` title template.

## Template Previews (`/demo/[site]/[[...slug]]`)
- Public, read-only previews of the 65 restaurant demos on the app domain (works in production with no seeding), linked from the landing `#modeles` section. `site` = demo domain without `.localhost` (`demoSiteKey()`), slug = one of the 4 seeded pages.
- Rendered from the in-repo seed data (`prisma/restaurants`) via `src/lib/demo.ts`, never from the DB: the app domain holds the admin cookie, so it must not render client-editable Puck content. (Only exception: token previews, `/preview/[token]`, see `previews-and-proposals.md`.) Editor changes to `demo-resto-*` sites therefore don't show here.
- `demoData()` rewrites every same-site `href`/`*Href` ("/x", not "//x") under `/demo/<site>` and sets `ContactForm.preview` (submit disabled, "Aperçu : formulaire désactivé."; `/api/contact` would answer `no-site` there anyway). Metadata: `title: { absolute: "… (démo)" }`, `robots: noindex, nofollow`.
- Unknown site/page -> `notFound()`. With `cacheComponents` this streams the not-found UI with HTTP 200 (soft 404, same as `/_sites`); `dynamicParams = false` is not allowed.

## Contact Submissions (`POST /api/contact`)
- The `ContactForm` block renders `ContactFormFields` (client component), which POSTs JSON `{ name, email, phone?, message, website, sourcePath }` to `/api/contact` on the site's own domain. The proxy matcher skips `/api`, so the request is not rewritten.
- `siteId` is never sent by the client: `submitContact()` (`src/lib/contact-messages.ts`) resolves it from `cleanHost(host)` -> `CustomDomain.domain`. No match (app domain, editor preview, unknown host) -> `404 no-site`. Like site pages, only a `verified` domain matches (`routing-and-domains.md`).
- Order: honeypot -> site lookup -> validation -> rate limit -> insert. Responses are `{ ok: true }` or `{ ok: false, error: "invalid" | "no-site" | "rate" | "server" }` (400 / 404 / 429 / 500). Errors are logged server-side only; the block maps codes to French messages.
- Honeypot: a hidden `website` field. When filled, the endpoint returns a synthetic `200 { ok: true }` without touching the DB or rate-limit buckets.
- Validation (`parseContact()` in `src/lib/contact.ts`, dependency-free so the client can share `CONTACT_LIMITS`): fields trimmed, name 1-100, email <= 254 + `EMAIL_RE`, phone optional <= 30 `[0-9+().\s-]`, message 1-5000, `sourcePath` must be a relative path <= 200 else `/`. Bodies over 16 KB (`MAX_BODY`) or non-JSON -> `invalid`.
- Rate limits (`contactChecks()` in `src/lib/rate-limit.ts`): `contact:site-email` 3 / 1 h, `contact:site` 200 / 1 h, `contact:ip` 5 / 10 min (skipped when `clientIp()` is `null`). The site bucket protects the DB from rotating-IP floods but lets a determined attacker block one site's form for an hour.
- Notification e-mails (none sent yet, 2026-12-16): `submitContact(body, host, ip, notify?)` calls `notify` after the insert, only while `notifyChecks(siteId)` allows (`notify:site-day`, `NOTIFY_PER_DAY` = 50 / 24 h, separate from storage: past it the message is stored, nothing sent). A failing counter or sender is logged and the visitor still gets `200` (a retry would duplicate). Tested in `contact-messages.test.ts`; the route will pass the real sender.
- Inbox: `/dashboard/sites/[siteId]/messages` calls `requireSiteAccess(siteId)` (404 for non-owners), then `listContactMessages(siteId)` (latest 200, newest first). Content renders as escaped JSX text only (no `dangerouslySetInnerHTML`). Linked from `/dashboard` as "Messages".
