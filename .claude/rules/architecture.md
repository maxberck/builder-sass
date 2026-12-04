# Database & Routing Architecture

## Prisma 7 Configuration
- Connection URLs (`DATABASE_URL`, `DIRECT_URL`) are configured in `prisma.config.ts` and `.env`.
- Do NOT put `url = env(...)` inside `datasource db` in `prisma/schema.prisma` (Prisma 7 standard).
- PostgREST lockdown (2026-12-02, local dev DB): `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;` then `ENABLE ROW LEVEL SECURITY` with no policy on every `public` table (9 since `SiteProposal`, 2026-12-03): Supabase's REST API reads nothing, and Prisma is unaffected (`postgres` owns them and has `BYPASSRLS`). Not in `schema.prisma`: a table added by `db push` gets RLS off and, through `postgres`'s default privileges, `anon`/`authenticated` grants. After every `db push` and on every remote/Supabase database: `npx tsx --env-file=.env scripts/db-lockdown.ts` (applies it to every table), then `... --check` (`pg_class.relrowsecurity` + `information_schema.role_table_grants`; exit 1 on any gap, prints `OK: <n> tables, RLS on, 0 grants anon/authenticated`).

## Core Models
- Fields live in `prisma/schema.prisma`. Non-obvious: `Site.ownerId` null = admin-only site; `User.sessionVersion` bump revokes all session cookies; `User` MFA columns (`totpSecretEnc`, `totpPendingEnc`, `totpEnabledAt`, `totpLastStep`, `mfaBackupCodes`, `mfaChallengeHash`, `mfaChallengeExpiresAt`) hold admin TOTP state (`auth-and-landing.md`); `RateLimit` is written only via raw SQL in `src/lib/rate-limit.ts` (buckets: `auth-and-landing.md`, contact ones in `demo-and-contact.md`); `Site.isTemplate` = seeded demo, admin-owned; `Site.sourceSiteId` = clone lineage only; `CustomDomain.domain` and emails are stored lowercase; `User.firstName` / `lastName` default `""` (`cleanName` in `src/lib/people.ts`, shown via `displayName`, else the e-mail); `SiteProposal` (one row per site) = admin edits awaiting the client (Proposals below).
- `Media` (uploaded photos, `bytes` in Postgres): `id` = 32 random bytes base64url; `siteId` is `SetNull` so clones keep the source's photos; served by `/api/media/<id>.<ext>`. Upload: `POST /api/media` (session + same origin, 3 MB, 100 MB quota per site, `mediaChecks` rate limits, JPEG Exif stripped server-side); the editor panel also resizes to WebP in the browser (`ImagePanel.tsx`, `editor-permissions.md`).

## Routing Flow
1. Incoming request hits `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`).
2. Clean `host` header (strip port).
3. If `host === "localhost"` (any port) or `host === process.env.NEXT_PUBLIC_APP_DOMAIN`: allow normal App Router access (`/editor/[siteId]`, `/admin/sites`, `/dashboard`).
4. On the app domain, `/mfa/*` (verify, setup) without a valid `mfa_challenge` cookie (`decodeChallenge`, Prisma-free) goes to `/login`. `/mfa/setup`'s in-page session branch only serves the same-request re-render after confirm (backup codes, no secret). `/change-password` accepts a session or a challenge.
5. Otherwise: `NextResponse.rewrite` to `/_sites/${host}${pathname}`.
6. The route folder is `src/app/%5Fsites/` — a plain `_sites` folder is a private (non-routable) folder in the App Router.
7. The proxy matcher skips `/api`, `_next/static`, `_next/image` and paths containing a dot, so `/%5Fsites/<domain>/...` (always dotted) never passes through the proxy. The site page therefore renders only when the cleaned `host` header equals the `[domain]` param; direct access on the app domain (where the admin cookie lives) returns 404.
- Host helpers live in `src/lib/hosts.ts`: `cleanHost()` (lowercase, strip port), `isReservedDomain()` and `isValidHost()` (`DOMAIN_RE`). Step 5 only rewrites a valid bare domain, else `/preview` (404): a `Host` like `x/../../editor/<id>` would otherwise be normalised out of `/_sites` past the proxy's gate (tested through `proxy()` in `site-admin.test.ts`).

## Custom Domain Claims
- `addDomainAction` refuses the app domain and every subdomain of it (`isReservedDomain(domain, NEXT_PUBLIC_APP_DOMAIN)`), and maps the unique-constraint violation (`P2002`, including concurrent claims) to "already connected".
- Adding or removing a domain calls `updateTag(sitePageTag(domain, slug))` for every page of the site (`refreshDomain` in the domains actions): public pages are cached per domain with `cacheLife("max")`, so a removed domain kept serving the site, a domain moved to another site served the previous one, and a page cached as missing before the claim stayed missing (step in `security.e2e.ts`).
- `CustomDomain.verified` is not enforced yet: DNS-TXT ownership verification is deferred, so first-come claims of third-party domains are still possible.

## Site Access Control
- `canAccessSite(session, ownerId)` in `src/lib/auth.ts`: `ADMIN` reaches every site; `CLIENT` only sites where `site.ownerId === session.uid` (unowned sites are admin-only).
- `requireSiteAccess(siteId)` in `src/lib/authorization.ts`: requires a logged-in user, loads the site, and calls `notFound()` when it is missing or not allowed (never reveals existence). Use it in every `/editor/[siteId]` and `/dashboard/sites/[siteId]/*` page and server action.
- It lives in `authorization.ts` with the other DB-backed guards (`getCurrentSession`, `requireUser`, `requireAdmin`) so `auth.ts` (imported by `src/proxy.ts`) stays Prisma-free. The proxy's only DB calls are `findPreviewPage` (below) and `hidesSite`, both in `site-admin.ts` (`authorization.ts` imports `next/navigation`, which the tsx tests that load the proxy can't).
- Real HTTP 404 (2026-12-02): a production build sends the prerendered `200` shell before `requireSiteAccess()` runs (nothing leaks, but the status is wrong; `next dev` has no shell and hides it). The proxy therefore runs `hidesSite(session, siteId)` on `/editor/<id>` and `/dashboard/sites/<id>/*` (id decoded; `sessionVersion` and role read from the DB) and rewrites a refusal to `/preview` (no route). It is not a guard: pages and actions keep `requireSiteAccess`, and a revoked session or forced password change is left to the page's redirect (in production, a client-side redirect after the `200` shell). Ids containing a dot skip the matcher and get a soft 404 (no site id has one). Tested through `proxy()` in `site-admin.test.ts`.
- `hidesSite` returns false for an admin without `totpEnabledAt` (no session yet: the page redirects to `/login`).
- Owners are assigned by admins in `/admin/clients` (`assignSiteOwnerAction`) or while duplicating in `/admin/sites`. A template (`Site.isTemplate`) only takes an admin owner (`assignableOwner` in `src/lib/site-admin.ts`): a client owner could edit the demo every clone starts from.

## Moved to path-scoped rules
- Editor pages, switcher, unsaved drafts: `editor-pages.md`. Dashboards, visual system, site images: `dashboards.md`. Shareable previews and admin proposals: `previews-and-proposals.md`.

Editor permissions (locked layout, save gates): `editor-permissions.md`. Admin catalog and cloning: `admin-catalog.md`. Both load with the matching files.
