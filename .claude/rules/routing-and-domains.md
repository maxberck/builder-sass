---
paths:
  - "src/proxy.ts"
  - "src/lib/hosts.ts"
  - "src/lib/site-admin.ts"
  - "src/app/%5Fsites/**"
  - "src/app/dashboard/sites/*/domains/**"
---

# Routing & Custom Domains

Split from `architecture.md` (models and site access stay there).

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
- Ownership (2026-12-16): only a `verified` domain serves its site (public page query and `submitContact`). Proof = TXT `_socle-verification.<domain>` = `domainToken(siteId, domain)` (`src/lib/domain-verify.ts`: sha256 of site + domain, no secret, stable across re-claims), checked by `verifyDomainAction` (« Vérifier » on the domains page), which then refreshes the cached pages. An unverified claim is taken over by another site's claim (`addDomainAction` deletes it in the same transaction), so a squatter cannot block the owner; a verified one answers « déjà relié ». Seeded demo domains are `verified: true` (no DNS for `.localhost`); e2e suites set it in the DB.
