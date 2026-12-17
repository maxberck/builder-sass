---
name: puck-site-generator
description: Generates or adapts complete Puck site pages from validated specs using src/lib/puck-builder.ts (buildPage, buildSite, validatePage) and prisma/restaurants seeds for @measured/puck 0.20.2. Use when creating a new client site, seeding a demo, or adapting a validated landing design into persisted pages.
when_to_use: Trigger when assembling validated specs into PuckData pages or prisma/restaurants seeds.
argument-hint: "[site-slug]"
arguments:
  - slug
disable-model-invocation: true
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
---

# Puck Site Generator

Turns validated specs (`BriefSpec`, `PaletteSpec`, `LayoutSpec`) into stored pages for `$slug`. The page JSON contract and save gate live in `.claude/rules/puck-components.md`; this skill is the build-and-check loop.

Read these three files first, because every value you write must already exist in them:
1. `src/lib/puck-builder.ts`: `buildPage`, `buildSite`, `validatePage`.
2. `src/config/puck.config.tsx`: blocks, fields and `defaultProps`.
3. `prisma/restaurants/kit.ts`: `sitePages()` and the seed shape.

## Rules
- **Build through the typed helpers.** `buildPage` / `buildSite` start from each block's real `defaultProps`, so the editor opens the page with every field it expects. A `variant`, `layout`, `theme`, `motion` or `tone` that is not in a registry renders the fallback silently; when one is missing, report it and add it to the block instead of writing it inline.
- **Keep the locked structure.** `Navbar` first, `Footer` last, exactly one `h1` per page, `zones` absent or `{}`. Puck 0.20.2 stores a flat content array, and the editor's locked section order depends on it.
- **Validate before any write.** `validatePage()` rejects `javascript:`, `vbscript:` and non-image `data:` URLs (`unsafeUrl`) along with the structure errors above; call it before every Prisma write, since a stored page is served as-is.
- **Refresh the cache after a direct DB write.** Pages are cached by tag: call `updateTag(sitePageTag(domain, slug))` (`src/lib/cache-tags.ts`) or restart the dev server, as `prisma/seed-restaurants.ts` does.

## Check loop
Run these in order and fix every failure before concluding:
1. `npx tsx src/lib/puck-builder.test.ts`
2. `npx tsx --conditions=react-server src/app/editor/[siteId]/slug.test.ts`
3. `npx tsx src/components/puck-blocks/editing.test.ts`
