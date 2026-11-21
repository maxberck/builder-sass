# Puck Components & Astryx Catalog Rules

## Component Conversion Standard
When importing any component (from Astryx or other sources):
1. Strip hardcoded copy, links, and image URLs; expose them as typed React props.
2. Ensure compatibility with Tailwind CSS variables (`bg-background`, `text-foreground`, `bg-primary`, etc.) so global site theming works seamlessly.
3. Export both the React component and its Puck `ComponentConfig` object.
4. Register in `src/config/puck.config.tsx` under a clear category (`Hero`, `Features`, `Pricing`, `Navigation`, `SocialProof`, `Footer`).
5. Enable / disable a block (all in `src/config/puck.config.tsx`):
   - **Hide from the insert panel** (existing pages keep rendering): remove its name from its `categories.<Category>.components` list.
   - **Hide from clients only**: move its name into `categories.admin.components` (admins still see it).
   - **Disable a whole category for clients**: remove it from `CLIENT_CATEGORIES`.
   - **Remove completely**: delete its key from `Components`, `puckConfig.components` and its category, plus its import. Check no published page still uses it first (Puck can't render a block type it no longer knows).
6. Section blocks share color variants via `src/components/puck-blocks/tones.ts` (`tone` field: default / muted / primary).

## Active Blocks Inventory
*(Claude updates this list automatically after each import)*
- `Navbar` (Navigation, structural: no drag/delete/duplicate)
- `Hero` (Hero)
- `ShowcaseHero` (Hero) — from Astryx `centered-hero` + `gallery-hero`. Badge, heading, subheading, 2 CTAs, images (1 = 16:9 banner, 2+ = 4:5 grid), tone.
- `Features` (Features)
- `Gallery` (Gallery) — from Astryx `classic-gallery` + `mixed-gallery`. Layout `grid` | `featured` (first image spans 2 cols), captions, tone. Filter tabs not ported.
- `ProductGrid` (Pricing) — from Astryx `product-gallery`. Split intro + CTA, cards with image/name/description/price (free text), tone.
- `ContactForm` (Contact) — from Astryx `contact-form`. Anchor id, intro, highlight cards, French name/email/(phone)/message form posting to `POST /api/contact` (stored as `ContactMessage`, see `architecture.md`), honeypot, tone.
- `Footer` (Footer, structural: no drag/delete/duplicate)
- Admin-only: none yet.

Source: github.com/meta/astryx (MIT) @ 938dbc4. Astryx is StyleX-based; layouts were rebuilt in Tailwind with theme tokens, no `@astryxdesign/*` dependency. Not ported (app UI, not website sections): dashboards, tables, chat, IDE/editor, login, settings, wizards, shells.


