---
paths:
  - "src/app/admin/sites/**"
  - "src/app/admin/clients/**"
  - "src/components/admin/**"
  - "src/components/app/Modal.tsx"
  - "e2e/catalog.e2e.ts"
  - "src/lib/catalog*"
  - "src/lib/site-admin*"
---

## Admin Site Catalog (`/admin/sites`, 2026-11-27)
- Default admin landing view and the only admin list of all sites (`architecture.md`, Dashboards): an expanded card links every page in the editor and the messages. Nine most used tags shown, the rest behind « Tous les tags ».
- Lists every site (templates first) as cards: site image (`SitePreview`, `architecture.md`; no page JSON reaches the page), tags, lineage (`sourceSiteId`, « Copié de … », expanded). No owner and no domain on a card; owners change on the account page `/admin/clients/[userId]`, the search still matches the owner's e-mail. Search + tag + kind filters run client-side (`filterSites` in `src/lib/catalog.ts`: case- and accent-insensitive, every selected tag must match).
- `Site.tags` (`String[]`, `normalizeTags`: trimmed, deduped case-insensitively, max 12 × 32 chars). The 65 demos get `DEMO_TAGS` (`prisma/restaurants/tags.ts`) only while their list is empty, so re-tagging survives `npm run seed:restaurants`; the seed also sets `isTemplate: true`. So a style renamed in `DEMO_TAGS` never reaches a tagged row: align it once per database with a compare-and-set (`updateMany` where `tags: { equals: <previous seed list> }`), which skips admin-edited rows. Clones keep the tags they were copied with.
- `cloneSiteForClientAction` -> `cloneSite()` (`src/lib/site-admin.ts`): one `$transaction` that reads the source and creates a new site with its tags + every page (`puckData` deep-copied: root theme/motion, navbar, footer), owner none / existing user / new CLIENT (`mustChangePassword: true`, P2002 -> "Un compte existe déjà"). Never copies domains, contact messages or the preview token. The source is only read (`site-admin.test.ts` compares its full row, pages, domains and messages before/after editing, re-tagging and deleting a clone). No slug: sites are addressed by id and their custom domains (no subdomains); the client connects a domain later on the domains page. An unassigned copy is transferred later with the owner select of `/admin/clients`.
- Every export of `src/app/admin/{sites,clients}/actions.ts` starts with `await requireAdmin()` (clients: or `const session = await requireAdmin();`; static check in `catalog.test.ts`); site-admin logic is `server-only` and not an action module.

## Accounts Board (`/admin/clients`, 2026-12-03)
- List of every account (clients and admins): create form (names, e-mail, temporary password, role), search on name and e-mail (`matchesText` in `src/lib/catalog.ts`, shared with `filterSites`) and a role filter, client-side. A row links to `/admin/clients/[userId]`.
- Account page: identity form (names, e-mail, role; rules in `auth-and-landing.md`), dates, account and MFA status, then each linked site (`SitePreview`, domains, published pages, proposal status, name and `createdAt` form via `updateSiteMeta`, editor link, « Délier »), then « Lier un site » (templates are offered to admins only, `assignableOwner`). Logic in `src/lib/accounts.ts` (`server-only`), tested by `accounts.test.ts`.

## Bento Layout (`SitesCatalog.tsx`, 2026-12-01)
- 1 / 2 (`md`) / 3 (`xl`) columns, `grid-flow-dense`, 28 px radius, soft shadow. On 3 columns ten cards fill four rows (the 1st and 7th are two columns wide). An expanded card takes a full row and its group's wide cards shrink to one column: still 12 cells, so the other groups keep their place. Change `GROUP`, the wide indexes and the spans together.
- One expanded card at a time (local state). The title `<button aria-expanded>` covers the card with `after:inset-0`; every inner control needs `relative z-10` (in all `pills.ts` controls) or the card swallows its click. Don't add `relative` between the title and the `<li>`.
- framer-motion `layout`; `layoutDependency` limits measuring to arrangement changes; `MotionConfig reducedMotion="user"`. Radius and shadow are inline styles so the scale doesn't distort them. The expanded card is scrolled into view (offsets, not rects: they ignore the running transform).
- Full-radius pills in `src/components/ui/pills.ts` (shared by every dashboard: `architecture.md`): site kinds = `segments`, `pillPrimary` « Dupliquer pour un client », `pillOutline` « Partager » beside it at every width, `pillSecondary` « Modifier » (plain `<a>` to the editor's home page), `pillFilter` (`aria-pressed`), `pillLink`, `microPill` (read-only tags). Card actions carry the site name as `sr-only`.
- Live check (app on :3100): `npx tsx --conditions=react-server --env-file=.env e2e/catalog.e2e.ts` (`SHOTS=<folder>` for screenshots).

## Deferred: Domains in the Catalog
- `src/components/admin/catalog-domain-deferred.tsx` (domain pills, link to the domains page, search match): available for future client features, intentionally unused right now; `catalog.test.ts` fails if something imports it. How to wire it back is in its header. Only the catalog dropped domains: `/dashboard/sites/[siteId]/domains`, its actions and the routing are live.
