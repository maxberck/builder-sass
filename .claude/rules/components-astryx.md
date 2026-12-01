---
paths:
  - "src/components/puck-blocks/**"
  - "src/config/puck.config.tsx"
  - "prisma/restaurants/**"
  - "src/app/globals.css"
---

# Puck Components & Astryx Catalog Rules

Workflow for a new block, variant or motion: `puck-component-creation.md`.

## Component Conversion Standard
When importing any component (from Astryx or other sources):
1. Strip hardcoded copy, links, and image URLs; expose them as typed React props.
2. Ensure compatibility with Tailwind CSS variables (`bg-background`, `text-foreground`, `bg-primary`, etc.) so global site theming works seamlessly.
3. Export both the React component and its Puck `ComponentConfig` object.
4. Register in `src/config/puck.config.tsx` under a clear category (`Navigation`, `Hero`, `Features`, `Gallery`, `Pricing`, `Restaurant`, `Contact`, `Footer`; French `title`s; `Restaurant` is listed in commented groups), with a French `label` on its config (the name the editor shows; unique, test-enforced).
5. Enable / disable a block (all in `src/config/puck.config.tsx`):
   - **Hide from the insert panel** (existing pages keep rendering): remove its name from its `categories.<Category>.components` list.
   - **Hide from clients only**: move its name into `categories.admin.components` (admins still see it).
   - **Disable a whole category for clients**: remove it from `CLIENT_CATEGORIES`.
   - **Remove completely**: delete its key from `Components`, `puckConfig.components` and its category, plus its import. Check no published page still uses it first (Puck can't render a block type it no longer knows).
6. Section blocks share color variants via `src/components/puck-blocks/tones.ts` (`tone` field: default / muted / primary).
7. Site themes: the Puck `root` (fields `title`, `description`, `theme`) wraps every page in `div.site-theme` with the preset's CSS variables from `src/components/puck-blocks/themes.ts` (`default` = global look; one preset per demo). Presets override the shadcn tokens (`--background`, `--primary`, `--radius`…) plus `--site-heading` / `--site-body`; `globals.css` applies those to the wrapper and its `h1-h3`. Fonts are self-hosted `next/font/local` variables in `src/app/layout.tsx` (Latin slice, `preload: false`) plus `src/app/fonts/extended.css` (other subsets, fallback metrics); `next/font/google` and remote font URLs are banned (`boundaries.test.ts`). Adding a face: `brand-color-typography-director` skill, step "Rules". Blocks must keep using theme tokens (and `rounded-*` / `rounded-[var(--radius)]`) so presets apply. Don't write `var(--x, inherit)` in CSS: the minifier drops the whole declaration. The root also has `motion` (`src/components/puck-blocks/motion.ts`: `none` default | `calm` | `warm` | `dramatic` | `brutal` | `deco` | `ink` | `lift`, unknown → `none`) which sets `data-motion` on the wrapper (`data-editing` in the Puck editor disables the scroll reveal). All motion CSS is in `globals.css`: block `<section>`s reveal on scroll (except the first block after the navbar, which is above the fold), hover reaches only the hook classes `motion-card` (card surface), `motion-media` (`overflow-hidden` image wrapper) and `motion-cta` (primary button). New blocks add those classes; no per-block keyframes or JS animation, and nothing the `variants.test.ts` gate bans (hover lifts, loops, blurred shadows, blur, sideways scrollers). The root also has `ornaments` (`full` default | `none`): `none` sets `data-ornaments` and CSS hides every `data-ornament` element; data marks carry `data-mark`.

8. Structural variants: `variant` (Navbar, Footer) / `layout` (ShowcaseHero, Story, Gallery, ContactForm, Features, HoursAndAddress) are optional; each block exports a picker (`navbarVariant`, `footerVariant`, `heroLayout`, `storyLayout`, `galleryLayout`, `contactLayout`, `featuresLayout`, `hoursLayout`, via `pickVariant` in `tones.ts`) that maps missing/unknown values to the first (pre-variant) layout, so old pages render unchanged. Add a value = add it to the block's `VARIANTS`/`LAYOUTS` list (it feeds the Puck field) and to `variants.test.ts`, with a name and an aesthetic (Style Catalog below). Display text outside `h1-h3` uses the `site-heading` class to get the theme's heading font.
9. One `h1` per page: heroes / `Manifesto` render it; `Story`, `Menu`, `Gallery`, `HoursAndAddress`, `ContactForm` take `headingLevel: "h1"` (Puck radio, default h2, via `Heading` in `tones.ts`, same classes) when they open a page without a hero. `editing.test.ts` asserts exactly one `h1` on every demo page.
10. Field labels are client-facing: new ones are short French, and never list in parentheses the layouts/variants that use the field (`boundaries.test.ts`).

11. Responsive: any look must hold any site's content (a style change keeps the texts), from 320 px. Shared guards in `globals.css`: single-column grids never grow to their longest word (`grid-auto-columns: minmax(0, auto)`), a word wider than its line breaks as a last resort, and below `lg` a wide heading face never outgrows ten letters (`--site-word` in `themes.ts` → `--site-cap`, which caps `text-4xl`…`text-9xl` on headings and `.site-heading`; write other display sizes as `text-[min(var(--site-cap,99rem),clamp(…))]`). In a block: label columns are `minmax(<rem>,min-content)`, never a fixed rem; a fact row's value is `max-w-[60%] shrink-0`, so a sentence wraps; three facts side by side are a wrapping flex row (`[&>*]:min-w-min [&>*]:flex-[1_1_26%]`, as in `HeroGeometry.tsx`), not `grid-cols-3`; a `w-fit` shape has `max-w-full`. Live check: `npx tsx e2e/looks.e2e.tsx` (380 looks × 6 contents at 320 / 360 / 768: no sideways scroll, no text off screen or cut, no distorted image; `ONLY=<regex>`).

## Style Catalog (2026-12-01)
- 78 blocks, 380 looks: 313 variants of 11 blocks (`ShowcaseHero` 93, `Footer` 80, `ContactForm` 72, `Dossier` 16, `Navbar` 13, `Features` 9, `Menu` 7, `Coda` 7, `HoursAndAddress` 6, `Gallery` 5, `Story` 5) + 67 single-look blocks. Page-wide: 66 themes, 8 motions; per section: 3 tones. Full tables per family and per aesthetic: `.claude/skills/uxplanet-style-architect/style-inventory.md` (generated, grep it).
- Every look and theme has exactly one of 27 aesthetics (Suisse, Bento, Brutalisme, Éditorial, Apple / Soft UI, Cartoon / BD…) in `src/components/puck-blocks/aesthetics.ts`. It describes the layout, not the theme. A new block, variant or theme needs its line there, then `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"` (refreshes the inventory; also update the counts above).
- Names: the value (`raster`) is the stored id, never renamed (saved pages hold it). What people read is French: block `label`, `styleNames.ts` (one word per idea; a movement is spelled out: « Agitprop », not « Agit »), theme label = « Nordique (Japandi) » (its demo's last `DEMO_TAGS` entry, test-enforced), field label « Style » (always a select) / « Couleur ». The English option labels in `LAYOUTS` / `VARIANTS` describe the layout to developers and are not shown.
- Files: a block = `[Block].tsx`. The layouts of the three big families sit beside it by the batch of demos they were made for, chained from each `default:` (`HeroSites11to20`, then `Hero|Contact|FooterSites21to25`, `…26to30`, `…31to35`, `…36to45`, `…46to55`, `…56to65`, then `Hero|Contact|FooterGeometry`, the 2026-11-30 layouts told apart by geometry). Each file's header lists its layouts; a batch mixes aesthetics, so look a style up in `aesthetics.ts`, then grep its value. Keep the folder flat: the gates read `puck-blocks/*.tsx`.

## Active Blocks Inventory
Lives in `.claude/skills/uxplanet-style-architect/block-catalog.md` (not auto-loaded). Before editing or placing a block, grep its entry there (``grep -n '^- `Menu`'``); update that entry after each import or prop/variant change. Do not read the whole file.
