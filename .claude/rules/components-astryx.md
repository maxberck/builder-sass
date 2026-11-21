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
7. Site themes: the Puck `root` (fields `title`, `description`, `theme`) wraps every page in `div.site-theme` with the preset's CSS variables from `src/components/puck-blocks/themes.ts` (`default` = global look, `nordique`, `trattoria`, `izakaya`, `fournil`, `brasserie`). Presets override the shadcn tokens (`--background`, `--primary`, `--radius`…) plus `--site-heading` / `--site-body`; `globals.css` applies those to the wrapper and its `h1-h3`. Fonts are `next/font` variables in `src/app/layout.tsx` with `preload: false`. Blocks must keep using theme tokens (and `rounded-*` / `rounded-[var(--radius)]`) so presets apply. Don't write `var(--x, inherit)` in CSS: the minifier drops the whole declaration. The root also has `motion` (`src/components/puck-blocks/motion.ts`: `none` default | `calm` | `warm` | `dramatic` | `brutal` | `deco`, unknown → `none`) which sets `data-motion` on the wrapper (`data-editing` in the Puck editor disables the scroll reveal). All motion CSS is in `globals.css`: block `<section>`s reveal on scroll (except the first block after the navbar, which is above the fold), hover reaches only the hook classes `motion-card` (card surface), `motion-media` (`overflow-hidden` image wrapper) and `motion-cta` (primary button). New blocks add those classes; no per-block keyframes or JS animation.

8. Structural variants: `variant` (Navbar, Footer) / `layout` (ShowcaseHero, Story, Gallery) are optional; each block exports a picker (`navbarVariant`, `footerVariant`, `heroLayout`, `storyLayout`, `galleryLayout`, via `pickVariant` in `tones.ts`) that maps missing/unknown values to the first (pre-variant) layout, so old pages render unchanged. Add a value = add it to the block's `VARIANTS`/`LAYOUTS` list (it feeds the Puck field) and to `variants.test.ts`. Display text outside `h1-h3` uses the `site-heading` class to get the theme's heading font.

## Active Blocks Inventory
*(Claude updates this list automatically after each import)*
- `Navbar` (Navigation, structural: no drag/delete/duplicate). `variant`: `bar` (default) | `minimal` | `centered` | `ribbon` (primary strip with `tagline`) | `overlay` (absolute, white text on its own `bg-black/55` band so it stays readable over any block; designed for an overlay `ShowcaseHero`).
- `Hero` (Hero)
- `ShowcaseHero` (Hero) — from Astryx `centered-hero` + `gallery-hero`. Badge, heading, subheading, 2 CTAs, images (1 = 16:9 banner, 2+ = 4:5 grid), tone. `layout: "overlay"` = first image full-bleed behind white text with a dark scrim (missing `layout` = centered). `split` = copy left, first image right; `editorial` = oversized light heading between hairlines, small offset image.
- `Features` (Features)
- `Story` (Features) — split editorial section: eyebrow, heading, body (blank line = paragraph), signature, image left/right, tone. `layout`: `split` (default) | `overlap` (full-width photo, bordered card overlapping it) | `quote` (first paragraph as pull-quote, no photo).
- `Gallery` (Gallery) — from Astryx `classic-gallery` + `mixed-gallery`. Layout `grid` | `featured` (first image spans 2 cols; use 2, 5, 8… images so no row has a gap) | `masonry` (CSS columns, natural ratios) | `strip` (horizontal scroll-snap, focusable region), captions, tone. Filter tabs not ported.
- `ProductGrid` (Pricing) — from Astryx `product-gallery`. Split intro + CTA, cards with image/name/description/price (free text), tone.
- `Menu` (Restaurant) — flat dish list (`section`, `name`, `description`, `price`, `allergens`, `pairing`, `image`) grouped by section in first-seen order (`groupMenu`). Layouts `list` (dotted leaders) | `columns` | `cards` (shows `image`), footnote, tone.
- `HoursAndAddress` (Restaurant) — opening hours table, address (+ map link), phone, email, note, tone.
- `ContactForm` (Contact) — from Astryx `contact-form`. Anchor id, intro, highlight cards, French name/email/(phone)/message form posting to `POST /api/contact` (stored as `ContactMessage`, see `architecture.md`), honeypot, tone.
- `Footer` (Footer, structural: no drag/delete/duplicate). `variant`: `simple` (default) | `columns` (`brand`, `address`, email, text) | `wordmark` (oversized decorative `brand`).
- Admin-only: none yet.

Source: github.com/meta/astryx (MIT) @ 938dbc4. Astryx is StyleX-based; layouts were rebuilt in Tailwind with theme tokens, no `@astryxdesign/*` dependency. Not ported (app UI, not website sections): dashboards, tables, chat, IDE/editor, login, settings, wizards, shells.


