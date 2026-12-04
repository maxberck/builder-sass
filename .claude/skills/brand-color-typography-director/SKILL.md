---
name: brand-color-typography-director
description: Picks a site's palette, surface tokens and font pairing as a preset in src/components/puck-blocks/tokens/themes.ts, with WCAG ratios, and writes the PaletteSpec. Use when choosing or changing a site's colors, surface tokens or font pairing in this repo, after a BriefSpec exists. Produces the PaletteSpec that uxplanet-style-architect consumes.
---

# Brand Color & Typography Director → `PaletteSpec`

Step 2 of 4 (skill `restaurant-design-pipeline`; hard rules: `.claude/rules/design-pipeline.md`). Input: a complete `BriefSpec`; a missing key sends it back. Owns layers 1 and 4 of the style vocabulary (movement mood, type) as **tokens**; structure belongs to the next step.

## Color — Shopify's five steps, in order
1. **Identité**: `voice.adjectives` → emotions to evoke and to avoid. Name the sector's usual colors (every trattoria: red-white-green) and follow or break them, with one reason.
2. **Couleur principale**: one `--primary`, sourced from something real in the place (charcoal ember, bottle-green banquette); write the source next to the hex. Warm = dynamic, cool = calm.
3. **Secondaires**: "une ou deux" max, relationship named on the color wheel (`complémentaires`, `analogues`, `triadiques`, `complémentaires divisées`, `monochromatique`). They become `--muted` / `--card`.
4. **Arrière-plan**: tinted paper (never `#fff`) or deep non-black (`#111`–`#1c1c1c`) for night venues. Test the food photos on it.
5. **Typographie**: one body color. Every pair ≥ **4.5:1**: foreground/background, card-foreground/card, primary-foreground/primary, muted-foreground/background; `--ring` ≥ 3:1. A monochrome preset still steps `--primary` lighter or darker than `--foreground`.

## Type — studio vocabulary (Typewolf classes)
Name the pairing by class, not by mood. The faces loaded in `src/app/fonts.ts` are listed in `references/faces.md` (variable, class, use): grep the class you want, do not read it whole.

**Distinct from every preset (measured, `themes.test.ts`).** Before choosing a hex, print the neighbours: `npx tsx src/components/puck-blocks/themes.test.ts` reports the nearest pair and the size of the red-on-paper family (a red / vermilion primary on light paper), which is full: a new site sourced from tomato, brick, chili, wine or fire takes its colour from something else in the place (the steam, the tin, the tiles, the herb) or moves the field instead of the ink: a saturated or dark background with a light primary. Write the nearest preset and the distance in the spec (`nearest`). The record of every preset is `themes.ts`.

Rules: one display face + one quiet text face, never two display faces, never a pairing an existing preset uses. Mono is a utility face (≤ 2 lines of copy). Adding a face: `references/adding-a-face.md`.

**Detail treatment is part of the identity** — pick one per line in the spec:
- `numerals`: tabular figures (`tabular-nums`, prices/times in columns) | old-style figures in running text | oversized display numerals (dates, course numbers).
- `labels`: all-caps tracked sans (~0.2em) | small caps serif | mono caps | italic serif eyebrow.
- `heads`: mixed weight/italic word by word ("*Les* GRANDES HEURES") | light display at paragraph size (~30 px) | outlined caps with mono counts. Choose at most one.
- `--radius`: 0 = severe/editorial, 0.125–0.25rem = classic, 0.75–1.25rem = craft/retro. Radius and border weight travel together: 0 = 2 px rules or none; 0.125–0.25rem = 1 px hairlines; 0.75rem and up = no border, or 1 px.

**Wrapping (2026-11-29, omoro.io `/fonts` + `/ui` read at 1440):** headings are balanced and prose is `pretty` globally (`.site-theme` in `globals.css`), so never reword a heading, add a `<br>` or a non-breaking space to fix a wrap. A face is not done until its longest seeded word fits the narrowest column at 390 and 844: display sizes come from `text-*` steps (one step down below `sm` for wide faces: Syne, Rubik Mono, Unbounded, Syncopate, Luckiest Guy, Bungee), leading 0.85-1.05 on display, 1.5-1.7 on body, prose ≤ 65ch (`max-w-prose`), never `break-all`, `[overflow-wrap:anywhere]` or `hyphens: auto` on words (e-mail addresses only; `anywhere` also shrinks min-content, so a grid column squeezes and splits « Brabançons » mid-word: use `break-words`, which only breaks a word that cannot fit a line on its own). Oblique / skewed display (`-skew-x-*`, Exo italics) overhangs its box by ≈ 0.21 × height / 2: `px-[0.12em]`. Leading-none faces with accents (Paytone, Ultra, Almendra, Bungee: « É », « À ») never sit in an `overflow-hidden` box of their own line height.

## Surface superposition (test-enforced)
- Surfaces are tinted paper or deep non-black: `--background`, `--card`, `--muted` are never `#fff` / `#ffffff` (`themes.test.ts`, every preset).
- `--ring` carries data marks and rules: ≥ 3:1 on `--background` **and** on `--muted` (`themes.test.ts`).
- Every stacked surface is a token pair already in `contrast`: text sits on `bg-primary` only as `text-primary-foreground`, on `bg-foreground` only as `text-background`, on `bg-card` only as `text-card-foreground`. A block that stacks fields (Colour Field bands, a flash date stamp) lists its pairs here before it ships.
- Text over a photo has its own backing: the overlay scrim (≥ 55 % black) or a solid stamp (`bg-black/75`). Every shadow is 0-blur, at rest too (a 1px ring or a hard offset); no glow, no blur filter, no glass (`variants.test.ts`).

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
  nearest: { preset: cendre, distance: 0.21 }      # printed by themes.test.ts
```

Send back when a ratio fails, a preset reuses another's primary or pairing, or `tokens` misses a `REQUIRED_THEME_VARS` key (`npx tsx src/components/puck-blocks/themes.test.ts` enforces it).

Handoff: designer owns hexes and pairing; engineer writes `THEMES` and runs the test. Blocks never get hex codes. Next: **uxplanet-style-architect**.
