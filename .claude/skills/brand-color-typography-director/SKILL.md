---
name: brand-color-typography-director
description: Use when choosing or changing a site's colors, surface tokens or font pairing in this repo (a preset in src/components/puck-blocks/themes.ts), after a BriefSpec exists. Produces the PaletteSpec that uxplanet-style-architect consumes.
---

# Brand Color & Typography Director → `PaletteSpec`

Step 2 of 4 (`.claude/rules/design-pipeline.md`). Input: a complete `BriefSpec`; a missing key sends it back. Owns layers 1 and 4 of the style vocabulary (movement mood, type) as **tokens**; structure belongs to the next step.

## Color — Shopify's five steps, in order
1. **Identité**: `voice.adjectives` → emotions to evoke and to avoid. Name the sector's usual colors (every trattoria: red-white-green) and follow or break them, with one reason.
2. **Couleur principale**: one `--primary`, sourced from something real in the place (charcoal ember, bottle-green banquette); write the source next to the hex. Warm = dynamic, cool = calm.
3. **Secondaires**: "une ou deux" max, relationship named on the color wheel (`complémentaires`, `analogues`, `triadiques`, `complémentaires divisées`, `monochromatique`). They become `--muted` / `--card`.
4. **Arrière-plan**: tinted paper (never `#fff`) or deep non-black (`#111`–`#1c1c1c`) for night venues. Test the food photos on it.
5. **Typographie**: one body color. Every pair ≥ **4.5:1**: foreground/background, card-foreground/card, primary-foreground/primary, muted-foreground/background; `--ring` ≥ 3:1. A monochrome preset still steps `--primary` lighter or darker than `--foreground`.

## Type — studio vocabulary (Typewolf classes)
Name the pairing by class, not by mood. The faces loaded in `src/app/layout.tsx`:

| Variable | Class | Use as |
|---|---|---|
| `fraunces` | soft variable old-style display serif | warm editorial heads |
| `playfair` | high-contrast transitional display serif | romantic/rural heads |
| `dm-serif`, `gloock` | high-contrast (didone-like) display serif | poster, deco, bohemian heads |
| `cormorant` | high-contrast Garamond display serif, light + italic | luxury typography at paragraph size |
| `eb-garamond`, `lora` | old-style / contemporary text serif | book-like body, academia |
| `mincho` | Japanese Mincho serif | ink-brush severity |
| `bricolage` | quirky grotesque | brutal, raw heads |
| `big-shoulders` | condensed display sans (stencil feel) | nautical, signage |
| `shrikhand` | chunky retro display (sign-painter) | mid-century wordmarks only |
| `federant` | ornamental Art Nouveau display | pâtisserie, Belle Époque heads (Lierre) |
| `stardos` | stencil serif display | utilitarian plates, crates (Bouillon Midi) |
| `inter-tight` | tight neo-grotesque, 400–800 | Swiss heads and body in one family (Alpage) |
| `dela-gothic` | chunky geometric display | Memphis wordmarks and heads (Cantine du Canal) |
| `young-serif` | soft heavy old-style serif | tactile, handmade heads (Cendre) |
| `bevan` | heavy slab serif | smokehouse, frontier signage (La Fosse) |
| `im-fell` | 17th-c. Fell type, irregular old-style | Victorian bills, engraved shop signs (Maison Ghislain) |
| `spectral-sc` | engraved small-caps serif | brass plates, instruments (Brûlerie de la Batte) |
| `fredoka` | rounded geometric display | soft, playful counters (Pistil) |
| `cinzel` | Roman inscriptional capitals | neoclassical façades, carved names (Le Péristyle) |
| `rozha` + `hind` | high-contrast Devanagari-Latin display + Indian text sans | Indian counters, filigree medallions (Chandni) |
| `pixelify` + `gothic-a1` | pixel display + Korean-foundry grotesque | arcade, HUD labels (Pojang) |
| `bodoni` + `albert` | didone display with italics + quiet geometric sans | deadpan surrealist captions (Pomme Nuage) |
| `unbounded` + `figtree` | very wide geometric display + friendly sans | pictogram headings, order sheets (Panier Vapeur); its long single words overflow at 390, keep headings short or let the block wrap |
| `grenze` + `alegreya` | legible blackletter + calligraphic text serif | manuscripts, vaults (Ogive); blackletter only on h1-h2 |
| `caslon-display` + `caslon-text` | Baroque-era Caslon, display and text cuts of one family | gilt frames, cartels, Roman numerals (Volute) |
| `bangers` + `archivo` | comic-lettering caps + sturdy grotesque | comic panels, caption boxes (Bulle); Bangers in caps only, never body |
| `sedgwick` + `barlow` | graffiti tag display + plain grotesque | sprayed names (Bombe); the tag face only on h1-h2 and the brand, ≤ 3 words |
| `mochiy` + `mplus-rounded` | rounded Japanese pop display + rounded text sans | stickers, soft chips (Usagi) |
| `special-elite` + `karla` | worn typewriter display + quiet grotesque | album labels, typed captions (Album) |
| `italiana` + `manrope` | thin high-contrast display + soft geometric sans | ethereal, misty tasting rooms (Brume); Italiana only ≥ 24 px |
| `luckiest` + `lexend` | cartoon title caps + readable sans | 1930s cartoon title cards (Bavard); caps only, never body |
| `oswald` + `plex-sans` | condensed grotesque caps + IBM Plex Sans | constructivist posters (Supra) |
| `abril` + `mulish` | fat didone display + plain sans | azulejo tile signs (Andorinha) |
| `exo` + `public-sans` | oblique extra-bold techno display (italic) + neutral sans | futurist speed (Velocità) |
| `rubik-mono` + `rubik` | wide mono-width display + its text family | riso zines (Gua); long single words wrap at 390 |
| `yeseva` + `cabin` | folk-poster didone + humanist sans | paper-cut folk signage (Kogut) |
| `goudy` + `source-sans` | Goudy old-style (Arts & Crafts era) + Source Sans | hand-printed panels (La Pommeraie) |
| `righteous` + `outfit` | rounded 60s display + geometric sans | psychedelic bills (Sôm) |
| `syne` + `literata` | geometric display with odd widths + text serif | cubist tasting room (Facette) |
| `paytone` + `sora` | fat rounded display + geometric sans | fauvist market buvette (Buvette des Halles) |
| `baskerville` + `raleway` | transitional book serif with a true italic (Latin names) + light sans | botanical plates (Carnet de Mouture) |
| `marcellus` + `vazirmatn` | flared inscriptional caps + Persian-foundry sans | miniature panels (Chambre d'Épices) |
| `syncopate` + `space-grotesk` | very wide caps + grotesque | op-art bands (Taverne du Phare); wide caps overflow at 390 above `text-5xl` |
| `old-standard` + `red-hat` | 19th-c. modern serif with italics + quiet sans | cyanotype prints (Atelier du Verre) |
| `yuji` + `zen-kaku` | brush mincho (Latin set) + Japanese-foundry gothic | woodblock cartouches (Maison des Saisons) |
| `ultra` + `overpass` | fat wood-type slab + signage sans | carved lino blocks (Friture de la Senne) |
| `della-respira` + `questrial` | engraved roman display + plain sans | toile captions (Laiterie des Ardennes) |
| `bungee` + `hanken` | vertical signage caps + grotesque | station posters (Comptoir du Rail); caps only |
| `almendra` + `gelasio` | calligraphic book face + Georgia-metric serif | armorial rolls (Clos des Vignes) |
| `archivo-narrow` + `plex-serif` | condensed caption grotesque + IBM Plex Serif | documentary report heads over a text serif (Fumoir de l'Estacade) |
| `geist-mono` + `geist` | mono display + its grotesque | micrographic labels, codes, data tables (La Saumure) |
| `familjen` + `source-serif` | soft grotesque + Source Serif 4 | type sitting on colour fields (Au Foudre) |
| `instrument-serif` + `onest` | condensed italic serif + plain sans | names on a black scanner bed (Les Caves de Folx) |
| `jost` + `spline` | Futura-like geometric (lowercase) + plain grotesque | concrete-poetry recipes (Dosage) |
| `noto-serif-display` + `libre-franklin` | high-contrast editorial serif + Franklin | newspaper front pages, drop caps (L'Édition) |
| `jakarta` + `dm-sans` | rounded grotesque (bold lowercase) + DM Sans | soft-utility cards and labels (Glacier Mosan) |
| `archivo-black` + `schibsted` | black grotesque caps + news grotesque | flash-lit night heads (Café du Matin); caps, ≤ 3 lines at 390 |
| `league-gothic` + `cardo` | very condensed display + old-style text | exaggerated one-word courses (Table de Durbuy); caps only, ≥ 48 px |
| `besley` + `commissioner` | Clarendon display + humanist sans | type-specimen ladders (Lamian de Forest) |
| `instrument` (body default) | neo-grotesque sans | quiet body |
| `jetbrains` (mono) | typewriter mono | labels, times, prices, tickets |

Sites 56-65 presets (2026-11-29): `fumoir` oak-smoked herring `#8a4514` on smoke-grey paper, North Sea ring; `fermenterie` beet magenta `#8c1d4f` on brine paper, dill ring for data marks; `lambic` kriek-maroon field `#2a1416` with straw primary `#e0a33a` (dark text on it) and kriek ring; `grotte` scanner-bed black `#0e0e0d`, mushroom-cap beige primary (dark text), lichen ring; `dosage` vermouth red `#a8231b` on bar-menu paper, bottle-green ring; `edition` oxblood `#7a1f1f` on newsprint, slate ring; `glacier` pistachio sage `#46634f` on oat, apricot ring, 1rem; `matinal` 4 a.m. night `#121315` with flash-yellow primary (dark text), crate-blue ring; `durbuy` Ardennes moss `#2f3b2a` on limestone, oak-bark ring; `lamian` chili-oil red `#a8261a` on flour paper, broth-gold ring. Sites 46-55 presets (2026-11-28): `buvette` vermilion `#c4321a` (the awning) on market paper, cadmium-yellow `--muted`, viridian ring; `mouture` wheat-stem olive `#4c5a28` on herbarium paper, ochre ring; `epices` lapis `#22407a` on miniature paper, saffron `--muted`, gold ring `#9a7215` (3.6:1, rules only); `phare` lighthouse red `#b8102a`, ink `--border`/`--ring` for the stripes; `verre` dark Prussian field `#123660` with paper-cream primary (ink-blue text on it), orange-wine amber ring; `saisons` Prussian indigo `#1f3d63` on washi, seal-red ring; `friture` burnt-orange second ink `#b23c0c` on printing paper, ink borders; `laiterie` madder `#9c2c29` on cream, toile-blue ring; `rail` railway green `#0d6343`, poster-yellow `--muted`, signal-red ring; `clos` or `#d6a93c` with sable text on a sable field `#17151b`, gules ring. Sites 36-45 presets (2026-11-28): `brume` Fagnes slate `#4d5f72` on mist paper, heather ring; `bavard` tomato `#b8352a` on film cream, ink borders, leek ring; `supra` agitprop red `#bf241b` on newsprint, black borders, amber ring; `andorinha` cobalt `#1f4fa3` on tin-glaze white, custard ring; `velocita` enamel orange `#c23d12` on travertine, blue ring; `gua` riso pink `#c21d62` on riso paper, riso-blue ring (the off-register second ink); `kogut` folk red `#b3122e` on cream, yellow-paper `--muted`, green ring; `pommeraie` willow green `#3f5a2a` on linen, madder ring; `som` saffron `#ff8a3d` with ink text on aubergine night `#1c1426`, turquoise ring; `facette` umber `#6b4a2b` on stone, grey-green ring. Sites 31-35 presets (2026-11-27): `volute` crimson `#8e1b2c` from the velvet banquettes on damask cream, gold ring `#8a6a1f` (3.3:1 on the dark velvet footer: decorative rules only); `bulle` red `#c8231b` (shop awning) on newsprint, yellow `#ffd84a` caption boxes as `--muted`, blue ring; `bombe` acid-green spray `#b8f03c` with ink text on concrete night `#1b1c1e`, pink ring; `usagi` strawberry `#b8325a` on strawberry-milk paper, mint `--muted`, matcha ring; `album` ballpoint blue `#2c4a78` on kraft album paper, wine-red ring.

Rules: one display face + one quiet text face, never two display faces, never a pairing an existing preset uses. Mono is a utility face (≤ 2 lines of copy). Adding a face = `next/font` import with `preload: false`.

**Detail treatment is part of the identity** — pick one per line in the spec:
- `numerals`: tabular figures (`tabular-nums`, prices/times in columns) | old-style figures in running text | oversized display numerals (dates, course numbers).
- `labels`: all-caps tracked sans (~0.2em) | small caps serif | mono caps | italic serif eyebrow.
- `heads`: mixed weight/italic word by word ("*Les* GRANDES HEURES") | light display at paragraph size (~30 px) | outlined caps with mono counts. Choose at most one.
- `--radius`: 0 = severe/editorial, 0.125–0.25rem = classic, 0.75–1.25rem = craft/retro. Radius and border weight travel together (see the matrix in **uxplanet-style-architect**).

**Wrapping (2026-11-29, omoro.io `/fonts` + `/ui` read at 1440):** headings are balanced and prose is `pretty` globally (`.site-theme` in `globals.css`), so never reword a heading, add a `<br>` or a non-breaking space to fix a wrap. A face is not done until its longest seeded word fits the narrowest column at 390 and 844: display sizes come from `text-*` steps (one step down below `sm` for wide faces: Syne, Rubik Mono, Unbounded, Syncopate, Luckiest Guy, Bungee), leading 0.85-1.05 on display, 1.5-1.7 on body, prose ≤ 65ch (`max-w-prose`), never `break-all`, `[overflow-wrap:anywhere]` or `hyphens: auto` on words (e-mail addresses only; `anywhere` also shrinks min-content, so a grid column squeezes and splits « Brabançons » mid-word: use `break-words`, which only breaks a word that cannot fit a line on its own). Oblique / skewed display (`-skew-x-*`, Exo italics) overhangs its box by ≈ 0.21 × height / 2: `px-[0.12em]`. Leading-none faces with accents (Paytone, Ultra, Almendra, Bungee: « É », « À ») never sit in an `overflow-hidden` box of their own line height.

## Surface superposition (2026-11-29, test-enforced from site 56)
- Surfaces are tinted paper or deep non-black: `--background`, `--card`, `--muted` are never `#fff` / `#ffffff` (`themes.test.ts`, every preset).
- `--ring` carries data marks and rules: ≥ 3:1 on `--background` **and** on `--muted` (`themes.test.ts`, presets from site 56).
- Every stacked surface is a token pair already in `contrast`: text sits on `bg-primary` only as `text-primary-foreground`, on `bg-foreground` only as `text-background`, on `bg-card` only as `text-card-foreground`. A block that stacks fields (Colour Field bands, a flash date stamp) lists its pairs here before it ships.
- Text over a photo has its own backing: the overlay scrim (≥ 55 % black) or a solid stamp (`bg-black/75`). Shadows are 0-blur; no glow, no blurred drop shadow, no glass.

## Signature surfaces (tokens only, each pair ≥ 4.5:1)
`ShowcaseHero:board` and `Arrivals` (`bg-foreground`/`text-background`), `Menu:ticket` (`bg-card`), `ShowcaseHero:spotlight` (black/white 21:1), `Bento` inverse tile and `Sauces` swatches (`bg-primary`, `bg-muted`), `pane` status pill (`bg-foreground/85`), `diptych` (white on 55 % black). Any inverse footer, form or info panel uses the same pairs. List the ones the site uses under `contrast`. The Navbar mobile sheet reuses its bar's pair (`bg-background` / `bg-card` + `text-foreground`; overlay = white on solid black), links in the body face, never `site-heading` (tag and blackletter faces are h1-h2 + brand only).

## Output — fenced YAML, all keys required
```yaml
PaletteSpec:
  slug: kuro-izakaya
  preset: izakaya
  identity: [direct, nocturne, précis]
  primary: { hex: "#e5533a", source: "vermillon des lanternes" }
  secondary: { relationship: complémentaires, colors: ["#1f1c1c"] }
  background: "#121112"
  text: "#ece6da"
  tokens: { --background: "#121112", ... }        # every REQUIRED_THEME_VARS key
  fonts: { heading: "var(--font-mincho)", headingClass: "Mincho serif", body: "var(--font-instrument)", radius: "0rem" }
  details: { numerals: tabular, labels: "mono caps", heads: "light display at paragraph size" }
  contrast: [{ pair: "foreground/background", ratio: 14.9 }]
```

Send back when a ratio fails, a preset reuses another's primary or pairing, or `tokens` misses a `REQUIRED_THEME_VARS` key (`npx tsx src/components/puck-blocks/themes.test.ts` enforces it).

Handoff: designer owns hexes and pairing; engineer writes `THEMES` and runs the test. Blocks never get hex codes. Next: **uxplanet-style-architect**.
