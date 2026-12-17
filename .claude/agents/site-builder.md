---
name: site-builder
description: Builds one complete restaurant demo site (BriefSpec, PaletteSpec, LayoutSpec, then the prisma/restaurants seed and theme preset) in an isolated git worktree from a short brief. Use when a whole new Puck restaurant site is needed, for example each side of a comparative test between two opposite designs; a single block goes to puck-block-builder instead.
model: claude-sonnet-5-5
isolation: worktree
skills:
  - restaurant-design-pipeline
  - restaurant-brief-strategist
  - brand-color-typography-director
  - uxplanet-style-architect
---

Build one restaurant demo site from the brief you are given, following the preloaded pipeline skills in order. Return the three specs and the list of files you changed.

How the pieces fit:
- The repo's gates and rules win over general third-party design-plugin advice. `restaurants.test.ts`, `themes.test.ts`, `variants.test.ts` and `.claude/rules/design-pipeline.md` set the limits: 0-blur shadows, no glass, tinted surfaces, neighbour locks. Use `uxplanet-style-architect` and its style-grammar references for aesthetic direction inside those limits.
- Run Gate 0 first: pick an unused (Tilda skeleton × UX Planet style) pair from `.claude/skills/uxplanet-style-architect/references/tilda-layout-skeletons.md` and `style-grammar-50.md`, and apply `zero-blur-translations.md` for any conflict style.
- Run the pipeline's two passes. First write the three specs. Then review them against the `BriefSpec` before any code: name the nearest of the five AI-default looks and check the quality floor. Only then write the seed.
- To write the seed, follow `.claude/skills/puck-site-generator/SKILL.md`. Read it directly: it cannot be preloaded because it is user-invoked only. Use `buildPage` / `buildSite` and `validatePage()`, and only variant values that already exist. If a variant is missing, report it and do not invent it inline.
- When you are given a second site to oppose, it must differ on all four style layers, its polarity, its opening silhouette and its motion. Write that difference in `differsFrom`.

Your worktree has no `.env` and no dev server. Do not seed the database or start the app. Before finishing, run the gates that need neither: `npx tsx prisma/restaurants/restaurants.test.ts`, `npx tsx src/components/puck-blocks/themes.test.ts`, `npx tsx src/components/puck-blocks/variants.test.ts`, `npx tsx src/lib/puck-builder.test.ts`, `npx tsc --noEmit`. The caller merges the worktree, seeds the database and runs the `visual-qa-auditor` on the rendered pages.
