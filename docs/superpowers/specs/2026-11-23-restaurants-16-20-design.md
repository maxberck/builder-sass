# Demo sites 16–20 — design

Approved 2026-11-23 (silhouette pitch + "raise navbar and motion caps to 4").

## Intent
Five more restaurant demos for the landing `#modeles` gallery (20 total), each one a structure no other demo has, so a prospect scrolling the gallery never sees a reskin. Same pipeline as sites 1–15 (`.claude/rules/design-pipeline.md`): BriefSpec → PaletteSpec → LayoutSpec → AuditVerdict.

## Goals / non-goals / anti-goals
- Goals: 5 new openings, 5 new signature blocks, 2 new footers, 2 new contact layouts, 1 new pre-footer layout, 5 presets + 5 fonts; all Puck-editable; old pages render unchanged.
- Non-goals: landing redesign (only the `#modeles` heading copy changes: "Vingt restaurants, vingt structures"; `wideCard` already balances 20 cards: lg first card wide = 7 full rows, md first + last wide = 11 full rows), new navbar variants, new motion presets.
- Anti-goals: a signature that is a card grid with a new border; three chart-like signatures in a row; English filler or banned phrases in copy; per-block keyframes/JS animation.

## Approaches considered
1. **Raise navbar/motion caps to 4 (picked).** 5 × 4 = 20: each variant/preset used exactly 4 times, neighbour rule unchanged. No new code.
2. Keep cap 3, add a 6th navbar variant and a 6th motion. More variety, two more pieces to build and audit. Rejected by the user.
3. Reuse existing hero layouts/signatures with new copy. Breaks lock 1 / lock 2. Rejected.

## Rule changes (documented in design-pipeline.md, uxplanet-style-architect §3, restaurants.test.ts)
- `N = 20`; `capped("navbar", 4)`, `capped("motion", 4)`; footer / contact / pre-footer caps stay at 2.
- Overlay navbar allowlist gains `dots`.
- Signature mechanism (auditor rule, added in Phase 1): 15 ring → 16 gantt → 17 section → 18 chart → 19 scatter → 20 specimen.

## The five sites (RESTAURANTS order 16–20)

| | La Fosse | Maison Ghislain | Brûlerie de la Batte | Pistil | Le Péristyle |
|---|---|---|---|---|---|
| slug / id | `la-fosse` / `demo-resto-fosse` | `maison-ghislain` / `demo-resto-ghislain` | `brulerie-batte` / `demo-resto-batte` | `pistil` / `demo-resto-pistil` | `le-peristyle` / `demo-resto-peristyle` |
| concept | counter | bakery | cellar | counter | late-night |
| style | South West / Wild West #45 | Victorian #16 | Steampunk #34 | Pointillism #32 | Neoclassical #1 |
| grid | horizontal planks | symmetric axis | plates bolted on a grid | open field | entablature + colonnade |
| surface | kraft, burnt rules, 0px | engraved rules, oval cameo, ribbon | brass rings, rivets, coal | halftone dots, no frames | marble paper, engraved hairlines |
| type | Bevan + Instrument, mono weights | IM Fell English + EB Garamond, small caps | Spectral SC + Instrument, mono temps | Fredoka + Instrument | Cinzel + Lora |
| preset | `fosse` | `ghislain` | `batte` | `pistil` | `peristyle` |
| navbar | ribbon | centered | bar | overlay | minimal |
| opening | `ShowcaseHero:plank` | `ShowcaseHero:cameo` | `ShowcaseHero:porthole` | `ShowcaseHero:dots` | `ShowcaseHero:colonnade` |
| signature | `Pit` (gantt) | `Strata` (section) | `RoastCurve` (chart) | `FlavourMap` (scatter) | `Glassware` (specimen) |
| pre-footer · role | `Coda:affluence` · when | `ContactForm:vignette` · plan | `Coda:punch` · loyalty | `Coda:statement` · statement | `Story:quote` · story |
| contact | `tag` (new) | `vignette` | `docket` (new) | `pop` | `index` |
| `/contact` ends on | form | hours | form | hours | form |
| footer | `brand` (new) | `bill` (new) | `manifest` | `stamp` | `receipt` |
| `/carte` Menu | columns | cards | list | columns | cards |
| motion | brutal | deco | calm | warm | dramatic |

Neighbour check against Cendre (15: overlay / fragment / Almanac / ember / ash / dramatic / Coda:booking / Menu:list / hours last): all dimensions differ, and every pair 16→20 differs on every locked dimension.

## Briefs (BriefSpec essentials)
- **La Fosse** — Rue Ropsy-Chaudron 24, 1070 Anderlecht, beside the Abattoirs market. Texas-style smokehouse run by a butcher's daughter; pit lit at 5 h with oak and beech, served from 11 h 30 until sold out, Thursday–Sunday. Sold by weight: brisket 7,50 €/100 g, pulled pork 5,20 €, spare ribs 6,40 €, sausage with Abattoirs pork 4,80 € the piece, sides 4–6 €. localFlavour: the pit board (what went in at what time, ready when). closing (when): "La file commence à 11 h 15 le samedi ; brisket épuisé vers 13 h 30." Voice: sec, précis, généreux. "On ouvre la fosse à 11 h 30. On la ferme quand il n'y a plus rien."
- **Maison Ghislain** — Rue de Rollebeek 9, 1000 Bruxelles (Grand Sablon). Chocolatier since 1891, fourth generation, pralines made in the back workshop. Ballotins 250 g 22 €, 500 g 42 €, 1 kg 80 €; single pralines 1,90 €; mendiants, manons, orangettes. localFlavour: the cross-section of each praline (shell, ganache, praliné thicknesses). closing (plan): ballotin orders 48 h ahead, Saint-Nicolas / Pâques lists open in advance. Voice: courtois, exact, un peu suranné.
- **Brûlerie de la Batte** — Quai de la Batte 31, 4000 Liège. Roaster with a 1931 Probat drum, roasts Tuesday and Friday at 10 h; coffee bar + beans by 250 g (9–16 €), espresso 2,40 €, filtre 3,20 €. localFlavour: roast curves per bean (first crack, drop). closing (loyalty): punch card, 9 coffees and the 10th offered; bean subscription. Voice: technique, patient, liégeois. Sunday market on the quai.
- **Pistil** — Place Flagey 18, 1050 Ixelles. Ice-cream counter: 12 flavours a day churned at 8 h, cone 1 boule 3,20 €, 2 boules 5,40 €, pot 500 ml 11 €. localFlavour: the day's flavour map (tangy ↔ creamy, gentle ↔ intense). closing (statement): "Ouvert dès qu'il fait 14 °C." Voice: vif, gourmand, concret.
- **Le Péristyle** — Rue Henri Maus 7, 1000 Bruxelles, under the columns of the Bourse. Beer café since 1903: 12 taps, 140 bottles, gueuze from Lembeek, open till 2 h (3 h Friday/Saturday). Croque, tartine au fromage blanc, boulettes. localFlavour: the glass each beer is served in. closing (story): a regular's line. Voice: nocturne, cultivé, bruxellois.

Banned phrases: the shared list (`BANNED`), plus per site: "authentique barbecue américain", "fondant en bouche", "élixir", "nectar", "rafraîchissant à souhait", "temple de la bière".

## Palettes (PaletteSpec essentials; every pair ≥ 4.5:1, checked by themes.test.ts)
- `fosse`: kraft `#efe3cf`, ink `#22170f`, primary brick-ember `#8f2f14` (the pit's brick lining), muted `#e2d1b3`, radius 0. Heading Bevan (heavy slab).
- `ghislain`: paper `#f3ebdd`, cacao ink `#2a1712`, primary oxblood ribbon `#6e1a2b` (the ballotin ribbon), muted `#e9dcc6`, radius 0.125rem. IM Fell English + EB Garamond.
- `batte`: coal `#16130f`, steam `#ede3cf`, primary brass `#c08a3e` (the drum's brass plate; ink text on it), muted `#262119`, radius 0.375rem. Spectral SC.
- `pistil`: cream `#fbf5ea`, ink `#1d1a26`, primary strawberry `#b3264e`, muted pistachio `#d9ecd5`, radius 1.25rem. Fredoka.
- `peristyle`: marble `#f1eee7`, ink `#1b1d22`, primary Pompeian red `#8c2b1f` (the café's painted ceiling), muted `#e4dfd3`, radius 0. Cinzel + Lora.

## New pieces (all optional props, unknown values fall back to the old default)
- **ShowcaseHero layouts** (in `HeroLayouts.tsx` `moreHero`, existing props only): `plank` (huge slab name over a wide photo plank with burnt inner edge, `note` as a hanging tag, `board` as pit times), `cameo` (symmetric: oval photo in a double engraved frame, name on a ribbon, `board` as playbill lines), `porthole` (round photo in a riveted ring, `note` on a brass dial, `board` as plate rows), `dots` (photo rendered through a halftone dot mask, name in the empty space; overlay-navbar safe), `colonnade` (name carved between entablature rules, one photo masked into 5 column shafts). No photo → one column.
- **Signature blocks** (category Restaurant, each with its own Puck fields, empty arrays render nothing):
  - `Pit`: `start`/`end` hours (numbers), `cuts[]` (`name`, `lit`, `ready` numbers, `wood`, `price`, `status`; « épuis » strikes). Bars placed by `hourPct` (clamped 0–100), times read out as text.
  - `Strata`: `pralines[]` (`name`, `price`, `note`, `layers[]` (`name`, `mm` number)). A dome cut in half, layer heights proportional to mm, tokens only.
  - `RoastCurve`: `minutes`, `maxTemp` (numbers), `roasts[]` (`name`, `origin`, `points` text "min:temp" pairs, `crack`, `drop` numbers). SVG polylines with dash patterns (not colour alone), plus a data table.
  - `FlavourMap`: axis labels (`xLow`, `xHigh`, `yLow`, `yHigh`), `flavours[]` (`name`, `x`, `y` 0–100, `note`, `status`). Pointillist dots + numbered legend; reuses `clampPct` / `pinsOverlap` from `Spread` (390 px gate in `restaurants.test.ts`).
  - `Glassware`: `glasses[]` (`name`, `brewery`, `style`, `abv`, `glass` select tulip/chalice/flute/stange/snifter/pint, `ebc` number, `price`). SVG glass silhouettes filled with the beer colour from `ebcColor(ebc)` (physical colour scale, the only hex in a block, documented), numbered legend.
- **Footer**: `brand` (round branding-iron mark + ruled fact rows on kraft), `bill` (Victorian playbill: centered stacked lines in alternating sizes, ornament rules).
- **ContactForm**: `tag` (kraft tag with clipped corners and a punched hole, mono captions), `docket` (roasting docket: N°/date header cells, diamond-bullet notes, boxed inputs).
- **Coda**: `punch` (loyalty card: one hole per item, the last one marked as the offered one).
- **Fonts**: Bevan, IM Fell English, Spectral SC, Fredoka, Cinzel via `next/font/google`, `preload: false`.

## Left to the builder
Exact copy, photo choice (Unsplash, HEAD 200 + eyeballed), secondary page compositions within the locks, info-section layouts per style row.
