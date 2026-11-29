---
name: uxplanet-style-architect
description: Use when deciding the page structure of a site in this repo — which Puck blocks, in which order, with which variant/layout (Navbar, Footer, ShowcaseHero, Story, Gallery, Menu, Features, ContactForm, HoursAndAddress) — after BriefSpec and PaletteSpec exist, or when two sites look like clones, footers or contact forms look alike, or sections fall back on uniform card grids. Produces the LayoutSpec that anti-slop-ui-auditor checks.
---

# Style Architect → `LayoutSpec`

Step 3 of 4 (`.claude/rules/design-pipeline.md`). Inputs: `BriefSpec` + `PaletteSpec`; missing either → stop. Colors and fonts are not a layout: this step names a style and turns it into **structure**, using block variants only (list and props: `.claude/rules/components-astryx.md`).

## 1. Name the style on four layers
Write one value per layer. A layer left blank is where template fatigue gets in.

| Layer | Vocabulary (studio terms) |
|---|---|
| **1 Aesthetic movement** | the UX Planet name + number (article: `uxplanet.org/50-design-styles-every-designer-should-know-for-better-prompting-56c09d55db62`, readable in Playwright only). Used: Neoclassical #1, Baroque #2 (gilt frames, damask, C-scrolls; never acanthus, that is Neoclassical's sibling), Filigree #5, Pixel Art #8, Conceptual Sketch #9, Luxury Typography #10, Japandi #11, Memphis #12, Bohemian #13, Shabby Chic #14, Farmhouse/Cottagecore #15, Victorian #16, Art Deco #17, Art Nouveau #18, Kitsch #20, Bauhaus #22 (grid-locked primary shapes, never tilted), Pop Art #27 (comic panels, balloons, flat bursts; no Ben-Day dots), Graffiti #29 (spray, stencil, drips, tally marks; no paper strips), Tenebrism #30, Gothic #31 (manuscripts and pointed arches, kept apart from Tenebrism's single light), Pointillism #32, Mixed Media #33, Steampunk #34, Kawaii #35 (soft blobs, die-cut stickers, tiny faces), Surrealism #37, Utilitarian #38, Mid-Century #39, Scrapbook #40 (photo corners, ink date stamps, album gutter; no tape, that is Mixed Media), Light Academia #43, Wabi Sabi #44, South West / Wild West #45, Nautical #46, Rebus #47, Modular Typography #49 (as Swiss International), Neo-Brutalism #50. Ethereal #4 (mist, pale washes, no blur, no glass) and Anthropomorphic #7 (1930s rubber-hose characters: pie-cut eyes, gloves; never Kawaii's soft faces) used by sites 36-37 (2026-11-28): the article is exhausted for restaurants. **Extended list** (approved 2026-11-28), art and design movements outside the article: Constructivism (diagonals, red/black plates; Suprematism is its sibling), Azulejo (cobalt tile panels; Delftware is its sibling), Futurism (speed lines, oblique, measured time), Risograph (two inks off-register, one-ink photos), Folk Art / Wycinanki (symmetric paper cuts, rosettes), Arts & Crafts (hand-printed leaf borders, Goudy), Psychedelia (vibrating rings, 60s rounded display), Cubism (one subject in shifted shards). Sites 46-55 (2026-11-28): Fauvism (flat unmixed colour, cut-outs), Botanical illustration (specimen plates, Latin italics), Persian Miniature (gold-ruled lapis panels), Op Art (black/white stripes and moiré; Psychedelia's coloured rings are the sibling to stay away from), Cyanotype (Prussian blue prints, exposure strips), Ukiyo-e (keyline frames, bokashi skies, vertical cartouches, red seal), Linocut (carved ink blocks, gouge strokes; never Risograph's off-register inks), Toile de Jouy (one-ink engraved pastoral vignettes; never Shabby Chic lace), Plakatstil (one object, flat poster field, huge word), Heraldry (shields, tinctures, motto ribbons; never Gothic manuscripts). Siblings now used: De Stijl (Bauhaus), Delftware (Azulejo), Ligne claire (Pop Art), Impressionism (Pointillism), Vorticism (Futurism), Streamline Moderne (Art Deco), Stained glass (Gothic / Art Nouveau). The extended list is exhausted: propose new movements to the user before the next batch. Siblings count as used: Acanthus #6 (Neoclassical), Mystical Western #19, Brutalism #23, Bento Box #28 (the `Bento` block), Coquette #36 (Shabby Chic lace), Dark Magic Academia #42. A used movement and its siblings are never reused. |
| **2 Spatial architecture & grid** | asymmetric split · diptych · single-column monograph (≤ 40 ch) · bento grid · ruled index · masonry / scrapbook · Swiss grid (visible columns, flush left) · horizon strip · symmetric axis · sticky split · collage (overlapping shapes) · axis / scale (items placed on a measured line) |
| **3 Surface, border & card alternative** | 1px hairline rules · hard 2px rules + offset shadow · double frame / arch · organic frame (ogee, whiplash curve) · inverse board · tactile paper (tilt, tape, grain) · torn / irregular crop · label tape and spec plates · sharp 0px corners · soft craft radius. Name what replaces the card on every info section (§2 column 3). Glassmorphism stays out. |
| **4 Typographic & component vocabulary** | from PaletteSpec `fonts` + `details` (high-contrast editorial serif, condensed display, typewriter mono, all-caps tracked labels, tabular figures), plus one named treatment each for the opening, the signature, the **pre-footer zone** (§4e), `ContactForm` and `Footer` |

Avoid for restaurants: Aurora, Glassmorphism, Synthwave, Vaporwave, Y2K, Cybercore, Corporate Memphis (read as generic tech).

## 1b. Restaurant-type routing
Start from what the guest does on the site, then pick a movement that is still unused. The type sets the job; the movement only styles it.

| Concept type | What the first screen must answer | Structures that fit | Signature comes from | Pre-footer role (§4e) |
|---|---|---|---|---|
| Counter / bistro / canteen | what's on today, how long, how much | dense grid, ruled index, ribbon with hours | the day's board, the week's menu | when to come (rush hours), house rules |
| Wine / cellar / cheese | what's open, by the glass, who made it | long ruled lists, axis / scale, monograph column | the list itself (region, age, maturity) | a closing statement, tasting dates |
| Bakery / pâtisserie | what's out of the oven, when, until it runs out | display case, timetable, small photos at product scale | oven times, the display case | order lead times (48 h cakes) |
| Late-night / street | open now? until when? how to order | condensed type, inverse boards, spec labels | the order process, the night's timeline | the night's last call, the way in |
| Tasting / monograph room | one idea, the seats, the price | single column, one photo, lots of empty space | the sequence (courses, seasons) | the booking rule, one line, no grid |

Two sites of the same type differ on all four layers. References are inputs, not templates: One Page Love (Madie ends on a CTA block before its footer, The Devonshire on a newsletter, Monte lets the menu run into the footer; Fridges Market, seen 2026-11-23 in the cached copy, splits the first screen down the middle: a photo wall of every dish on a saturated field on one side, the wordmark with hand-drawn ingredients and a round sticker CTA on the other, and it closes on a strip of category colour chips) and Typewolf (bars pair a mono with their display face).

## 2. Style-to-Structure Matrix (6 dimensions)
Each style dictates all six. Pick the row; deviate only with a reason written in `differsFrom`.

| Style | 1 Border & framing | 2 Type, numerals, labels | 3 Instead of a card grid | 4 `ContactForm.layout` | 5 `Footer.variant` | 6 Spacing / `motion` |
|---|---|---|---|---|---|---|
| Japandi | hairlines only, 0px, no boxes | light serif heads, tracked caps labels | `Features:ruled`, `HoursAndAddress:ruled` | `split` (hairline inputs) | `colophon` | very airy, one idea per screen / `calm` |
| Cottagecore | soft radius, paper, tilts | romantic serif, italic eyebrows | `Gallery:notebook`, `Story` | `letter` (underline inputs, salutation) | `columns` | generous, uneven / `warm` |
| Tenebrism | no borders, light carves the shape | Mincho/serif, mono caps labels | `SplitScene`, `HoursAndAddress:board` | `split` on the dark field | `wordmark` | deep vertical gaps / `dramatic` |
| Neo-Brutalism | hard 2px rules, offset shadow, 0px | grotesque caps, oversized numerals | `Features:numbered`, `Menu:ticket` | `slip` (hard boxed inputs) | `ledger` | tight, dense / `brutal` |
| Art Deco | double frame, arch, symmetric axis | high-contrast didone, centered caps | `Bento`, `Features:chronology` | `plaque` (framed, centered) | `plaque` | symmetric, framed / `deco` |
| Nautical | thin rules, horizon bands | condensed display, tabular times | `Arrivals`, `Features:lead` | `logbook` (ruled rows, mono labels) | `chart` (rope rule, compass, tide table) | horizontal bands / `calm` |
| Luxury Typography | almost none; type carries it | Cormorant light at paragraph size, italic | `WineList`, `Story:quote` | `letter` (italic salutation) | `etiquette` (wine label) | narrow monograph column / `dramatic` |
| Light Academia | ruled index, small caps | old-style text serif, small caps | `Menu:accordion`, `Features:ruled` | `plaque` (book-plate) | `exlibris` (catalogue card) | book margins / `deco` |
| Bohemian | layered, mixed widths, craft radius | display serif + sans, mixed sizes | `Spread`, `Features:numbered` | `logbook` | `kilim` (woven band, fringe) | collected, off-grid / `warm` |
| Mid-Century | rounded pills, organic shapes | sign-painter display, tabular prices | `Sauces`, `Features:lead` | `slip` (order slip) | `receipt` | bouncy / `brutal` |
| Art Nouveau | organic curved frames, mosaic band, fleurons | ornamental display serif + text Garamond, italic eyebrows | `Vitrine`, `Features:chronology` | `vignette` (curved-corner card) | `frieze` | symmetric, ornamental / `deco` |
| Utilitarian | hard 2px frames, crop marks, label tape, 0px | stencil caps + mono codes, tabular specs | `Specs`, `Features:numbered`, `Coda:rules` | `workorder` (coded fields) | `manifest` | dense, labelled / `brutal` |
| Swiss International | visible 12-col grid, hairlines, one red | one grotesque, flush left, giant numerals | `Affinage`, `Features:ruled`, `Coda:statement` | `index` (label column) | `grid` | strict, flush-left / `calm` |
| Memphis | thick black outlines, flat shapes, pills, patterns | chunky display, bold labels, tabular prices | `Timetable`, `Coda:affluence` | `pop` (pill inputs, offset shadow) | `stamp` | playful, collaged / `warm` |
| Wabi Sabi | torn crops, grain, no frames, ash | soft heavy serif, plain sentences | `Almanac`, `Coda:booking` | `ash` (one quiet column) | `ember` | sparse, uneven / `dramatic` |
| South West | kraft, hard burnt rules, 0px, hanging tags | heavy slab caps, mono weights and times | `Pit`, `Features:numbered`, `Coda:affluence` | `tag` (kraft butcher's tag) | `brand` | dense, planked / `brutal` |
| Victorian | engraved double rules, oval cameo, ribbon | Fell type + Garamond, small caps, playbill sizes | `Strata`, `Features:chronology` | `vignette` | `bill` | symmetric, centred / `deco` |
| Steampunk | brass rings, rivets, dials, coal field | engraved small caps + mono temperatures | `RoastCurve`, `Coda:punch` | `docket` (order slip, N° / date cells) | `gauge` (riveted plate, dial) | bolted plates / `calm` |
| Pointillism | dot fields and dot masks, no frames, pills | rounded display, plain sans | `FlavourMap`, `Features:lead`, `Coda:statement` | `pop` | `stipple` (dotted brand on a dot field) | open field / `warm` |
| Neoclassical | entablature double rules, column shafts, marble | Roman capitals + text serif, Roman numerals | `Glassware`, `Features:chronology`, `Story:quote` | `index` | `pediment` (carved pediment, fluted facts) | axial, columned / `dramatic` |
| Conceptual Sketch | dashed pencil construction lines, dimension lines, graph paper, 0px | hand-lettered heads (Kalam) + text serif, circled numbers | `Plating`, `Features:ruled`, `Coda:booking` | `draft` (graph paper, dashed underlines) | `margin` | airy drawing sheet / `calm` (hover: leaders go solid, CTA underline) |
| Kitsch | perforated postcard and stamp edges, dashed postmark, soft radius | souvenir script + rounded sans, codes A1–B5 | `Jukebox`, `Features:numbered`, `Coda:setlist` | `postcard` (stamp, dotted ruled fields, pill submit) | `postcard` | crowded, cheerful / `warm` (hover: fuchsia tint, no lift) |
| Bauhaus | hard 2px frames, primary circle / square / triangle, 0px | geometric sans caps + grotesque, numbered rows | `Teglia`, `Features:numbered`, `Story:quote` | `blocks` (boxed 0px inputs, shape-marked notes) | `construct` | strict grid / `brutal` (0-blur inset press, stamp reveal) |
| Mixed Media | torn pasted strips, tape, photocopied photos, grain | condensed poster caps + plain sans, mono tickets | `Route`, `Features:lead`, `ContactForm:poster` | `poster` (torn heading, ticket notes) | `poster` | layered wall / `dramatic` (hover: photos light up, 1px ring) |
| Shabby Chic | lace dots, scalloped edges, dotted rules, soft radius | high-contrast display serif + text serif, italic labels | `Lots`, `Features:chronology`, `Menu:list` | `lot` (auction order slip) | `lace` | mismatched, soft / `deco` (hover: border turns rose, hem drawn from centre) |
| Filigree | double gold hairlines, multifoil medallions, lattice band, near-square | Devanagari-Latin display (Rozha) + Hind, small caps labels, tabular prices | `Tiffin`, `Features:numbered`, `Coda:punch` | `filigree` (medallion card, double-rule inputs) | `jali` | symmetric medallions on an asymmetric grid / `calm` (hover: gold hairline darkens) |
| Pixel Art | stepped 0-blur frames, 0px, dark field | pixel display (Pixelify) + Gothic A1, mono stat labels | `Sprites`, `Menu:cards`, `Gallery:strip` | `dialog` (RPG text box, ▶ captions) | `hud` | 8 px grid, dense slots / `brutal` (inset press) |
| Surrealism | picture-within-picture frames, flat sky fields, no other borders | didone (Bodoni) + Albert Sans, italic captions under every image | `Trompe`, `Features:lead`, `ContactForm:easel` | `easel` (canvas over a blue-hour field) | `paradox` | one column, one displaced object / `deco` (rule from centre) |
| Rebus | order-sheet rules, stamp rings, 0.5rem craft radius | wide geometric display (Unbounded) + Figtree, mono codes, pictograms for words | `TickSheet`, `Features:numbered` | `glyph` (pictogram notes, stamp-ring submit) | `rebus` | busy counter / `warm` (red tint, no lift) |
| Baroque | carved gilt frames on a damask wall, C-scroll rules, 0px | Caslon display + text, small caps, Roman numerals | `Salon`, `Features:chronology`, `ContactForm:gilt` | `gilt` (form framed like a painting, cartels) | `velvet` (curtain + gold fringe) | axial, framed / `deco` (rule from centre, brass border) |
| Pop Art | thick black outlines, black gutters, flat starbursts, 0px | comic display (Bangers) caps + Archivo, bold caption boxes | `Planche`, `Features:ruled` + `lead` | `balloon` (notes in speech balloons, panel form) | `comic` (last panel, « Fin ») | dense comic page / `brutal` (inset press) |
| Graffiti | dark concrete, stencils, drips, 0px | tag display (Sedgwick Ave) + Barlow, mono stencil caps | `Tally`, `Features:chronology` + `numbered`, `HoursAndAddress:board` | `stencil` (thick underline inputs) | `spray` (sprayed brand, tally bullets) | full-bleed wall / `dramatic` (dim photos light up) |
| Kawaii | soft blobs, white die-cut edges, pill chips, 1.25rem radius | rounded pop display (Mochiy) + M PLUS Rounded, tiny faces | `Stickers`, `Features:numbered` + `lead` | `puffy` (pill inputs, chip notes) | `mascot` (face, wavy band) | soft, bouncy spacing / `warm` (pink tint, no lift) |
| Scrapbook | photo corners, white print borders, dashed rules, 0.125rem | typewriter display (Special Elite) + Karla, mono ink date stamps | `Album`, `Features:lead` + `ruled` | `mounted` (form on an album page) | `endpaper` (marbled band, cornered labels) | album spread, staggered prints / `calm` |
| Ethereal | no frames, mist gradients, pale washes, 0.75rem | thin display (Italiana) + Manrope, tracked caps | `Spectrum`, `Features:numbered`, `Story:split` | `veil` (pale card out of mist) | `mist` | very airy / `warm` |
| Anthropomorphic | thick ink outlines, cartoon iris, title-card banners, 1rem | cartoon caps (Luckiest Guy) + Lexend | `Cast`, `Features:ruled` | `titlecard` | `iris` | bouncy programme / `brutal` |
| Constructivism | red parallelograms, diagonals, black blocks, 0px | condensed caps (Oswald) + Plex Sans | `Toasts`, `Story:overlap` | `agit` | `agitprop` | stepped diagonal / `dramatic` |
| Azulejo | glazed tile panels, quarter-circle joints, tile borders | fat didone (Abril) + Mulish, mono oven times | `Azulejos`, `Features:chronology` | `tile` | `azulejo` | panel / `calm` |
| Futurism | speed lines, oblique, full bleed, 0px | oblique extra-bold (Exo 2) + Public Sans, seconds in mono | `Cronometro`, `Gallery:strip` | `dash` | `speed` | fast diagonal / `brutal` |
| Risograph | two inks off-register, stamped chips, dashed rules | Rubik Mono One + Rubik, folios | `Zine`, `Features:numbered` | `riso` | `overprint` | zine spreads / `warm` |
| Folk Art (Wycinanki) | paper-cut rosettes, scallops, symmetric | Yeseva One + Cabin, lead-time pills | `Tree`, `Gallery:grid` | `folk` | `wycinanki` | symmetric axis / `deco` |
| Arts & Crafts | hand-printed leaf borders, double rules, arches | Goudy + Source Sans, italic labels | `Orchard`, `Features:lead` | `printed` | `morris` | printed page / `calm` |
| Psychedelia | vibrating concentric rings, 1.5rem, night field | Righteous + Outfit, spaced small caps | `Lineup`, `Menu:cards` | `groove` | `groove` | centred bill / `dramatic` |
| Cubism | shifted shards, slanted tags, 0px | Syne + Literata, big course numerals | `Facets`, `Gallery:featured` | `facet` | `facet` | alternating rows / `deco` |
| Fauvism | flat unmixed fields, organic cut-outs, scalloped awnings, 1rem | fat rounded display (Paytone) + Sora | `Etals`, `Features:numbered` | `fauve` | `cutout` | crowded market / `warm` |
| Botanical illustration | hairline plate frames, ruled herbarium labels, 0.125rem | Baskerville + italic Latin names, Roman plate numbers | `Herbier`, `Features:chronology` | `specimen` | `herbarium` | airy plates / `calm` |
| Persian Miniature | gold double rules, lapis margins, symmetric panels, 0px | Marcellus caps + Vazirmatn | `Advieh`, `Gallery:masonry` | `shamseh` | `tazhib` | axial / `deco` |
| Op Art | black/white stripes, moiré, 2px frames, 0px | Syncopate wide caps + Space Grotesk, mono hours | `Quarts`, `Features:ruled` | `checker` | `moire` | banded / `brutal` |
| Cyanotype | Prussian field, paper prints, exposure strips, 0.125rem | Old Standard italic + Red Hat Text | `Pose`, `Story:quote` | `cyan` | `cyanotype` | darkroom / `dramatic` |
| Ukiyo-e | keyline frames, bokashi skies, vertical cartouches, red seal, 0px | Yuji Syuku + Zen Kaku Gothic | `Kigo`, `Features:chronology` | `tanzaku` | `seal` | one print per screen / `calm` |
| Linocut | carved ink blocks, gouge strokes, one-ink prints, 0px | Ultra slab + Overpass, proof numbers | `Criee`, `Features:numbered` | `gouge` | `relief` | printed sheet / `brutal` |
| Toile de Jouy | oval medallions, toile repeat, double rules, 0.5rem | Della Respira + Questrial, italic captions | `Pastorale`, `Features:lead` | `toile` | `toile` | staggered cotton / `warm` |
| Plakatstil | flat poster fields, 3px black frames, 0px | Bungee caps + Hanken Grotesk, mono departures | `Affiches` (equal poster frames are the named treatment), `Features:ruled` | `billet` | `platform` | poster wall / `deco` |
| Heraldry | shields, tinctures, motto ribbons on sable, 0px | Almendra + Gelasio, italic blazons | `Armorial`, `Features:chronology` | `charter` | `heraldic` | armorial roll / `dramatic` |
| Gothic | pointed arches, amber hairline ruling, dark stone | legible blackletter (Grenze) + Alegreya, amber small-caps rubrics, ¶ | `Offices`, `Features:chronology`, `Story:overlap` | `rubric` (manuscript ruling) | `explicit` | manuscript page / `dramatic` (dim photos light up) |

**Card rule (hard):** a uniform grid of equal boxes is never the default. Stage the BriefSpec `practical.form`: `dates` → `Features:chronology`, `steps` → `numbered`, `rules` → `ruled`, `facts` → `HoursAndAddress:ruled` or `Footer:ledger`, `lead` → `Features:lead`. `Features:cards` and `ContactForm:stacked` stay only for old client pages, never in a demo. Cards survive only when the matrix row says so (Neo-Brutalism: hard offset-shadow product cards in `ProductGrid`).

## 3. Locks (hard, enforced by `prisma/restaurants/restaurants.test.ts`)
Compared in `RESTAURANTS` order (`prisma/restaurants/index.ts`):
- **Neighbours differ** in `Navbar.variant`, home opening, `Footer.variant`, first 3 home block types, `motion`, `/carte` main `Menu.layout`, `ContactForm.layout`, home pre-footer (`type:layout` of the block before the Footer, §4e) and the last block of `/contact` (form vs hours: neighbours alternate).
- **Caps across all sites**: each `Navbar.variant` and `motion` used at most 11 times (11 of each for 55 sites, 2026-11-28; was 9 for 45, 7 for 35, 6 for 30, 5 for 25): a new batch of 10 takes each navbar variant and each motion twice; each `ContactForm.layout` and home pre-footer `type:layout` at most twice; each `Footer.variant` on **one** site only (2026-11-25 audit: shared footers read as clones).
- **Lock 1**: the block after the Navbar (`type:layout`) is distinct across all sites. Two photo-behind-text heroes are one silhouette.
- **Lock 2**: `seed.signature` (`type` or `type:layout`, from `localFlavour`) appears on that site only. A card grid with a new border is not a signature.
- **Signature mechanism** (auditor, not test): name how each signature stages its data: `list`, `timeline`, `axis` (points on one line), `chart` (line/curve), `gantt` (bars over time), `scatter` (two axes), `section` (cross-section), `levels` (fill gauges), `photo-pins`, `case`, `ring`, `board`, `table`, `specimen`, `plan` (components placed on a drawn plate), `strips` (jukebox title strips), `tiling` (an area cut into parts, sold parts hatched), `route` (stations on one line), `catalogue` (numbered lots), `stack` (tiers of one container), `inventory` (game slots with stats), `pairs` (seen / is), `tick-sheet` (order sheet to tick), `arcade` (columns under arches), `hang` (framed works hung on a wall), `comic` (panels with balloons), `tally` (counted marks in fives), `sheet` (die-cut stickers, peeled when sold), `album` (mounted prints with dated visits), `spectrum` (colour washes in serving order), `cast` (drawn characters with roles and lines), `staircase` (steps offset on a diagonal), `tile-panel` (equal tiles joined edge to edge), `stopwatch` (arcs on a dial, seconds), `booklet` (pages in a scroll-snap row), `tree` (leaves alternating on a trunk), `orchard-plan` (lettered crowns in rows), `line-up` (headliners stacked like a gig bill), `facets` (one photo in shifted shards), `stalls` (awnings traced to market stalls), `herbarium` (specimen sheets), `blend` (a band cut by shares: a chart), `watches` (night bands that tighten), `test-strip` (points on an exposure strip: an axis), `tanzaku` (hanging slips, one sealed), `block-prints` (carved proofs), `vignettes` (oval engraved scenes), `posters` (one object per poster), `armorial` (shields with partitions). Neighbours never share a mechanism, and no three sites in a row are all charts (`axis`/`chart`/`gantt`/`scatter`/`levels`): a run of infographics is template fatigue too.
- **Silhouette pitch first**: one sentence per site for the first screen and the signature, before touching the seed.
- **Menu layouts that are signatures** (`Menu:ticket` = Braise, `Menu:accordion` = Le Cabinet, `Gallery:notebook` = Osteria) are off-limits to every other site, `/carte` included: Lock 2 compares `type:layout` on all pages (2026-11-27: Bombe's ticket and Album's accordion were rejected by the test).
- `Gallery:notebook` ≥ 5 images, ≥ 3 sizes, ≥ 3 `note` slips; `Bento` keeps tile 1 as the anchor.

## 3b. Macro-architecture (hard from site 36, `ARCH_FROM` in `restaurants.test.ts`, 2026-11-29)
Distinct openings and signatures are not enough: sites 36-55 all ran hero > signature > 2 blocks, Menu > signature, Story > Features > Gallery, and read as one template in ten costumes. Write `pages` as a **skeleton** (types, signature = SIG, no Navbar / Footer / overlay header) and check, before seeding:
- no `/`, `/carte` or `/histoire` skeleton shared with any of the 4 sites before or after;
- page lengths (blocks per page) and the signature's home slot differ from the neighbour's; every 5 sites use 3+ home lengths;
- page length follows the concept (§1b): tasting rooms and late counters get 3-block homes, dense counters and cellars 5; a 1-block `/carte` or `/histoire` (one long menu, one story) is a legitimate density contrast, and so is a 3-block `/contact` with the practical steps or a photo strip between hours and form (open-design.ai's restaurant case: practical info beside the booking action);
- vary the opener of inner pages: a `Gallery` or a quote can open `/histoire` (the photos carry the story), the signature or a quote can open `/carte`. Only `Story`, `Menu`, `Gallery`, `HoursAndAddress`, `ContactForm` take the page `h1`: no signature or `Features` first on a page without a hero;
- surfaces alternate in bands (omoro.io: dark band → paper → muted container → dark closer): adjacent sections never share a `tone` (test-enforced; `Features` has no tone, so the block before it is `muted`, and two `Features` never touch).
Prefer moving existing blocks between pages to writing new ones: a block on the wrong page is cheaper than a new block nobody needed.

## 4. Rhythm & staging
- Adjacent sections never share a `tone` (heroes excepted); at most one `tone: "primary"` band per page.
- The home first screen at 390 px shows a real photo or the food, the name, and the main action. Heroes with `board` lines put the CTAs above the lines; a photo stacked under a long copy column goes first and smaller on phones (`rebus`). Measure it (auditor §2), don't eyeball it.
- One staging per menu, never the neighbour's: dotted list, columns, cards, ticket, timeline, accordion. Over 4 sections → an index (accordion, counts).
- Wine is its own object (`WineList`), never `pairing` text. Walk-in venues state hours in the first screen (ribbon tagline, status pill, fact sheet).
- References seen live (One Page Love): The Devonshire (diptych, two doors), Le Petit Bleu (status pill, accordion menu), Monte (fact sheet beside a light display paragraph), Madie (tilted deck, mono counts), TAB (one lit object), Nowa (phonetic name). Short measures (~250 px) read as luxury; long ones as admin UI.

## 4e. Pre-footer zone
The block right before the `Footer` is where sites converge: on the first 10 demos, 8 home pages ended on `HoursAndAddress`, 5 of those on a `primary` band. Treat that slot as its own design decision:
- `preFooter` in the LayoutSpec names the block (`type:layout`) and its **role**: one of `when` (rush hours, the night's last call), `plan` (order lead times, booking dates), `rule` (house rules), `loyalty` (punch card, subscription), `statement` (one declaration + CTA), `info` (hours/address), `story` (quote, photo strip).
- Home pre-footers differ from the neighbour's (`type:layout` and role). Each `type:layout` closes at most two homes.
- A pre-footer and the footer right under it never repeat the same content (hours in both = cut one) or the same surface (inverse band over an inverse footer).
- `/contact` pages vary too: alternate "form last" and "info last" between neighbours.

## 5. Motion
Root `motion` (`src/components/puck-blocks/motion.ts`, CSS in `globals.css`): `calm` fade · hairline darkens + CTA underline · `warm` 12px rise · card takes a primary tint + CTA darkens · `dramatic` fade up from dark · dim images light up + 1px lit ring on the CTA · `brutal` vertical stamp reveal (`clip-path` top→bottom, `steps(3)`) + crisp press (0-blur inset edge, nothing moves) · `deco` symmetric clip-path curtain + rule drawn from center + brass border.
**Hover rule (hard):** hover is a style-layer cue (ink/border shift, underline draw, light) — never `scale`, never a float-up lift, never a blurred shadow or glow, never `animate-bounce/pulse/ping/spin` or `transition-all`. Nothing moves on hover in any preset: `brutal`'s press is a 0-blur inset edge, no translate (the old up-left lift is gone, 2026-11-25). Entrances never move sideways: no `translateX` in any reveal (`brutal` used to slide 24px). Entrances: transform/opacity/filter/clip-path only, never scale a whole section. `variants.test.ts` (anti-slop motion gate) fails on any of these in blocks or presets. A LayoutSpec names the hover cue per site (`hover:` key). Hover reaches only `motion-card`, `motion-media` (overflow-hidden wrapper), `motion-cta`; animate only transform/opacity/filter/box-shadow/border-color; never `motion-media` on a full-bleed image. The first block after the navbar never reveals; reduced motion and the editor (`data-editing`) disable it globally. The Navbar mobile sheet enters with the same preset (`@starting-style`: calm fade, warm 12 px rise, dramatic up from dark, brutal vertical stamp in `steps(3)`, deco symmetric curtain) and closes instantly; its trigger and panel come from the `navbar` variant (`SHEETS` in `Navbar.tsx`), so picking the variant picks the mobile menu.

## Output — fenced YAML, all keys required
```yaml
LayoutSpec:
  slug: kuro-izakaya
  style: "Tenebrism (#30)"
  concept: late-night                                                 # §1b routing row
  layers: { movement: "Tenebrism (#30)", grid: "sticky split", surface: "no borders, inverse board", type: "Mincho heads, mono caps labels, tabular times" }
  preFooter: { block: "HoursAndAddress:board", role: info }          # §4e
  character: "Nuit noire, photo plein cadre, lecture au comptoir"   # landing card
  navbar: overlay
  footer: wordmark
  contact: split
  cards: { "/carte Features": none, "/contact HoursAndAddress": board }   # every info section and how it avoids the grid
  motion: dramatic
  opening: ShowcaseHero:spotlight
  signature: SplitScene
  silhouette: "Noir presque total, une seule photo éclairée décentrée, le nom à la verticale"
  pages: { "/": [ShowcaseHero:spotlight, SplitScene, Menu:cards:muted, HoursAndAddress:board] }
  skeleton: { "/": [SIG, Menu, HoursAndAddress], "/carte": [Menu], "/histoire": [Gallery, Story], "/contact": [HoursAndAddress, ContactForm] }   # §3b, checked against the 4 neighbours each side
  differsFrom: { osteria-vecchia: [navbar ribbon→overlay, footer columns→wordmark, contact letter→split, motion warm→dramatic] }
```
`motion` and `signature` go to the seed fields of the same name; `style` and `character` to `showcase` (`prisma/restaurants/kit.ts`).

Handoff: designer owns style and rhythm; engineer writes the seed and never invents a variant inline: a missing one is added to the block (optional prop, old default unchanged) and to `components-astryx.md` + `variants.test.ts`. Next: **anti-slop-ui-auditor**.
