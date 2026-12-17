---
paths:
- "src/config/puck.config.tsx"
- "src/app/editor/**"
- "src/app/%5Fsites/**"
- "prisma/restaurants/**"
- "prisma/seed*.ts"
- "src/lib/puck-builder*"
---

# Puck Page Data Contract

What a stored page is, what the server refuses, how to write pages from code. Block authoring: skill `puck-component-creation` and `puck-block-invariants.md`; inline editing and the locked layout: `editor-permissions.md`; tokens and variants: `components-astryx.md`.

## Package
`@measured/puck` 0.20.2 (`@measured/puck/rsc` for `Render`), not `@puckeditor/core`.

## Stored shape (`Page.puckData`, typed `PuckData` in `puck.config.tsx`)
- One `Page` row per `(siteId, slug)`; slug `/` or lowercase `/seg/seg` (`editorSlug`). The public route renders only `published: true` rows of a site owning the host's domain, cached per `sitePageTag(domain, slug)`.
- `root.props`: `title`, `description` (SEO), `theme` (key of `THEMES`), `motion` (`MOTIONS`), `ornaments` (`full` | `none`).
- `content`: `{ type, props: { id, ...props } }[]`. `type` = key of `puckConfig.components`; `id` unique in the page, stable (seed: `<prefix>-<type>-<n>`, `blocks()` in `prisma/restaurants/kit.ts`). Navbar first, Footer last. One `h1` per page (`components-astryx.md` item 9). `zones` absent or `{}`: slots (`Band.content`, `Grid.items`, `Switcher.items`, `Split.main` / `Split.aside`) live in the block's `props` as arrays of the same `{ type, props: { id } }` nodes, ids `<parentId>-<slot>-<j>`, never in `zones`.
- Unknown `variant` / `layout` / `tone` / `theme` / `motion` silently fall back to the first allowed value (`pickVariant`, `themeStyle`): a typo renders, it does not fail. Missing props are each block's `render` fallbacks; start generated props from the block's `defaultProps`.

## Server gate (`savePage`, `src/app/editor/[siteId]/pages.ts`)
Runs after `requireSiteAccess`. Throws on: non-canonical slug, `content` not an array, a link/image prop outside its allow-list, or any other string starting with `javascript:`, `vbscript:` or non-image `data:` (`unsafeUrl`), and any `content` whose `type` + `id` sequence differs from the stored one or non-empty `zones` (`sameStructure`). `validateSlotTree` (`src/lib/slot-tree.ts`, grammar in `src/config/slots.ts`) runs on every path (`savePage`, `proposals.ts`, `validatePage`, `scripts/check-stored-pages.ts`): `allow` lists and min/max per slot, of the composition blocks only `Band` may sit at the root, and only between a first `Navbar` and a last `Footer` (never first or last), no `__proto__` / `constructor` / `prototype` key, `Object.keys` / `Object.hasOwn` reads. Limits: `MAX_SLOT_DEPTH = 2`, `MAX_PAGE_NODES = 120` (Navbar and Footer included), `MAX_JSON_DEPTH = 32`, `MAX_ID_LENGTH = 100`. There is no per-prop validation: types, required fields and sizes are the blocks' problem, except link and image props, checked by key name (`unsafeUrl` allow-list, `editor-permissions.md`). Images: `https:` or a site path.

## Writing pages from code (seed, import, generator)
- `savePageAction` cannot create structure: a page with no row compares to `BLANK_PAGE` (`Navbar-initial`, `Footer-initial`). Generated sites are written with Prisma, as `prisma/seed-restaurants.ts` does (`Page` upsert with `published: true`, lowercase `CustomDomain`), then `updateTag(sitePageTag(domain, slug))` or a `next dev` restart, else the cache serves the old page.
- `src/lib/puck-builder.ts`: `buildPage` / `buildSite` (block `defaultProps` + overrides, ids, Navbar/Footer placement, valid `theme`/`motion`) and `validatePage` (the checks above plus unknown type and duplicate id) before writing; tested in `puck-builder.test.ts`.
- `buildPage` takes nested specs (`["Band", { content: [["Grid", { items: [["Media", {}], ["Prose", {}]] }]] }]`). Live editor fixture for slots: `scripts/slot-fixture.ts --site <id>` (writes `/composition` on an admin site without domain, refuses templates and a `prod` host; `--delete` removes it after the test) then `e2e/slots.e2e.ts` (`SLOT_SITE=<id> npx tsx --conditions=react-server --env-file=.env e2e/slots.e2e.ts`, app on :3100).
- Typed source in `prisma/restaurants/<site>.ts` (`RestaurantSeed`, `sitePages(prefix, nav, footer, pages)`) gets props checked by `tsc` against `Components`; registered in `RESTAURANTS` (`prisma/restaurants/index.ts`).
- Gates: `restaurants.test.ts` (demo invariants), `slug.test.ts` (`unsafeUrl(RESTAURANTS)` and every block default must pass), `editing.test.ts` (renders every demo block, one `h1` per page).

## Changing a block against stored JSON
No migration ever runs on `puckData`: every stored page must keep rendering. New props are optional with a `render` fallback; a rename reads both names; stored values (`raster`, `split`…) are never renamed; removing a block from `Components` needs a check that no page still uses it.
