---
paths:
  - "src/components/puck-blocks/**"
  - "prisma/restaurants/**"
---

# Creating a Unique Puck Component

Workflow for a new block, a new `variant` / `layout` value or a new root `motion`. It links to the rule that owns each detail and repeats none.

## 1. Uniqueness check (before any code)
1. Grep `style-inventory.md` and `block-catalog.md` (`.claude/skills/uxplanet-style-architect/`) for the idea: the data, the gesture, the silhouette. `npx tsx prisma/restaurants/assignments.ts` shows who uses what.
2. Write one line: what it shows that no look shows, and where name, data and photo sit. Same data in another frame, or the same geometry in another colour, is not new.
3. New navbar: its sheet must differ from the others by where it sits or what it holds, its bar by geometry from `lg`.
4. New motion: different from the others at mid-entrance, not only in its duration.

Example: 10 navbars opened the same top sheet, so `dock` opens from the bottom, `contents` fills the height with a fact per link, `drawer` sits at the side.

## 2. Compatibility
- Optional only: no value = the old markup (`pickVariant`, first value = default). Stored ids are never renamed. A new look goes on no demo unless asked (locks and caps: `restaurants.test.ts`).
- Register: the file in its family folder, `puck.config.tsx` (block, the folder's category), `VARIANTS` / `LAYOUTS`, `SHEETS` (navbar), French `label` / `styleNames.ts` name, one aesthetic in `aesthetics.ts`. A motion also needs `motion.ts`, its reveal, its sheet entrance and its `data-motion-preview` in `globals.css`.

## 3. Inline editing
- Text fields are `contentEditable`; hrefs, alts, enums, numbers and anything drawn twice or matched are not (list: `editor-permissions.md`).
- In the editor such a prop is a React node: only render it. `.join()`, `.slice()`, a template literal or an `aria-label` need `typeof x === "string"`.
- Each text is drawn once (a hidden mobile copy makes two inline fields).
- Anything closed (`details`, radio, tab) is open while `puck?.isEditing`; a text never sits in a `<label>` or `<button>` there (it takes the caret).
- `ItemActions` for each list, only with `puck?.isEditing && id`. A thumbnail edits without an `id`: no ids, no radio group names, nothing wired.

## 4. Phone and tablet in the editor
- The canvas (390×844 / 844×390 / 768 / 1440×900) shows the published block: never branch the markup on `isEditing` to hide something at a width.
- Navbar: `.site-burger` ≥ 44 px, visible and interactive below `lg`, hidden from `lg`; sheet = the native popover of `NavbarSheet`, with a strip of scrim left to tap, rows ≥ 44 px.
- Puck takes the pointer from block content: what must answer gets `pointer-events: auto` in `globals.css`, next to `.site-burger`.
- A `position: fixed` element must not meet the editor's panels: end `seenCanvas` there (`StyleCarousel.tsx`, as `.site-dock-bar`), and keep the page's end clear of it with `:has()`.

## 5. Visual and motion invariants
- Theme tokens only, in pairs `themes.test.ts` measures (`bg-foreground` / `text-background`, `bg-card` / `text-card-foreground`…): no hex, no pure white, ≥ 4.5:1 (≥ 3:1 from 24 px). `--primary` on `--foreground` is not a measured pair.
- 0-blur shadows, no blur, no glass, no `scale()`, no `translateX`; hover moves nothing (hooks: `motion-card`, `motion-media`, `motion-cta`).
- Entrances: transform, opacity, filter or clip-path, vertical; ≤ 135 px blank at any scroll step. Use px in a clip (a share blanks tall sections) and give both ends an `inset()`: `none` does not interpolate, so an entrance to it jumps.
- Nothing drawn stands for an idea. Non-data ornament: `data-ornament`; a mark that plots a number it prints: `data-mark`.
- Any content, from 320 px (`components-astryx.md`, item 11).

## 6. Gates and docs (all required)
| What | Where |
|---|---|
| variant list, sheet, reveal | `variants.test.ts` |
| logic of a new block (totals, parsing, junk input, empty list) | `signatures.test.ts` |
| inline nodes, item controls, thumbnails | `editing.test.ts`, `styles.test.ts` (nothing to add) |
| inventory and counts | `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"`, then the counts line of `components-astryx.md` |
| catalog entry | `block-catalog.md`; `uxplanet-style-architect` §2 / §5 for a navbar or a motion |
| live | `ONLY=<look> npx tsx e2e/looks.e2e.tsx`; navbar, motion or editor change: `e2e/responsive.e2e.ts`, `e2e/style-carousel.e2e.ts` |

Then the full list in `CLAUDE.md`. Look at the screenshots: a green gate does not see an ugly page.
