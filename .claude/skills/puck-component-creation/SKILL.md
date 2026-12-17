---
name: puck-component-creation
description: Guides the creation of a unique Puck block, a new variant or layout value, a navbar sheet or a new root motion in this repo, from the uniqueness check through backward-compatible registration to the gates and docs to update. Use when adding a block under src/components/puck-blocks/, a new variant, layout or navbar sheet, or a new motion preset.
when_to_use: Trigger before writing code for any new block, variant, layout, navbar sheet, or root motion preset in @measured/puck 0.20.2 ("créer un bloc Puck", "nouvelle variante", "composant", "édition inline").
argument-hint: "[family] [BlockOrVariantName]"
paths:
  - "src/components/puck-blocks/**"
allowed-tools:
  - Read
  - Grep
  - Glob
---


# Creating a Unique Puck Component

Workflow for a new block, a new `variant` / `layout` value or a new root `motion`. It links to the rule that owns each detail and repeats none. Inline editing, phone/tablet and visual invariants every block keeps: `.claude/rules/puck-block-invariants.md` (rules, auto-loaded by path).

## 1. Uniqueness check (before any code)
1. Grep `style-inventory.md` and `block-catalog.md` (`.claude/skills/uxplanet-style-architect/references/`) for the idea: the data, the gesture, the silhouette. `npx tsx prisma/restaurants/assignments.ts` shows who uses what.
2. Write one line: what it shows that no look shows, and where name, data and photo sit. Same data in another frame, or the same geometry in another colour, is not new.
3. New navbar: its sheet must differ from the others by where it sits or what it holds, its bar by geometry from `lg`.
4. New motion: different from the others at mid-entrance, not only in its duration.
5. Read `references/puck-editor-resilience.md` before writing JSX, and `../uxplanet-style-architect/references/zero-blur-translations.md` if the block serves a style with blur/glass tension.

Example: 10 navbars opened the same top sheet, so `dock` opens from the bottom, `contents` fills the height with a fact per link, `drawer` sits at the side.

## 2. Compatibility
- Optional only: no value = the old markup (`pickVariant`, first value = default). Stored ids are never renamed. A new look goes on no demo unless asked (locks and caps: `restaurants.test.ts`).
- Register: the file in its family folder, `puck.config.tsx` (block, the folder's category), `VARIANTS` / `LAYOUTS`, `SHEETS` (navbar), French `label` / `styleNames.ts` name, one aesthetic in `aesthetics.ts`. A motion also needs `motion.ts`, its reveal, its sheet entrance and its `data-motion-preview` in `globals.css`.

## 3. Gates and docs (all required)
| What | Where |
|---|---|
| variant list, sheet, reveal | `variants.test.ts` |
| logic of a new block (totals, parsing, junk input, empty list) | `signatures.test.ts` |
| inline nodes, item controls, thumbnails | `editing.test.ts`, `styles.test.ts` (nothing to add) |
| inventory and counts | `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"`, then the counts line of `components-astryx.md` |
| catalog entry | `block-catalog.md`; `uxplanet-style-architect` §2 / §5 for a navbar or a motion |
| live | `ONLY=<look> npx tsx e2e/looks.e2e.tsx`; navbar, motion or editor change: `e2e/responsive.e2e.ts`, `e2e/style-carousel.e2e.ts` |

Then `npm run verify`. Look at the screenshots: a green gate does not see an ugly page.
