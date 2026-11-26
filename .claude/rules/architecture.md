# Database & Routing Architecture

## Prisma 7 Configuration
- Connection URLs (`DATABASE_URL`, `DIRECT_URL`) are configured in `prisma.config.ts` and `.env`.
- Do NOT put `url = env(...)` inside `datasource db` in `prisma/schema.prisma` (Prisma 7 standard).

## Core Models
- Fields live in `prisma/schema.prisma`. Non-obvious: `Site.ownerId` null = admin-only site; `User.sessionVersion` bump revokes all session cookies; `RateLimit` is written only via raw SQL in `src/lib/rate-limit.ts`; `CustomDomain.domain` and emails are stored lowercase.

## Routing Flow
1. Incoming request hits `src/proxy.ts` (Next 16 renamed `middleware.ts` → `proxy.ts`).
2. Clean `host` header (strip port).
3. If `host === "localhost"` (any port) or `host === process.env.NEXT_PUBLIC_APP_DOMAIN`: allow normal App Router access (`/editor/[siteId]`, `/admin/scraper`, `/dashboard`).
4. Otherwise: `NextResponse.rewrite` to `/_sites/${host}${pathname}`.
5. The route folder is `src/app/%5Fsites/` — a plain `_sites` folder is a private (non-routable) folder in the App Router.
6. The proxy matcher skips paths containing a dot, so `/%5Fsites/<domain>/...` (always dotted) never passes through the proxy. The site page therefore renders only when the cleaned `host` header equals the `[domain]` param; direct access on the app domain (where the admin cookie lives) returns 404.
- Host helpers live in `src/lib/hosts.ts`: `cleanHost()` (lowercase, strip port) and `isReservedDomain()`.

## Editor Pages
- `/editor/[siteId]?slug=/carte` edits any page; `editorSlug()` (`src/app/editor/[siteId]/slug.ts`) accepts only `/` or lowercase `/seg/seg` (else `/`), and `savePageAction` rejects any slug it would not produce. `/dashboard` links every page of multi-page sites.

## Custom Domain Claims
- `addDomainAction` refuses the app domain and every subdomain of it (`isReservedDomain(domain, NEXT_PUBLIC_APP_DOMAIN)`), and maps the unique-constraint violation (`P2002`, including concurrent claims) to "already connected".
- `CustomDomain.verified` is not enforced yet: DNS-TXT ownership verification is deferred, so first-come claims of third-party domains are still possible.

## Client Editor Permissions (Locked Layout, 2026-11-26)
- Section order is locked for every role: `LOCKED_LAYOUT` in `src/app/editor/[siteId]/slug.ts` turns off Puck `insert` / `duplicate` / `delete` / `drag` (`puckPermissions`); no move up/down controls. The component drawer is replaced by a "locked" notice. No block config may set a structural permission to `true` (`editing.test.ts`).
- Server gate: `savePageAction` rejects any save whose `content` is not the stored blocks (`type` + `id`) in the same order, or that adds `zones` (`sameStructure`; a page with no saved blocks compares to `BLANK_PAGE`, which the editor page also pre-places).
- Content stays editable: every sidebar field, Puck's inline `contentEditable: true` on text/textarea fields (plaintext-only paste, keys kept inside the field; such a prop becomes a React node in the editor, so the block must only render it, never use it as a string), and the opt-in item controls in `src/components/puck-blocks/editing.tsx` (`ItemActions`: add/remove an array item through one Puck `replace` dispatch, so undo/redo work; registered with `registerOverlayPortal` so clicks pass Puck's overlay). Render `ItemActions` only when `puck?.isEditing && id` (never pass Puck's `puck` object to it). Opted in so far: `Menu` (dishes, heading, intro, dish name/description/price, footnote).
- Public renders of the 25 demos contain no editor control or inline-edit markup (`editing.test.ts`).

## Site Access Control
- `canAccessSite(session, ownerId)` in `src/lib/auth.ts`: `ADMIN` reaches every site; `CLIENT` only sites where `site.ownerId === session.uid` (unowned sites are admin-only).
- `requireSiteAccess(siteId)` in `src/lib/authorization.ts`: requires a logged-in user, loads the site, and calls `notFound()` when it is missing or not allowed (never reveals existence). Use it in every `/editor/[siteId]` and `/dashboard/sites/[siteId]/*` page and server action.
- It lives in `authorization.ts` with the other DB-backed guards (`getCurrentSession`, `requireUser`, `requireAdmin`) so `src/proxy.ts` (which imports `auth.ts`) never bundles Prisma.
- Owners are assigned by admins in `/admin/clients` (`assignSiteOwnerAction`).
