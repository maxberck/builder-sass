# Database & Routing Architecture

## Prisma 7 Configuration
- Connection URLs (`DATABASE_URL`, `DIRECT_URL`) are configured in `prisma.config.ts` and `.env`.
- Do NOT put `url = env(...)` inside `datasource db` in `prisma/schema.prisma` (Prisma 7 standard).

## Core Models
- `Site`: Client website container (`id`, `name`, `createdAt`, `updatedAt`, `ownerId`, `domains`, `pages`). `ownerId` is an optional FK to `User.id` (`onDelete: SetNull`, indexed); `null` means admin-only.
- `CustomDomain`: Independent domain (`id`, `domain` lowercase unique, `verified` boolean, `siteId`).
- `Page`: Stores Puck JSON payload (`id`, `slug`, `title`, `puckData` Json, `published` boolean, `siteId`).
- `User`: Account (`id`, `email` lowercase unique, `passwordHash` `scrypt$salt$hash`, `role` `ADMIN` | `CLIENT`, `mustChangePassword`, `sessionVersion` Int (bump to revoke all session cookies), `sites` `Site[]`).
- `RateLimit`: Fixed-window throttle counters (`key` = `<scope>:<sha256>` primary key, `count`, `resetAt` indexed). Written only via raw SQL in `src/lib/rate-limit.ts`.
- `Lead`: B2B prospects discovered by the admin scraper (`id`, `companyName`, `category`, `city`, `websiteUrl`, `email`, `phone`, `hasHttps`, `isMobileFriendly`, `techScore`, `auditNotes`, `status`, `createdAt`).
- `ContactMessage`: Public `ContactForm` submission (`id`, `siteId` FK to `Site` with `onDelete: Cascade`, `senderName`, `senderEmail` lowercase, `phone?`, `message`, `sourcePath`, `createdAt`; `@@index([siteId, createdAt])`).

## Routing Flow
1. Incoming request hits `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`).
2. Clean `host` header (strip port).
3. If `host === "localhost"` (any port) or `host === process.env.NEXT_PUBLIC_APP_DOMAIN`: allow normal App Router access (`/editor/[siteId]`, `/admin/scraper`, `/dashboard`).
4. Otherwise: `NextResponse.rewrite` to `/_sites/${host}${pathname}`.
5. The route folder is `src/app/%5Fsites/` — a plain `_sites` folder is a private (non-routable) folder in the App Router.
6. The proxy matcher skips paths containing a dot, so `/%5Fsites/<domain>/...` (always dotted) never passes through the proxy. The site page therefore renders only when the cleaned `host` header equals the `[domain]` param; direct access on the app domain (where the admin cookie lives) returns 404.
- Host helpers live in `src/lib/hosts.ts`: `cleanHost()` (lowercase, strip port) and `isReservedDomain()`.

## Restaurant Demo Sites (`npm run seed:restaurants`)
- `prisma/seed-restaurants.ts` upserts 5 admin-owned demo sites from `prisma/restaurants/*.ts` (fixed ids `demo-resto-*`, domains `<slug>.localhost`, 4 published pages each: `/`, `/carte`, `/histoire`, `/contact`, one theme preset and one `motion` preset each, both in the Puck root props). Run `prisma/seed.ts` first (needs the admin user). Re-running overwrites those pages (editor changes to them are lost).
- `*.localhost` resolves to 127.0.0.1 in Chrome/Playwright with no hosts file: open `http://kuro-izakaya.localhost:3000/`.
- Published pages are cached (`cacheLife("max")`) until the editor publishes them: restart `next dev` after re-seeding.
- `prisma/restaurants/restaurants.test.ts` checks the structure; `CHECK_IMAGES=1` also HEAD-checks every Unsplash URL.
- Site pages set `title: { absolute }` so client sites never inherit the SaaS `%s · Socle` title template.

## Template Previews (`/demo/[site]/[[...slug]]`)
- Public, read-only previews of the 5 restaurant demos on the app domain (works in production with no seeding), linked from the landing `#modeles` section. `site` = demo domain without `.localhost` (`demoSiteKey()`), slug = one of the 4 seeded pages.
- Rendered from the in-repo seed data (`prisma/restaurants`) via `src/lib/demo.ts`, never from the DB: the app domain holds the admin cookie, so it must not render client-editable Puck content. Editor changes to `demo-resto-*` sites therefore don't show here.
- `demoData()` rewrites every same-site `href`/`*Href` ("/x", not "//x") under `/demo/<site>` and sets `ContactForm.preview` (submit disabled, "Aperçu : formulaire désactivé."; `/api/contact` would answer `no-site` there anyway). Metadata: `title: { absolute: "… (démo)" }`, `robots: noindex, nofollow`.
- Unknown site/page -> `notFound()`. With `cacheComponents` this streams the not-found UI with HTTP 200 (soft 404, same as `/_sites`); `dynamicParams = false` is not allowed.

## Editor Pages
- `/editor/[siteId]?slug=/carte` edits any page; `editorSlug()` (`src/app/editor/[siteId]/slug.ts`) accepts only `/` or lowercase `/seg/seg` (else `/`), and `savePageAction` rejects any slug it would not produce. `/dashboard` links every page of multi-page sites.

## Custom Domain Claims
- `addDomainAction` refuses the app domain and every subdomain of it (`isReservedDomain(domain, NEXT_PUBLIC_APP_DOMAIN)`), and maps the unique-constraint violation (`P2002`, including concurrent claims) to "already connected".
- `CustomDomain.verified` is not enforced yet: DNS-TXT ownership verification is deferred, so first-come claims of third-party domains are still possible.

## Contact Submissions (`POST /api/contact`)
- The `ContactForm` block renders `ContactFormFields` (client component), which POSTs JSON `{ name, email, phone?, message, website, sourcePath }` to `/api/contact` on the site's own domain. The proxy matcher skips `/api`, so the request is not rewritten.
- `siteId` is never sent by the client: `submitContact()` (`src/lib/contact-messages.ts`) resolves it from `cleanHost(host)` -> `CustomDomain.domain`. No match (app domain, editor preview, unknown host) -> `404 no-site`. Unverified domains are accepted, like site pages.
- Order: honeypot -> site lookup -> validation -> rate limit -> insert. Responses are `{ ok: true }` or `{ ok: false, error: "invalid" | "no-site" | "rate" | "server" }` (400 / 404 / 429 / 500). Errors are logged server-side only; the block maps codes to French messages.
- Honeypot: a hidden `website` field. When filled, the endpoint returns a synthetic `200 { ok: true }` without touching the DB or rate-limit buckets.
- Validation (`parseContact()` in `src/lib/contact.ts`, dependency-free so the client can share `CONTACT_LIMITS`): fields trimmed, name 1-100, email <= 254 + `EMAIL_RE`, phone optional <= 30 `[0-9+().\s-]`, message 1-5000, `sourcePath` must be a relative path <= 200 else `/`. Bodies over 16 KB (`MAX_BODY`) or non-JSON -> `invalid`.
- Rate limits (`contactChecks()` in `src/lib/rate-limit.ts`): `contact:site-email` 3 / 1 h, `contact:site` 200 / 1 h, `contact:ip` 5 / 10 min (skipped when `clientIp()` is `null`). The site bucket protects the DB from rotating-IP floods but lets a determined attacker block one site's form for an hour.
- Inbox: `/dashboard/sites/[siteId]/messages` calls `requireSiteAccess(siteId)` (404 for non-owners), then `listContactMessages(siteId)` (latest 200, newest first). Content renders as escaped JSX text only (no `dangerouslySetInnerHTML`). Linked from `/dashboard` as "Messages".

## Client Editor Permissions (Restricted Drag & Drop)
- Clients do NOT have unrestricted structural control over the page.
- Locking rules in Puck (`permissions` prop on `<Puck />` and per-component config):
  - Structural blocks (`Navbar`, `Footer`) have `permissions: { delete: false, drag: false, duplicate: false }` so clients can edit their text/links but never delete or move them out of place.
  - Content sections (`Hero`, `Features`, `Pricing`, etc.) allow `drag: true`, `delete: true`, `edit: true`, while restricting `insert` strictly to an allowlist of client-approved block categories (hiding internal/admin-only blocks).
  - Global `permissions` on `<Puck />` enforce role-based capabilities (`canInsert`, `canDelete`, `canReorder`) passed from the server based on the client's plan/role.

## Site Access Control
- `canAccessSite(session, ownerId)` in `src/lib/auth.ts`: `ADMIN` reaches every site; `CLIENT` only sites where `site.ownerId === session.uid` (unowned sites are admin-only).
- `requireSiteAccess(siteId)` in `src/lib/authorization.ts`: requires a logged-in user, loads the site, and calls `notFound()` when it is missing or not allowed (never reveals existence). Use it in every `/editor/[siteId]` and `/dashboard/sites/[siteId]/*` page and server action.
- It lives in `authorization.ts` with the other DB-backed guards (`getCurrentSession`, `requireUser`, `requireAdmin`) so `src/proxy.ts` (which imports `auth.ts`) never bundles Prisma.
- Owners are assigned by admins in `/admin/clients` (`assignSiteOwnerAction`).
