---
paths:
  - "src/components/puck-blocks/**"
  - "src/config/puck.config.tsx"
  - "prisma/restaurants/**"
  - "src/app/globals.css"
---

# Puck Components & Astryx Catalog Rules

## Component Conversion Standard
When importing any component (from Astryx or other sources):
1. Strip hardcoded copy, links, and image URLs; expose them as typed React props.
2. Ensure compatibility with Tailwind CSS variables (`bg-background`, `text-foreground`, `bg-primary`, etc.) so global site theming works seamlessly.
3. Export both the React component and its Puck `ComponentConfig` object.
4. Register in `src/config/puck.config.tsx` under a clear category (`Hero`, `Features`, `Pricing`, `Restaurant`, `Navigation`, `SocialProof`, `Footer`).
5. Enable / disable a block (all in `src/config/puck.config.tsx`):
   - **Hide from the insert panel** (existing pages keep rendering): remove its name from its `categories.<Category>.components` list.
   - **Hide from clients only**: move its name into `categories.admin.components` (admins still see it).
   - **Disable a whole category for clients**: remove it from `CLIENT_CATEGORIES`.
   - **Remove completely**: delete its key from `Components`, `puckConfig.components` and its category, plus its import. Check no published page still uses it first (Puck can't render a block type it no longer knows).
6. Section blocks share color variants via `src/components/puck-blocks/tones.ts` (`tone` field: default / muted / primary).
7. Site themes: the Puck `root` (fields `title`, `description`, `theme`) wraps every page in `div.site-theme` with the preset's CSS variables from `src/components/puck-blocks/themes.ts` (`default` = global look, `nordique`, `trattoria`, `izakaya`, `fournil`, `brasserie`, `maree`, `vermeil`, `cabinet`, `sumac`, `friterie`, `lierre`, `bouillon`, `alpage`, `canal`, `cendre`, `fosse`, `ghislain`, `batte`, `pistil`, `peristyle`, `plomb`, `bibelot`, `teglia` (blue = `--ring`, used by `bg-ring` shapes), `liboke`, `gueridon`, `chandni`, `pojang`, `nuage`, `vapeur`, `ogive`, `volute`, `bulle`, `bombe`, `usagi`, `album`, `brume`, `bavard`, `supra`, `andorinha`, `velocita`, `gua`, `kogut`, `pommeraie`, `som` (dark), `facette`, `buvette`, `mouture`, `epices`, `phare`, `verre` (dark), `saisons`, `friture`, `laiterie`, `rail`, `clos` (dark), `fumoir`, `fermenterie`, `lambic` (dark), `grotte` (dark), `dosage`, `edition`, `glacier`, `matinal` (dark), `durbuy`, `lamian`). No preset surface is pure white and, from `fumoir` on, `--ring` reads ≥ 3:1 on background and muted (`themes.test.ts`). Presets override the shadcn tokens (`--background`, `--primary`, `--radius`…) plus `--site-heading` / `--site-body`; `globals.css` applies those to the wrapper and its `h1-h3`. Fonts are `next/font` variables in `src/app/layout.tsx` with `preload: false`. Blocks must keep using theme tokens (and `rounded-*` / `rounded-[var(--radius)]`) so presets apply. Don't write `var(--x, inherit)` in CSS: the minifier drops the whole declaration. The root also has `motion` (`src/components/puck-blocks/motion.ts`: `none` default | `calm` | `warm` | `dramatic` | `brutal` | `deco`, unknown → `none`) which sets `data-motion` on the wrapper (`data-editing` in the Puck editor disables the scroll reveal). All motion CSS is in `globals.css`: block `<section>`s reveal on scroll (except the first block after the navbar, which is above the fold), hover reaches only the hook classes `motion-card` (card surface), `motion-media` (`overflow-hidden` image wrapper) and `motion-cta` (primary button). New blocks add those classes; no per-block keyframes or JS animation, and no `hover:scale-*` / `hover:-translate-y-*` / `hover:shadow-md+` / `animate-bounce|pulse|ping|spin` / `transition-all` (gate in `variants.test.ts`).

8. Structural variants: `variant` (Navbar, Footer) / `layout` (ShowcaseHero, Story, Gallery, ContactForm, Features, HoursAndAddress) are optional; each block exports a picker (`navbarVariant`, `footerVariant`, `heroLayout`, `storyLayout`, `galleryLayout`, `contactLayout`, `featuresLayout`, `hoursLayout`, via `pickVariant` in `tones.ts`) that maps missing/unknown values to the first (pre-variant) layout, so old pages render unchanged. Add a value = add it to the block's `VARIANTS`/`LAYOUTS` list (it feeds the Puck field) and to `variants.test.ts`. Display text outside `h1-h3` uses the `site-heading` class to get the theme's heading font.
9. One `h1` per page: heroes / `Manifesto` render it; `Story`, `Menu`, `Gallery`, `HoursAndAddress`, `ContactForm` take `headingLevel: "h1"` (Puck radio, default h2, via `Heading` in `tones.ts`, same classes) when they open a page without a hero. `editing.test.ts` asserts exactly one `h1` on every demo page.

## Active Blocks Inventory
Lives in `.claude/skills/uxplanet-style-architect/block-catalog.md` (not auto-loaded). Before editing or placing a block, grep its entry there (``grep -n '^- `Menu`'``); update that entry after each import or prop/variant change. Do not read the whole file.
