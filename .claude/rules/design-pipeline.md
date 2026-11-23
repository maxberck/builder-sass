# Restaurant Design Pipeline (anti-slop)

Four project skills in `.claude/skills/`, run **in this order**. Each one outputs a fenced YAML spec that the next one requires; a missing key sends the work back one step.

| # | Skill (file) | Output | Owns |
|---|---|---|---|
| 1 | `restaurant-brief-strategist` (`.claude/skills/restaurant-brief-strategist/SKILL.md`) | `BriefSpec` | positioning, service facts, real French menu + prices, page purposes, voice, banned phrases |
| 2 | `brand-color-typography-director` (`.claude/skills/brand-color-typography-director/SKILL.md`) | `PaletteSpec` | `THEMES` preset tokens, font pairing, radius, WCAG ratios |
| 3 | `uxplanet-style-architect` (`.claude/skills/uxplanet-style-architect/SKILL.md`) | `LayoutSpec` | named style on 4 layers + 6-dimension matrix (footer, contact, card replacement), block variants, section cadence, root `motion` preset (reveal + hover), no-clone rule, landing `showcase` copy |
| 4 | `anti-slop-ui-auditor` (`.claude/skills/anti-slop-ui-auditor/SKILL.md`) | `AuditVerdict` | automated gates + Playwright at 390×844 / 1440×900, hover + reduced-motion, template-fatigue side-by-side, editor edit/drag check; `block` stops approval |

No client restaurant site is done until all four specs exist and the `AuditVerdict` is `pass` with every `checks` entry run.

## Color & typography steps (Shopify, "palette de couleurs pour site web")
1. Définir votre identité de marque — 3-5 adjectives, emotions, sector codes followed or broken on purpose.
2. Choisir une couleur principale — color psychology (warm = dynamic, cool = calm); `--primary` sourced from something real in the place.
3. Sélectionner des couleurs secondaires — "une ou deux" max, named relationship (complémentaires, analogues, triadiques, complémentaires divisées, monochromatique).
4. Déterminer la couleur d'arrière-plan — neutral tinted paper, or deep non-black for night venues; content first.
5. Choisir la couleur de la typographie — one body color, contrast ≥ 4.5:1 (enforced by `themes.test.ts`).

## Four-layer studio nomenclature, routing, pre-footer
- Every site is named on four layers: aesthetic movement, spatial architecture & grid, surface/border/card alternative, typographic & component vocabulary (`uxplanet-style-architect` §1, full verified UX Planet list there).
- The restaurant concept type (`counter`, `cellar`, `bakery`, `late-night`, `tasting`) comes first in the BriefSpec and routes structure and signature (`uxplanet-style-architect` §1b).
- Pre-footer zone (the home block before the `Footer`): named in the LayoutSpec `preFooter` with a role; neighbours differ, each `type:layout` closes at most two homes, never repeats the footer's content or surface (`uxplanet-style-architect` §4e, auditor rule `pre-footer`).
- Research sources 2026-11-22: UX Planet and Aesthetics Wiki read in Playwright (plain fetch refused, 403/402); One Page Love restaurant entries, Typewolf, Awwwards listings via fetch; CARI Institute and Godly gave no usable content (JS-only index, redirect). 2026-11-23: One Page Love restaurant genre re-read in Playwright (only new entry: Fridges Market, cached copy, offline live), UX Planet's 50 names re-read (unused list in `uxplanet-style-architect` §1).

## Style diversity rules (UX Planet, "50 Design Styles Every Designer Should Know")
- Each site names one style from the article (current: Japandi, Farmhouse / Cottagecore, Tenebrism, Neo-Brutalism, Art Deco, Nautical, Luxury Typography, Light Academia, Bohemian, Mid-Century, Art Nouveau, Utilitarian, Swiss International / Modular Typography, Memphis, Wabi Sabi, South West / Wild West, Victorian, Steampunk, Pointillism, Neoclassical).
- Structure comes from block variants only (`Navbar.variant`, `Footer.variant`, `ShowcaseHero.layout`, `Story.layout`, `Gallery.layout`, `Menu.layout`, `tone`); see the variant list in `components-astryx.md`.
- No-consecutive-clone (in `RESTAURANTS` order): adjacent sites differ in navbar variant, home hero, footer variant, first-3 home blocks, `motion`, the `/carte` main `Menu.layout`, the `ContactForm.layout`, the home pre-footer (`type:layout` of the block before the Footer) and the last block of `/contact` (form vs hours, so neighbours alternate); with 20 sites for 5 navbar variants and 5 motions, each navbar variant and each motion is used at most 4 times (approved 2026-11-23; was 3 for 15 sites). Enforced by `prisma/restaurants/restaurants.test.ts`.
- Lock 1, zero repeated openings: the home block after the Navbar (`type:layout`) is distinct across **all** sites. Lock 2, one signature per site: `RestaurantSeed.signature` (`type` or `type:layout`) appears on that site and on no other. Both in `restaurants.test.ts`; the auditor also compares all openings side by side (`uxplanet-style-architect` §4b).
- Structure also comes from the signature blocks `Manifesto`, `Courses`, `SplitScene`, `Bento`, `Arrivals`, `WineList`, `Spread`, `Sauces`, `Vitrine`, `Specs`, `Affinage`, `Timetable`, `Almanac`, `Pit`, `Strata`, `RoastCurve`, `FlavourMap`, `Glassware` (any client can insert them; each demo is the only one using its signature).
- Template fatigue: footers, contact forms and info sections follow the style row of the 6-dimension matrix (`uxplanet-style-architect` §2). Neighbours differ in `ContactForm.layout`; each `Footer.variant`, `ContactForm.layout` and home pre-footer `type:layout` is used at most twice; no demo uses `Features:cards` or `ContactForm:stacked`, and every `HoursAndAddress` names its layout (`restaurants.test.ts`). `Footer simple` stays in the library, unused by demos.
- Motion: one root `motion` preset per site (`calm` / `warm` / `dramatic` / `brutal` / `deco`), CSS-only, hover via `motion-card` / `motion-media` / `motion-cta`; never shared by neighbours, at most 4 times across the 20 demos (test-enforced).
- Signature mechanism (auditor): neighbours never stage their signature the same way (list, timeline, axis, chart, gantt, scatter, section, levels, photo-pins, case, ring, board, table, specimen), and no three sites in a row are all charts (`uxplanet-style-architect` §3).
- Editor usability: every seeded prop and array-item key must be a Puck field (`restaurants.test.ts`); a gap is fixed in the block, not in the test.
- Live references (One Page Love restaurant genre: TAB, 11 Bar, Nowa, Madie, The Devonshire, Le Petit Bleu, Monte) and how menus, wine, hours are staged: `uxplanet-style-architect` §4c–4d.
- Banned copy phrases live in the brief skill and in `BANNED` in `restaurants.test.ts` (change both together).

## Current assignments
| Site (`RESTAURANTS` order) | Style | Navbar | Home opening | Signature (`seed.signature`) | Footer | Contact | Info sections | Motion |
|---|---|---|---|---|---|---|---|---|
| L'Atelier Nordique | Japandi (#11) | minimal | `ShowcaseHero:editorial` (photo bleeds right 3/5) | `Courses` (tasting timeline + producers) | colophon | split | `Features:ruled`, hours `ruled` | calm |
| Osteria Vecchia | Farmhouse / Cottagecore (#15) | ribbon | `ShowcaseHero:board` (photo + ardoise du jour) | `Gallery:notebook` (kitchen notebook) | columns | letter | hours `card` | warm |
| Kuro Izakaya | Tenebrism (#30) | overlay (home opens on `spotlight`, other pages on `overlay`) | `ShowcaseHero:spotlight` | `SplitScene` (sticky counter photo) | wordmark | split | hours `board` | dramatic |
| Braise & Levain | Neo-Brutalism (#50) | bar | `Manifesto` (giant words + oven ticker) | `Menu:ticket` (counter sheet) | ledger | slip | `Features:numbered`, hours `ruled`, `ProductGrid` (hard-shadow cards) | brutal |
| Maison Marais | Art Deco (#17) | centered | `ShowcaseHero:poster` (framed, arched photo) | `Bento` (a day at the brasserie, 2×2 anchor) | plaque | plaque | `Features:chronology`, hours `card` | deco |
| Marée Basse | Nautical (#46) | ribbon (opening hours in the strip) | `ShowcaseHero:horizon` (huge name, tidal-flat band, tide times) | `Arrivals` (catch board) | columns | logbook | `Features:lead`, hours `ruled` (moved above the photo strip), pre-footer `Coda:calendar` (plateaux) | calm |
| Vermeil | Luxury Typography (#10) | overlay (every page opens on `diptych`/`overlay`) | `ShowcaseHero:diptych` (La Cave / La Table) | `WineList` (by region, 3 prices) | wordmark | letter | hours `card` | dramatic |
| Le Cabinet | Light Academia (#43) | centered | `ShowcaseHero:entry` (dictionary entry) | `Menu:accordion` (tea index) | colophon | plaque | `Features:ruled`, hours `ruled` (moved above the gallery), pre-footer `Coda:rules` (reading-room rules) | deco |
| Sumac | Bohemian (#13) | bar | `ShowcaseHero:sheet` (statement + fact sheet + photo row) | `Spread` (mezze from above, numbered pins) | ledger | logbook | `Features:numbered`, hours `card` | warm |
| Friterie Pirotte | Mid-Century (#39) | minimal | `ShowcaseHero:pane` (order card + photo with status pill) | `Sauces` (sauce chart) | receipt | slip | `Features:lead`, hours `board` | brutal |
| Lierre | Art Nouveau (#18) | centered | `ShowcaseHero:vitrail` (curved window on a mosaic band, today's case) | `Vitrine` (glass shelves, hanging price tags) | frieze | vignette | `Features:chronology`, hours `card`, pre-footer `Coda:calendar` (cake lead times) | deco |
| Bouillon Midi | Utilitarian (#38) | bar | `ShowcaseHero:label` (equipment plate, crop-marked photo) | `Specs` (bowls on embossed label tape) | manifest | workorder | `Features:numbered` + `lead`, hours `board`, pre-footer `Coda:rules` (counter rules) | brutal |
| Alpage | Swiss International / Modular Typography (#49) | minimal | `ShowcaseHero:raster` (12-col guides, flush-left name, index) | `Affinage` (0–36-month maturity axis) | grid | index | `Features:ruled` + `chronology`, hours `ruled`, pre-footer `Coda:statement` | calm |
| Cantine du Canal | Memphis (#12) | ribbon (price + service hours in the strip) | `ShowcaseHero:collage` (circle photo among shapes, sticker) | `Timetable` (Mon–Fri × soup/main/veggie/dessert) | stamp | pop | `Features:numbered`, hours `card`, pre-footer `Coda:affluence` (rush-hour bars) | warm |
| Cendre | Wabi Sabi (#44) | overlay (home opens on `fragment`, other pages on `overlay`) | `ShowcaseHero:fragment` (torn photo, two words in the void) | `Almanac` (one vegetable per month on an ensō) | ember | ash | `Features:ruled`, hours `ruled`, pre-footer `Coda:booking` | dramatic |
| La Fosse | South West / Wild West (#45) | ribbon (pit hours in the strip) | `ShowcaseHero:plank` (branded name over a photo plank, hanging tag) | `Pit` (cuts as bars from smoke to ready) | brand | tag | `Features:numbered` + `chronology`, hours `ruled`, pre-footer `Coda:affluence` | brutal |
| Maison Ghislain | Victorian (#16) | centered | `ShowcaseHero:cameo` (oval photo, name on a ribbon, playbill) | `Strata` (praline cross-sections in mm) | bill | vignette | `Features:ruled` + `chronology`, hours `card`, pre-footer `ContactForm:vignette` (ballotin order) | deco |
| Brûlerie de la Batte | Steampunk (#34) | bar | `ShowcaseHero:porthole` (riveted round photo, brass dial) | `RoastCurve` (3 roast profiles + table) | manifest | docket | `Features:ruled` + `chronology`, hours `board`, pre-footer `Coda:punch` (loyalty card) | calm |
| Pistil | Pointillism (#32) | overlay (home opens on `dots`, other pages on `overlay`) | `ShowcaseHero:dots` (photo through a dot mask) | `FlavourMap` (12 flavours on two axes) | stamp | pop | `Features:lead` + `numbered`, hours `card`, pre-footer `Coda:statement` (« dès 14 °C ») | warm |
| Le Péristyle | Neoclassical (#1) | minimal | `ShowcaseHero:colonnade` (carved name, photo in 5 shafts) | `Glassware` (each beer in its glass) | receipt | index | `Features:chronology` + `ruled`, hours `ruled`, pre-footer `Story:quote` (a regular) | dramatic |

Home pre-footers: Nordique `HoursAndAddress:ruled`, Osteria `ContactForm:letter`, Kuro `HoursAndAddress:board`, Braise `HoursAndAddress:ruled`, Marais `Menu:list`, Marée `Coda:calendar`, Vermeil `HoursAndAddress:card`, Cabinet `Coda:rules`, Sumac `HoursAndAddress:card`, Friterie `HoursAndAddress:board`, Lierre `Coda:calendar`, Bouillon `Coda:rules`, Alpage `Coda:statement`, Canal `Coda:affluence`, Cendre `Coda:booking`, Fosse `Coda:affluence`, Ghislain `ContactForm:vignette`, Batte `Coda:punch`, Pistil `Coda:statement`, Péristyle `Story:quote`. `/contact` closes alternately on hours (odd positions) and on the form (even), after the 2026-11-22 swaps on Braise, Marais and Marée.
Cendre vs L'Atelier Nordique (both calm, Japanese-rooted): Nordique = bone paper, hairlines, air, light serif; Cendre = ash field, grain, torn crops, heavy soft serif, dark. Never converge them.

Palette note: izakaya uses ink text (`#140b09`) on vermilion `#e5533a`; on a near-black page no red reaches 4.5:1 against both the page and white text.

## Last audit
- The latest `AuditVerdict` lives in `.claude/skills/anti-slop-ui-auditor/last-audit.md`; replace it after each audit.
