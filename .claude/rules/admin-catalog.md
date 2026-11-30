---
paths:
  - "src/app/admin/sites/**"
  - "src/app/admin/clients/**"
  - "src/lib/catalog*"
  - "src/lib/site-admin*"
---

## Admin Site Catalog (`/admin/sites`, 2026-11-27)
- Default admin landing view and the only admin list of all sites (`architecture.md`, Dashboards): each card also links every page in the editor, the domains and the messages. Nine most used tags shown, the rest behind « Tous les tags ».
- Lists every site (templates first) as cards: home-page thumbnail (`firstImage`, only the URL leaves the server), tags, owner, lineage (`sourceSiteId`, "copié de …"). Search + tag + kind filters run client-side (`filterSites` in `src/lib/catalog.ts`: case- and accent-insensitive, every selected tag must match).
- `Site.tags` (`String[]`, `normalizeTags`: trimmed, deduped case-insensitively, max 12 × 32 chars). The 65 demos get `DEMO_TAGS` (`prisma/restaurants/tags.ts`) only while their list is empty, so re-tagging survives `npm run seed:restaurants`; the seed also sets `isTemplate: true`. So a style renamed in `DEMO_TAGS` never reaches a tagged row: align it once per database with a compare-and-set (`updateMany` where `tags: { equals: <previous seed list> }`), which skips admin-edited rows. Clones keep the tags they were copied with.
- `cloneSiteForClientAction` -> `cloneSite()` (`src/lib/site-admin.ts`): one `$transaction` that reads the source and creates a new site with its tags + every page (`puckData` deep-copied: root theme/motion, navbar, footer), owner none / existing user / new CLIENT (`mustChangePassword: true`, P2002 -> "Un compte existe déjà"). Never copies domains, contact messages or the preview token. The source is only read (`site-admin.test.ts` compares its full row, pages, domains and messages before/after editing, re-tagging and deleting a clone). No slug: sites are addressed by id and their custom domains (no subdomains); the client connects a domain later on the domains page. An unassigned copy is transferred later with the owner select.
- Every export of `src/app/admin/{sites,clients}/actions.ts` starts with `await requireAdmin()` (static check in `catalog.test.ts`); site-admin logic is `server-only` and not an action module.
