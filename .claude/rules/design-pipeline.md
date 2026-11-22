# Restaurant Design Pipeline (anti-slop)

Four project skills in `.claude/skills/`, run **in this order**. Each one outputs a fenced YAML spec that the next one requires; a missing key sends the work back one step.

| # | Skill (file) | Output | Owns |
|---|---|---|---|
| 1 | `restaurant-brief-strategist` (`.claude/skills/restaurant-brief-strategist/SKILL.md`) | `BriefSpec` | positioning, service facts, real French menu + prices, page purposes, voice, banned phrases |
| 2 | `brand-color-typography-director` (`.claude/skills/brand-color-typography-director/SKILL.md`) | `PaletteSpec` | `THEMES` preset tokens, font pairing, radius, WCAG ratios |
| 3 | `uxplanet-style-architect` (`.claude/skills/uxplanet-style-architect/SKILL.md`) | `LayoutSpec` | named UX Planet style, block variants, section cadence, root `motion` preset (reveal + hover), no-clone rule, landing `showcase` copy |
| 4 | `anti-slop-ui-auditor` (`.claude/skills/anti-slop-ui-auditor/SKILL.md`) | `AuditVerdict` | automated gates + Playwright at 390×844 / 1440×900, hover + reduced-motion, editor edit/drag check; `block` stops approval |

No client restaurant site is done until all four specs exist and the `AuditVerdict` is `pass` with every `checks` entry run.

## Color & typography steps (Shopify, "palette de couleurs pour site web")
1. Définir votre identité de marque — 3-5 adjectives, emotions, sector codes followed or broken on purpose.
2. Choisir une couleur principale — color psychology (warm = dynamic, cool = calm); `--primary` sourced from something real in the place.
3. Sélectionner des couleurs secondaires — "une ou deux" max, named relationship (complémentaires, analogues, triadiques, complémentaires divisées, monochromatique).
4. Déterminer la couleur d'arrière-plan — neutral tinted paper, or deep non-black for night venues; content first.
5. Choisir la couleur de la typographie — one body color, contrast ≥ 4.5:1 (enforced by `themes.test.ts`).

## Style diversity rules (UX Planet, "50 Design Styles Every Designer Should Know")
- Each site names one style from the article (current: Japandi, Farmhouse / Cottagecore, Tenebrism, Neo-Brutalism, Art Deco, Nautical, Luxury Typography, Light Academia, Bohemian, Mid-Century).
- Structure comes from block variants only (`Navbar.variant`, `Footer.variant`, `ShowcaseHero.layout`, `Story.layout`, `Gallery.layout`, `Menu.layout`, `tone`); see the variant list in `components-astryx.md`.
- No-consecutive-clone (in `RESTAURANTS` order): adjacent sites differ in navbar variant, home hero, footer variant and first-3 home blocks, `motion` and the `/carte` main `Menu.layout`; with 10 sites for 5 navbar variants and 5 motions, each navbar variant and each motion is used at most twice (approved 2026-11-22). Enforced by `prisma/restaurants/restaurants.test.ts`.
- Lock 1, zero repeated openings: the home block after the Navbar (`type:layout`) is distinct across **all** sites. Lock 2, one signature per site: `RestaurantSeed.signature` (`type` or `type:layout`) appears on that site and on no other. Both in `restaurants.test.ts`; the auditor also compares all openings side by side (`uxplanet-style-architect` §4b).
- Structure also comes from the signature blocks `Manifesto`, `Courses`, `SplitScene`, `Bento`, `Arrivals`, `WineList`, `Spread`, `Sauces` (any client can insert them; each demo is the only one using its signature).
- Motion: one root `motion` preset per site (`calm` / `warm` / `dramatic` / `brutal` / `deco`), CSS-only, hover via `motion-card` / `motion-media` / `motion-cta`; never shared by neighbours, at most twice across the demos (test-enforced).
- Editor usability: every seeded prop and array-item key must be a Puck field (`restaurants.test.ts`); a gap is fixed in the block, not in the test.
- Live references (One Page Love restaurant genre: TAB, 11 Bar, Nowa, Madie, The Devonshire, Le Petit Bleu, Monte) and how menus, wine, hours are staged: `uxplanet-style-architect` §4c–4d.
- Banned copy phrases live in the brief skill and in `BANNED` in `restaurants.test.ts` (change both together).

## Current assignments
| Site (`RESTAURANTS` order) | Style | Navbar | Home opening | Signature (`seed.signature`) | Footer | Motion |
|---|---|---|---|---|---|---|
| L'Atelier Nordique | Japandi (#11) | minimal | `ShowcaseHero:editorial` (photo bleeds right 3/5) | `Courses` (tasting timeline + producers) | simple | calm |
| Osteria Vecchia | Farmhouse / Cottagecore (#15) | ribbon | `ShowcaseHero:board` (photo + ardoise du jour) | `Gallery:notebook` (kitchen notebook) | columns | warm |
| Kuro Izakaya | Tenebrism (#30) | overlay (home opens on `spotlight`, other pages on `overlay`) | `ShowcaseHero:spotlight` | `SplitScene` (sticky counter photo) | wordmark | dramatic |
| Braise & Levain | Neo-Brutalism (#50) | bar | `Manifesto` (giant words + oven ticker) | `Menu:ticket` (counter sheet) | columns | brutal |
| Maison Marais | Art Deco (#17) | centered | `ShowcaseHero:poster` (framed, arched photo) | `Bento` (a day at the brasserie, 2×2 anchor) | wordmark | deco |
| Marée Basse | Nautical (#46) | ribbon (opening hours in the strip) | `ShowcaseHero:horizon` (huge name, tidal-flat band, tide times) | `Arrivals` (catch board) | columns | calm |
| Vermeil | Luxury Typography (#10) | overlay (every page opens on `diptych`/`overlay`) | `ShowcaseHero:diptych` (La Cave / La Table) | `WineList` (by region, 3 prices) | wordmark | dramatic |
| Le Cabinet | Light Academia (#43) | centered | `ShowcaseHero:entry` (dictionary entry) | `Menu:accordion` (tea index) | simple | deco |
| Sumac | Bohemian (#13) | bar | `ShowcaseHero:sheet` (statement + fact sheet + photo row) | `Spread` (mezze from above, numbered pins) | columns | warm |
| Friterie Pirotte | Mid-Century (#39) | minimal | `ShowcaseHero:pane` (order card + photo with status pill) | `Sauces` (sauce chart) | wordmark | brutal |

Palette note: izakaya uses ink text (`#140b09`) on vermilion `#e5533a`; on a near-black page no red reaches 4.5:1 against both the page and white text.

## Last audit
- The latest `AuditVerdict` lives in `.claude/skills/anti-slop-ui-auditor/last-audit.md`; replace it after each audit.
