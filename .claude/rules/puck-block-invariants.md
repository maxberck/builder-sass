---
paths:
  - "src/components/puck-blocks/**"
  - "src/config/puck.config.tsx"
  - "src/app/globals.css"
  - "prisma/restaurants/**"
---

# Puck Block Invariants

Every block keeps these, new or edited. Creating a block, variant or motion: skill `puck-component-creation`.

## 1. Inline editing
- Text fields are `contentEditable`; hrefs, alts, enums, numbers and anything drawn twice or matched are not (list: `editor-permissions.md`).
- In the editor such a prop is a React node: only render it. `.join()`, `.slice()`, a template literal or an `aria-label` need `typeof x === "string"`.
- Each text is drawn once (a hidden mobile copy makes two inline fields).
- Anything closed (`details`, radio, tab) is open while `puck?.isEditing`; a text never sits in a `<label>` or `<button>` there (it takes the caret).
- `ItemActions` for each list, only with `puck?.isEditing && id`. A thumbnail edits without an `id`: no ids, no radio group names, nothing wired.

## 2. Phone and tablet in the editor
- The canvas (390×844 / 844×390 / 768 / 1440×900) shows the published block: never branch the markup on `isEditing` to hide something at a width.
- Navbar: `.site-burger` ≥ 44 px, visible and interactive below `lg`, hidden from `lg`; sheet = the native popover of `NavbarSheet`, with a strip of scrim left to tap, rows ≥ 44 px.
- Puck takes the pointer from block content: what must answer gets `pointer-events: auto` in `globals.css`, next to `.site-burger`.
- A `position: fixed` element must not meet the editor's panels: end `seenCanvas` there (`StyleCarousel.tsx`, as `.site-dock-bar`), and keep the page's end clear of it with `:has()`.

## 2b. Composition blocks (`layout/`, `leaf/`)
- Leaves are `inline: true` with `ref={puck?.dragRef}` on their root and are registered **outside** `withFonts`: its `div[data-font]` would become the grid item and break `inline`. Containers go through `withFonts`.
- All of them: `permissions` `LOCKED`, no `resolveData` / `resolveFields` / `resolvePermissions`, Server Components, `overflow: clip` as the only `overflow`, no hover movement.

## 3. Visual and motion invariants
- Theme tokens only, in pairs `themes.test.ts` measures (`bg-foreground` / `text-background`, `bg-card` / `text-card-foreground`…): no hex, no pure white, ≥ 4.5:1 (≥ 3:1 from 24 px). `--primary` on `--foreground` is not a measured pair.
- 0-blur shadows, no blur, no glass, no `scale()`, no `translateX`; hover moves nothing (hooks: `motion-card`, `motion-media`, `motion-cta`).
- Entrances: transform, opacity, filter or clip-path, vertical; ≤ 135 px blank at any scroll step. Use px in a clip (a share blanks tall sections) and give both ends an `inset()`: `none` does not interpolate, so an entrance to it jumps.
- Nothing drawn stands for an idea. Non-data ornament: `data-ornament`; a mark that plots a number it prints: `data-mark`.
- Any content, from 320 px (`components-astryx.md`, item 11).

