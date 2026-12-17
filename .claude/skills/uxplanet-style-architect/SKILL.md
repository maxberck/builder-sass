---
name: uxplanet-style-architect
description: Decides a site's page structure and writes the LayoutSpec (Puck blocks, their order, variant/layout and root motion). Use when deciding the page structure of a site in this repo after BriefSpec and PaletteSpec exist, or when two sites look like clones, footers or contact forms look alike, or sections fall back on uniform card grids. Produces the LayoutSpec that anti-slop-ui-auditor checks.
when_to_use: Use after BriefSpec and PaletteSpec to pick the Tilda layout skeleton, UX Planet visual grammar, Puck block variants, and root motion ("architecture de page", "variantes Puck", "style UX Planet", "éviter les sites clones").
---

# Style Architect → `LayoutSpec`

Step 3 of 4 (skill `restaurant-design-pipeline`; hard rules: `.claude/rules/design-pipeline.md`). Inputs: `BriefSpec` + `PaletteSpec`; missing either → stop. Colors and fonts are not a layout: this step names a style and turns it into **geometry**, using block variants only (`references/block-catalog.md`; the current distribution: `references/site-assignments.md`).

## 0. Spatial Thesis (mandatory before block selection)
Before picking variants, read `references/layout.md`, `references/tilda-layout-skeletons.md`, and `references/style-grammar-50.md`. For any conflict style, also read `references/zero-blur-translations.md`. State in 5 lines:
1. The primary reading or task path.
2. What belongs together by proximity vs what must separate (use spacing before adding containers/cards).
3. Which element leads and which supports (verified with a squint test).
4. The intended density and spacing cadence (4-unit base, contrasting tight and generous intervals — never one repeated gap everywhere).
5. How the layout adapts structurally at `390px`, `768px`, and `1440px` without collapsing every section into identical full-width stacks.

## 1. Name the style on four layers
One value per layer; a blank layer is where template fatigue gets in.
| Layer | What to write |
|---|---|
| 1 Movement | Read `references/style-grammar-50.md` (aesthetic skin) and `references/tilda-layout-skeletons.md` (structural skeleton). Name both explicitly. For conflict styles (Aurora, Glassmorphism, Neo Frutiger Aero, Synthwave, Cybercore, Vaporwave), apply `references/zero-blur-translations.md` verbatim. Name the nearest of the five AI-default looks (`references/craft-floor.md`) and how this site diverges. |
| 2 Grid | where the photo, the name and the data sit: asymmetric split, photo band, 2x2, ruled rows, folio, fixed rail, measured axis… |
| 3 Surface | token fields, hairlines, 2 px rules, solid panels. Name what replaces the card on every info section |
| 4 Type | PaletteSpec `fonts` + `details`, and one named treatment for opening, signature, pre-footer, form, footer |

## 1a. Concept carriers (hard, all sites)
A concept reaches the screen through five carriers: **type**, **grid & rhythm**, **surfaces**, **real photographs** (a dish where a dish is meant), **real data** (`conceptData`: hours, °C, %, mm, ml). Write the carrier per block in `carriers`. A mark that plots a number and prints it (a bar as long as the lead time, a pH line) is data. When a client asks for a drawn look (pop, kawaii, heraldic, comic), answer with the carrier that gives the same energy: flat saturated field, giant word, one huge price, dish photos at unequal sizes.
Icons appear inside controls and as the `HoursAndAddress` markers. Every demo sets root `ornaments: "none"`; a block that still contains a drawn element marks it `data-ornament` (`""` = hidden, `"shape"` = keeps its content, loses the shape).

## 1b. Restaurant-type routing
| Concept type | First screen answers | Signature comes from | Pre-footer role (§4e) |
|---|---|---|---|
| Counter / bistro / canteen | what's on, how long, how much | the day's board, the week | when to come, house rules |
| Wine / cellar / cheese | what's open, by the glass, who made it | the list itself (region, age, plot) | a statement, tasting dates |
| Bakery / pâtisserie | what's out, when, until it runs out | oven hours, lead times | order lead times |
| Late-night / street | open now? until when? how to order | the order, the night's timeline | the last call |
| Tasting room | one idea, the seats, the price | the sequence | the booking rule, one line |

Two sites of the same type differ on all four layers.

## 2. Pick a geometry per zone
Choose by **where things sit**, and look at the neighbours' rendered pages, not at their variant names.

| Zone | Choices | Rule |
| --- | --- | --- |
| Navbar | `bar` `minimal` `centered` `ribbon` `overlay` `split` `stacked` `rail` `index` `action` `dock` `contents` `drawer` | `action` / `rail` / `dock` / `drawer` carry the booking button; `contents` needs a checkable fact per link (`links[].note`); `overlay` needs a photo hero on home; keep mobile targets >= 44x44px (WCAG 2.5.5, minimum 24x24px AA) |
| Opening | any `ShowcaseHero` layout free in Lock 1 | text-left / photo-right is the most used silhouette: pick another first; at `390px`, avoid collapsing into the same `heading -> copy -> stacked CTAs` stack by keeping the signature visual/type visible above the fold or varying mobile order |
| Page headers | `title` (type), `facts` (data table), `band` (photo strip), `overlay` (dark photo), `split`, `centered`, `editorial`, or open on the page's own `Menu` / `Gallery` / `Story` (h1) | a site never repeats a header; at most one `overlay` per site |
| Menu | `lead` / `gazette` (dish photos + ruled prices) first; `list`, `columns`, `cards`, `accordion` | `cards` only when most dishes have a photo; dishes without one become ruled rows |
| Dates | `years`, `sentence`, `photos`, `chronology` | `chronology` is nearly at its cap: pick it last |
| Info | `numbered` (steps), `ruled` / `margin` (rules), `lead`, hours `address` / `table` / `halves` first, then `ruled` / `card` / `board` | stage `practical.form`; `Features:cards` and `ContactForm:stacked` are for old client pages; when cards are clickable, put `<a href>` on the heading and stretch the hit area with `::after` instead of wrapping the whole card in `<a>` (`Inclusive Components`) |
| Photos | `grid`, `featured`, `masonry`, `strip` (static row of unequal photos), `notebook` | everything is visible without scrolling sideways; "a carousel" is answered with `strip` or a wrapped spread (no auto-rotating carousel without a pause/stop control per W3C APG / WCAG 2.2.2) |
| Form | 72 `ContactForm` layouts (`references/style-inventory.md` lists every look by aesthetic); tell them apart by where heading, fields and notes sit | single vertical column with persistent external labels (never placeholder-only) and proximity grouping (`NN/g`); 0-5 notes, only those with a lead time or a group size; the count differs from the neighbour's |
| Footer | what leads (hours, address, brand, house line, photo) and where | <= 2 IA levels, clear labels, never collapsed in an accordion (`NN/g`); vary dominant geometry (`colophon`, `wordmark`, `ledger`, `split`); used by two sites at most, never neighbours |

## 3. Locks (enforced by `prisma/restaurants/restaurants.test.ts`, which owns every number)
- Neighbours in `RESTAURANTS` order differ in navbar, opening, footer, first 3 home blocks, motion, `/carte` menu, form, pre-footer, last `/contact` block.
- Lock 1: every home opening is unique. Lock 2: `seed.signature` (`type` or `type:layout`) is on one site only. A card grid with a new border is not a signature.
- Page skeletons differ inside 5 consecutive sites; page lengths and the signature's slot differ from the neighbour's; adjacent sections never share a `tone`.
- Palettes: `themes.test.ts` measures the distance between presets and counts the red-on-paper family.
- Signature mechanism (auditor): neighbours never stage their data the same way (list, timeline, axis, chart, table, calendar, tiers, price wall, sequence, protocol, typology, bands…), and no three sites in a row are all charts.

## 4. Rhythm & staging
- Page length follows the concept: 3-block homes for tasting rooms and late counters, 5 for dense counters and cellars; a 1-block `/carte` is a legitimate contrast. Move existing blocks between pages before writing new ones.
- At most one `tone: "primary"` band per page. Only `Story`, `Menu`, `Gallery`, `HoursAndAddress`, `ContactForm` take the page `h1`.
- The home first screen at 390 shows a photo or the food, the name and the main action. Measure it (auditor §2).
- Wine is its own object (`WineList`), never `pairing` text. Walk-in venues state hours in the first screen.
- `dock` fixes a bar at the bottom: no opening that puts its main action in the last 4.5rem of the screen.
- Fixed `rail` navbars narrow the page: avoid openings that use `100vw` maths with it.

## 4e. Pre-footer zone
`preFooter` names the block before the footer and its **role**: `when`, `plan`, `rule`, `loyalty`, `statement`, `info`, `story`. It never repeats the footer's content or surface.

## 5. Motion
Root `motion`: `calm` fade · `warm` 12px rise · `dramatic` up from dark · `brutal` stamp in 3 steps, first step at once · `deco` symmetric curtain · `ink` a pale proof takes its ink · `lift` a hard edge going up. A section is complete once 120 px of it are in (`globals.css`); no preset may widen that window.
UI transitions stay <= 300ms (`150-250ms` in `Operate` surfaces) with custom `ease-out` curves — never `ease-in` — and popovers/menus animate from `scale >= 0.9` with `transform-origin` anchored on their trigger (`Emil Kowalski`). Under `@media (prefers-reduced-motion: reduce)` (WCAG 2.2 SC 2.3.3 / Technique C39), disable non-essential motion or fall back to a `0ms` / opacity-only transition.
Repository Puck gate (active until `variants.test.ts` is explicitly relaxed in code): hover is an ink, border, underline or light cue on `motion-card` / `motion-media` / `motion-cta`; nothing moves, in any preset. Shadows are 0-blur at rest and on hover; no blur filter, no glass. Entrances use transform / opacity / filter / clip-path, vertical only. The first block after the navbar never reveals; reduced motion and the editor disable reveals. Gates: `variants.test.ts`.

## Output — fenced YAML, all keys required
```yaml
LayoutSpec:
  slug: kuro-izakaya
  style: "Tenebrism"
  concept: late-night
  layers: { movement: "Tenebrism", grid: "sticky split", surface: "no borders, inverse board", type: "Mincho heads, mono times" }
  preFooter: { block: "HoursAndAddress:board", role: info }
  character: "Nuit noire, photo plein cadre, lecture au comptoir"
  carriers: { opening: "photo + type", signature: "photo + data", preFooter: "type", footer: "surface + type", contact: "type" }
  navbar: overlay
  headers: { "/carte": title, "/histoire": band, "/contact": none }   # all different
  footer: { variant: wordmark, leads: "brand, full width" }
  contact: { layout: split, notes: 2, geometry: "notes left, fields right" }
  cards: { "/carte Features": none }
  motion: dramatic
  hover: "images light up"
  opening: ShowcaseHero:spotlight
  signature: SplitScene
  silhouette: "Noir presque total, une seule photo décentrée, le nom à la verticale"
  pages: { "/": [ShowcaseHero:spotlight, SplitScene, Menu:cards:muted, HoursAndAddress:board] }
  skeleton: { "/": [SIG, Menu, HoursAndAddress], "/carte": [Menu], "/histoire": [Gallery, Story], "/contact": [HoursAndAddress, ContactForm] }
  differsFrom: { osteria-vecchia: [navbar, header, footer geometry, form geometry, motion] }
  skeletonType: "Editorial Style"      # one of the 9 Tilda skeletons
  styleFidelityMarkers:                # 3 verifiable DOM/CSS markers checked by probes.js
    - "dark ground L <= 0.20 (Tenebrism)"
    - "single lit photo focal point"
    - "0px blur shadows, no uniform card grid"
```
`motion` and `signature` go to the seed fields of the same name; `style`, `layers`, `character` to `showcase` (`kit.ts`).

Handoff: the engineer writes the seed and never invents a variant inline: a missing one is added to the block (optional value, old default unchanged), to `references/block-catalog.md` and to `variants.test.ts`. Next: **anti-slop-ui-auditor**.
