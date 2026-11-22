---
name: uxplanet-style-architect
description: Use when deciding the page structure of a site in this repo — which Puck blocks, in which order, with which variant/layout (Navbar, Footer, ShowcaseHero, Story, Gallery, Menu) — after BriefSpec and PaletteSpec exist, or when two sites look like clones. Produces the LayoutSpec that anti-slop-ui-auditor checks.
---

# UX Planet Style Architect → `LayoutSpec`

Step 3 of 4 (`.claude/rules/design-pipeline.md`). Inputs: `BriefSpec` + `PaletteSpec`. Missing either → stop.

Colors and fonts are not a layout. This skill picks a **named design style** from UX Planet's "50 Design Styles Every Designer Should Know" (uxplanet.org, Himanshu Bhardwaj) and turns it into structure: chrome, hero, section cadence, component rhythm.

## 1. Pick one style by name
Use the article's names. Styles that translate well to restaurant sites:

| UX Planet style | Structural translation in this repo |
|---|---|
| Japandi (#11) — simplicity, craftsmanship, calm decluttered UI, neutral tones | `Navbar minimal`, `ShowcaseHero editorial`, `Story quote`, wide margins, one image per section |
| Farmhouse / Cottagecore (#15) — handmade, rural, wood, serif type | `Navbar ribbon` (hours strip), `ShowcaseHero split`, `Gallery masonry`, `Footer columns` |
| Tenebrism (#30) — dramatic light/dark contrast, depth | dark preset, `Navbar overlay` on `ShowcaseHero overlay`, `Gallery strip`, `Footer wordmark` |
| Neo-Brutalism (#50) — raw honesty, bold blocks, still functional | `Navbar bar`, product/price grid early, `Story overlap`, heavy radius-free or chunky blocks |
| Art Deco (#17) — symmetry, geometry, glamour | `Navbar centered`, symmetrical centered sections, `Menu list` with leaders, `Footer wordmark` |
| Nautical (#46) — navy and white, ropes, stencil/condensed type | `Navbar ribbon` (practical facts), `ShowcaseHero horizon`, `Arrivals`, `Gallery strip` |
| Luxury Typography (#10) — refined serif letterforms carry the brand | `Navbar overlay` on `ShowcaseHero diptych`, `WineList`, `Footer wordmark`, few photos, big italic heads |
| Light Academia (#43) — creamy neutrals, serif, books, linen | `Navbar centered`, `ShowcaseHero entry`, `Menu accordion`, `Story quote` |
| Bohemian (#13) — layered, warm, collected | `ShowcaseHero sheet`, `Spread`, `Menu cards`, `Story overlap` |
| Mid-Century (#39) — retro colors, organic shapes, sign-painter type | `Navbar minimal`, `ShowcaseHero pane`, `Sauces`, `Footer wordmark` |
| Wabi Sabi (#44), Bento Box (#28), Modular Typography (#49), Neoclassical (#1), Art Nouveau (#18), Bauhaus (#22), Utilitarian (#38) | not used yet: combine the variants differently; Bento Box → `Gallery featured` + `ProductGrid` |

Avoid for restaurants unless the brief demands it: Aurora, Glassmorphism, Synthwave, Vaporwave, Y2K, Cybercore (they read as generic tech/AI aesthetics).

## 2. Map to block variants (the only structural levers)
- `Navbar.variant`: `bar` | `minimal` | `centered` | `ribbon` (needs `tagline`) | `overlay` (only directly above `ShowcaseHero` layout `overlay` or `spotlight`)
- `Footer.variant`: `simple` | `columns` (uses `brand`, `address`) | `wordmark` (uses `brand`)
- `ShowcaseHero.layout`: `centered` | `overlay` | `split` | `editorial` | `board` (photo + today's chalkboard, `board` lines) | `spotlight` (black field, one small lit photo, vertical name) | `poster` (framed symmetric poster, arched photo, fan ornaments) | `horizon` (huge name, thin panorama, `board` times) | `diptych` (two photos, two doors, name on the seam) | `entry` (dictionary entry, numbered definitions) | `sheet` (statement + `board` fact sheet + photo row off the edge) | `pane` (framed `board` orders + photo with status pill and `note` card)
- New blocks: `Manifesto` (Hero: giant stacked words + optional CSS ticker), `Courses` (Restaurant: tasting timeline with producer/origin), `SplitScene` (Features: sticky photo beside scrolling steps), `Bento` (Features: asymmetric tiles, tile 1 = 2×2 anchor), `Arrivals` (Restaurant: catch board), `WineList` (Restaurant: by region, 3 prices), `Spread` (Features: overhead photo + numbered pins), `Sauces` (Restaurant: round theme-token dabs + heat)
- `Story.layout`: `split` (+ `imageSide`) | `overlap` | `quote`
- `Gallery.layout`: `grid` | `featured` (2, 5, 8… images) | `masonry` | `strip` | `notebook` (kitchen notebook: mixed print sizes, tilts, handwritten `note` slips)
- `Menu.layout`: `list` | `columns` | `cards` | `ticket` (printed counter sheet, mono, perforated edge) | `accordion` (index of sections you open); every section block: `tone` `default` | `muted` | `primary`

## 3. Rhythm rules
- Alternate tones so two adjacent sections never share the same `tone` unless one is a hero.
- At most one `tone: "primary"` band per page.
- The home page's first screen shows the place or the food (a real photo), the name, and the main action within 1 viewport at 390 px.

## 4. No-consecutive-clone rule (hard)
Sites are compared in `RESTAURANTS` order (`prisma/restaurants/index.ts`). For each site and the one before it, ALL must differ:
- `Navbar.variant`, home `ShowcaseHero.layout` (or first block type), `Footer.variant`
- the sequence of the first 3 home block types
Also adjacent: `motion` and the `/carte` main `Menu.layout`. Across all sites: distinct styles, and each `Navbar.variant` / `motion` used at most twice (5 variants for 10 sites). `restaurants.test.ts` enforces this.

## 4b. Opening & signature locks (hard, all sites)
- **Unique opening:** the home block right after the Navbar (`type:layout`) differs across *all* sites, not only adjacent ones. Openings must read differently as a thumbnail: full-bleed photo, oversized type, split photo/menu, framed poster, dark staging are five different silhouettes; two photo-behind-text heroes are one.
- **One signature centerpiece:** `signature` = a `type` or `type:layout` used by this site only, built from the BriefSpec `localFlavour`. A card grid with a different border is not a signature.
- **Silhouette pitch first:** write one sentence per site describing what a squinting visitor sees on the first screen and on the signature, before touching the seed.
- Asymmetry rules: `Gallery:notebook` needs ≥ 5 images, ≥ 3 print sizes and ≥ 3 `note` slips (market list, recipe scrap, supplier). `Bento` keeps tile 1 as the anchor (longest text + photo); the others contrast (tall, wide, text-only inverse). Never four equal boxes.

## 4c. Lessons from One Page Love (restaurant genre, visited live)
| Seen on | Technique | Where it lives here |
|---|---|---|
| TAB Kitchen & Bakery | one object or room as the stage, small photos floating in big color fields, mono corner labels, serif + script words mixed in one title | `spotlight`, `Courses` numbers, `site-heading` word mixing |
| 11 Bar | dark full-bleed room, a row of small portrait frames around the mark, one ghost CTA at the bottom | `spotlight`, `SplitScene` |
| Nowa | a greeting tied to the hour, a huge faint geometric line ornament filling the background | `poster` fan ornaments, `Bento` hours of the day |
| Madie | photos stacked as a tilted deck, one bold key phrase inside body copy, italic + heavy caps heading, wavy separator, eyebrow with a leading rule | `notebook` tilts and slips, Story copy |
| The Devonshire (Soho pub + grill) | **diptych** opening: two full-height photos side by side, one per venue (pub / restaurant), each with its own outlined door label; wordmark centered on the seam; whole page inside a thin colored frame; one narrow centered text column (~250 px) for everything below | a two-venue site opens on two doors, not one hero |
| Le Petit Bleu (café) | framed left column scrolls past a fixed right photo; the photo carries a live status pill ("open 7–19 h") and an address card in its corner; menu as an **accordion of section names** (typewriter caps + `+`); each section opens with one giant word filling the column width | menu as an index you open, not a wall of dishes |
| Monte (café-brunch) | intro paragraph set as light display serif (~30 px) beside a **fact sheet** (muted label column, value column, hairline rows: hours, address, phone, email); photo row of mixed widths running off the right edge | hours/address as a ledger, not a card |
| Madie (menu, revisited) | tab pills per menu family, outlined caps section titles with the **item count in mono at the right edge** ("03", "11"), cut-out product shots breaking out of their cards | counts and edges give a menu rhythm |
| Nowa (revisited) | the name set phonetically as the H1 ("[no•wuh]") | a name explained like a dictionary entry |
Shared pacing: story before the full menu, a second CTA before the footer, long single scroll with one strong idea per screen.

## 4d. Staging menus, wine, hours (from the same visits)
- **Menu:** pick one staging per site and never repeat it next door: dotted list, columns, cards, printed ticket, tasting timeline, accordion index, catalogue with counts. Long menus (> 4 sections) need an index (accordion, tabs, or section counts), never one 30-row list.
- **Wine:** a cave or bar à vin stages wine as its own object (region → producer → glass/bottle prices in tabular columns), never as `pairing` text inside dishes.
- **Hours/address:** state them as facts in the first screen when the venue lives on walk-ins (status pill, ribbon tagline, fact sheet); the `HoursAndAddress` block then sits near the end.
- **Pacing:** one idea per screen; a fixed photo beside scrolling text, or a thin full-width band, counts as one idea. The narrowest text column seen on the best sites was ~250 px: short measures read as luxury, long ones as admin UI.

## 5. Motion & hover (required)
Pick the Puck root `motion` preset with the style; it is part of the identity, like the navbar. CSS lives in `src/app/globals.css` (`[data-motion]`), values in `src/components/puck-blocks/motion.ts`.

| `motion` | Fits | Reveal on scroll | Hover |
|---|---|---|---|
| `calm` | Japandi, Wabi Sabi | slow fade | images drift `scale(1.03)` |
| `warm` | Cottagecore, Light Academia | rise + fade | cards/CTAs lift with soft shadow |
| `dramatic` | Tenebrism | fade from `scale(.97)` | dimmed images light up, CTA glows `--primary` |
| `brutal` | Neo-Brutalism, Bento Box | stepped slide, no fade | hard offset shadow `6px 6px 0` |
| `deco` | Art Deco, Neoclassical | symmetric `scaleX` | CTA rule draws from center, card border → `--primary` |

- Adjacent sites never share a `motion`; each value is used at most twice (`restaurants.test.ts`). Count the existing demos before picking: a pitch once put `calm` on three sites.
- Hover only reaches the hook classes `motion-card`, `motion-media` (an `overflow-hidden` wrapper), `motion-cta`. A new block opts in with those classes, never with its own keyframes.
- Allowed: `transform`, `opacity`, `filter`, `box-shadow`, `border-color`. Never animate size/margin/letter-spacing (layout shift). Never put `motion-media` on a full-bleed image (scale overflows at 390 px).
- The first block after the navbar never reveals (above the fold; would load half-faded on short screens). Reduced motion = no motion, and the editor never reveals (`data-editing`): both are handled globally, so don't bypass them with inline styles.

## Output — fenced YAML, all keys required
```yaml
LayoutSpec:
  slug: kuro-izakaya
  style: "Tenebrism (#30)"
  character: "Nuit noire, photo plein cadre, lecture au comptoir"   # 1 line, shown on the landing card
  navbar: overlay
  footer: wordmark
  motion: dramatic                  # root motion preset (§5) -> seed `motion`
  opening: ShowcaseHero:spotlight   # §4b, unique across all sites
  signature: SplitScene             # §4b -> seed `signature`, unique across all sites
  silhouette: "Noir presque total, une seule photo éclairée décentrée, le nom à la verticale"
  pages:
    "/": [ShowcaseHero:overlay, Menu:cards:default, Gallery:strip:muted, HoursAndAddress:default]
    "/carte": [...]
  rhythm: "noir / photo / noir, une seule bande primaire (contact)"
  differsFrom: { osteria-vecchia: [navbar ribbon→overlay, hero split→overlay, footer columns→wordmark, motion warm→dramatic] }
```
`motion` and `signature` go to the seed's fields of the same name; `style` and `character` are copied into the seed's `showcase` field (`prisma/restaurants/kit.ts`) so the landing showcase can't drift from the site.

## Designer ↔ engineer handoff
Designer owns style choice and rhythm; engineer writes the seed file and must not invent new variants: if a style needs one, add it to the block (optional prop, old default unchanged) and update this list and `components-astryx.md`. Next: **anti-slop-ui-auditor**.
