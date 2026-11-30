# Database & Routing Architecture

## Prisma 7 Configuration
- Connection URLs (`DATABASE_URL`, `DIRECT_URL`) are configured in `prisma.config.ts` and `.env`.
- Do NOT put `url = env(...)` inside `datasource db` in `prisma/schema.prisma` (Prisma 7 standard).

## Core Models
- Fields live in `prisma/schema.prisma`. Non-obvious: `Site.ownerId` null = admin-only site; `User.sessionVersion` bump revokes all session cookies; `RateLimit` is written only via raw SQL in `src/lib/rate-limit.ts` (buckets: `auth-and-landing.md`, contact ones in `demo-and-contact.md`); `Site.isTemplate` = seeded demo, admin-owned; `Site.sourceSiteId` = clone lineage only; `CustomDomain.domain` and emails are stored lowercase.

## Routing Flow
1. Incoming request hits `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`).
2. Clean `host` header (strip port).
3. If `host === "localhost"` (any port) or `host === process.env.NEXT_PUBLIC_APP_DOMAIN`: allow normal App Router access (`/editor/[siteId]`, `/admin/sites`, `/dashboard`).
4. Otherwise: `NextResponse.rewrite` to `/_sites/${host}${pathname}`.
5. The route folder is `src/app/%5Fsites/` — a plain `_sites` folder is a private (non-routable) folder in the App Router.
6. The proxy matcher skips `/api`, `_next/static`, `_next/image` and paths containing a dot, so `/%5Fsites/<domain>/...` (always dotted) never passes through the proxy. The site page therefore renders only when the cleaned `host` header equals the `[domain]` param; direct access on the app domain (where the admin cookie lives) returns 404.
- Host helpers live in `src/lib/hosts.ts`: `cleanHost()` (lowercase, strip port) and `isReservedDomain()`.

## Editor Pages
- `/editor/[siteId]?slug=/carte` edits any page; `editorSlug()` (`src/app/editor/[siteId]/slug.ts`) accepts only `/` or lowercase `/seg/seg` (else `/`), and `savePage` rejects any slug it would not produce. The client's `/dashboard` and the admin catalog link every page of a site (`PageLinks`).
- Page switcher: the bar above Puck's header (`overrides.header` in `EditorClient.tsx`) links every page of the site (`editorPages`: stored slugs plus the open one, home first) and the role's landing view. Loading and saving live in `src/app/editor/[siteId]/pages.ts` (`server-only`, callers run `requireSiteAccess` first): `savePage` writes the one `(siteId, slug)` row, and publishing is the only save (no drafts).
- Unsaved edits (content differs from the last publish; kept in refs so a keystroke never re-renders Puck, compared as JSON because Puck's `onChange` also fires when nothing changed): a switcher link never prompts. It keeps the edits in `sessionStorage` (`draft:<siteId>:<slug>`, this tab only, nothing written to the DB) and the page restores them when reopened, unless its stored version changed since. Leaving the editor, reloading or closing the tab gets the browser's `beforeunload` warning. A page restored from bfcache reloads.
- Dashboard links to the editor and the links of its bar are plain `<a>` (document navigations), never `<Link>`: under `cacheComponents` a soft navigation keeps the previous editor hidden (Activity) and Puck finds its canvas by the document-wide id `#preview-frame`; `beforeunload` also only sees document navigations (checked in `slug.test.ts`). Puck overrides are module-level components reading the `Editor` context (a new identity would remount the header).
- Live check (app on :3100): `npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts`.

## Dashboards (`src/components/app/`, 2026-11-30)
- Landing views come from `homePath(role)` (`src/lib/auth.ts`): admins land on the catalog (`/admin/sites`), clients on `/dashboard`. Used after login, after a password change and by the logo. `/admin` has no page: the proxy answers it (a real 307, after its cookie gates; tested in `auth.test.ts`). `/dashboard` sends an admin to the catalog from the page, never from the proxy: the cookie's role can be stale and `requireAdmin()` sends a demoted admin back to `/dashboard` (loop).
- `AppShell` is the frame of every dashboard page (landing header, container, cobalt h1 + mono tail, per-role nav, site links). It is not a guard: each page calls `requireUser` / `requireAdmin` / `requireSiteAccess` and passes `session.role`.
- Visual system = the landing's (`landing/ui.tsx`): square corners, 1 px foreground rules, mono lowercase chips, cobalt for the h1 and status marks only. `components/ui/*` (button, badge, input, table, textarea) carry that look; tables stack below `md`, nothing scrolls sideways.

## Custom Domain Claims
- `addDomainAction` refuses the app domain and every subdomain of it (`isReservedDomain(domain, NEXT_PUBLIC_APP_DOMAIN)`), and maps the unique-constraint violation (`P2002`, including concurrent claims) to "already connected".
- `CustomDomain.verified` is not enforced yet: DNS-TXT ownership verification is deferred, so first-come claims of third-party domains are still possible.

## Site Access Control
- `canAccessSite(session, ownerId)` in `src/lib/auth.ts`: `ADMIN` reaches every site; `CLIENT` only sites where `site.ownerId === session.uid` (unowned sites are admin-only).
- `requireSiteAccess(siteId)` in `src/lib/authorization.ts`: requires a logged-in user, loads the site, and calls `notFound()` when it is missing or not allowed (never reveals existence). Use it in every `/editor/[siteId]` and `/dashboard/sites/[siteId]/*` page and server action.
- It lives in `authorization.ts` with the other DB-backed guards (`getCurrentSession`, `requireUser`, `requireAdmin`) so `auth.ts` (imported by `src/proxy.ts`) stays Prisma-free. The proxy's only DB call is the `/preview/*` check (below).
- Owners are assigned by admins in `/admin/clients` or `/admin/sites` (`assignSiteOwnerAction`). A template (`Site.isTemplate`) only takes an admin owner (`assignableOwner` in `src/lib/site-admin.ts`): a client owner could edit the demo every clone starts from.

## Shareable Previews (`/preview/[token]/[[...slug]]`)
- `Site.previewToken` (32 random bytes base64url, unique) + `previewExpiresAt` (30 days, `PREVIEW_DAYS`). "Partager / Envoyer la preview" in the catalog issues, regenerates (old link dies) or revokes it, copies the link and a French e-mail draft (`previewMessage`: copy button + `mailto:`, login instructions when the owner is a client, never a password). No mail provider: sending stays in the admin's own mailbox.
- Real HTTP 404 (2026-11-27): under `cacheComponents` the page's prerendered shell flushes a `200` before its `notFound()` runs (`connection()` / `instant = false` don't help), so `src/proxy.ts` runs `findPreviewPage` for `/preview/<token>/<slug>` on the app domain and rewrites a miss (junk, unknown page, expired, regenerated, revoked) to `/preview`, which has no route. The page keeps its own `notFound()` as a fallback (e.g. dotted paths the matcher skips). Tested through `proxy()` in `site-admin.test.ts`.
- The route renders any page of the site, published or not, read-only via `previewContent()` (shared with `/demo`: links moved under `/preview/<token>`, `ContactForm.preview`). Never cached (`connection()`), so a revoked/expired token 404s on the next request; `noindex`, `referrer: no-referrer`.
- Deliberate exception to "the app domain never renders client-editable Puck content" (`demo-and-contact.md`): it is the same exposure as the editor canvas, which already renders client JSON for admins on this domain; React escapes text and neutralises `javascript:` URLs (hostile payloads in `editing.test.ts`). Revisit if blocks ever render raw HTML.

Editor permissions (locked layout, save gates): `editor-permissions.md`. Admin catalog and cloning: `admin-catalog.md`. Both load with the matching files.
