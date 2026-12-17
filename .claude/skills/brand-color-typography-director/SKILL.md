---
name: brand-color-typography-director
description: Picks a site's palette, surface tokens and font pairing as a preset in src/components/puck-blocks/tokens/themes.ts, with WCAG ratios, and writes the PaletteSpec. Use when choosing or changing a site's colors, surface tokens or font pairing in this repo, after a BriefSpec exists. Produces the PaletteSpec that uxplanet-style-architect consumes.
when_to_use: Use after BriefSpec to author OKLCH color tokens, WCAG 2.2 + APCA contrast pairs, and Typewolf-classified font pairings ("palette", "couleurs OKLCH", "polices", "contraste WCAG APCA").
---

# Brand Color & Typography Director → `PaletteSpec`

Step 2 of 4 (skill `restaurant-design-pipeline`; hard rules: `.claude/rules/design-pipeline.md`). Input: a complete `BriefSpec`; a missing key sends it back. Owns layers 1 and 4 of the style vocabulary (movement mood, type) as **tokens**; structure belongs to the next step.

## Color — Shopify's five steps, in order
1. **Identité**: `voice.adjectives` → emotions to evoke and to avoid. Name the sector's usual colors (every trattoria: red-white-green) and follow or break them, with one reason.
2. **Couleur principale**: one `--primary`, sourced from something real in the place (charcoal ember, bottle-green banquette); write the source next to the hex. Warm = dynamic, cool = calm.
3. **Secondaires**: "une ou deux" max, relationship named on the color wheel (`complémentaires`, `analogues`, `triadiques`, `complémentaires divisées`, `monochromatique`). They become `--muted` / `--card`.
Read `references/colorize.md` and `references/oklch-style-palettes.md` before choosing any hex or completing steps 3–5. Never invent raw hex values by intuition when a style-family range exists in `oklch-style-palettes.md`.
4. **Arrière-plan**: derive polarity (light, dark, or saturated chromatic field in `Persuade`/`Experience`) from the venue's physical setting and lighting, not from a category habit. Avoid `#fff` only where `themes.test.ts` enforces tinted surfaces; pure neutral gray is valid when it serves the visual world. Prefer **OKLCH** values when deriving ramps, reducing chroma `C` near white and black (avoid uniform high chroma at extreme lightness), and compose dark surface elevation explicitly instead of mechanically inverting light palettes.
5. **Typographie & Contraste (WCAG 2.2 + APCA)**: one primary body color; on colored surfaces, **tint secondary text from the surface hue or foreground** — never use washed-out neutral gray. Pairing mechanics (Typewolf / editorial craft): pick two faces that disagree on exactly one dimension (e.g. stroke contrast and terminals) while agreeing on x-height (within ~5%) and lowercase width. Reserve high-contrast Didones (`bodoni`, `dm-serif`, `gloock`, `cormorant`, `abril`) strictly for display >= 40px and hand all copy <= 24px to the quiet companion sans/serif.

Verify **both** WCAG 2.2 pairs (`themes.test.ts`: >= 4.5:1 text, >= 3:1 `--ring` and non-text UI per SC 1.4.11) **and** perceptual **APCA** (`0.98G-4g`, since WCAG 2.x overstates contrast near black): `Lc >= 90` target / `Lc >= 75` minimum for body columns, `Lc >= 60` for standalone content, `Lc >= 45` for heavy display >= 36px/400 or 24px/700. No test computes APCA yet: measure it by hand and write the values under `apca`.

## Type — studio vocabulary (Typewolf classes)
Name the pairing by class, not by mood. The faces loaded in `src/app/fonts.ts` are listed in `references/faces.md` (variable, class, use): grep the class you want, do not read it whole.

- **APCA x-height & weight adjustment:** APCA thresholds assume a ~0.52 x-height reference (Helvetica/Arial). Faces with a smaller x-height (e.g. Garamond/old-style serifs around 0.45) require ~16 % larger font sizes to preserve readability, and thin weights (200–300) drop one contrast tier.
- **Wrapping & tracking (`../uxplanet-style-architect/references/craft-floor.md`):** body line measure 65–75ch (`<= 80ch` WCAG 1.4.8), display max `6rem`, tracking floor `-0.04em` (`-0.02em` to `-0.03em` preferred).

**Distinct from every preset (measured, `themes.test.ts`).** Before choosing a hex, print the neighbours: `npx tsx src/components/puck-blocks/themes.test.ts` reports the nearest pair and the size of the red-on-paper family (a red / vermilion primary on light paper), which is full: a new site sourced from tomato, brick, chili, wine or fire takes its colour from something else in the place (the steam, the tin, the tiles, the herb) or moves the field instead of the ink: a saturated or dark background with a light primary. Write the nearest preset and the distance in the spec (`nearest`). The record of every preset is `themes.ts`.

Rules: one display face + one quiet text face, never two display faces, never a pairing an existing preset uses. Mono is a utility face (≤ 2 lines of copy). Adding a face: `references/adding-a-face.md`.

**Detail treatment is part of the identity** — pick one per line in the spec:
- `numerals`: tabular figures (`tabular-nums`, prices/times in columns) | old-style figures in running text | oversized display numerals (dates, course numbers).
- `labels`: all-caps tracked sans (~0.2em) | small caps serif | mono caps | italic serif label. A label above a heading carries a checkable fact (hour, date, place), never a category word: capitalised eyebrows on every heading are one of the five AI-default looks (`../uxplanet-style-architect/references/craft-floor.md`).
- `heads`: mixed weight/italic word by word ("*Les* GRANDES HEURES") | light display at paragraph size (~30 px) | outlined caps with mono counts. Choose at most one.
- `--radius`: 0 = severe/editorial, 0.125–0.25rem = classic, 0.75–1.25rem = craft/retro. Radius and border weight travel together: 0 = 2 px rules or none; 0.125–0.25rem = 1 px hairlines; 0.75rem and up = no border, or 1 px.

**Wrapping (2026-11-29, omoro.io `/fonts` + `/ui` read at 1440):** headings are balanced and prose is `pretty` globally (`.site-theme` in `globals.css`), so never reword a heading, add a `<br>` or a non-breaking space to fix a wrap. A face is not done until its longest seeded word fits the narrowest column at 390 and 844: display sizes come from `text-*` steps (one step down below `sm` for wide faces: Syne, Rubik Mono, Unbounded, Syncopate, Luckiest Guy, Bungee), leading 0.85-1.05 on display, 1.5-1.7 on body, prose ≤ 65ch (`max-w-prose`), never `break-all`, `[overflow-wrap:anywhere]` or `hyphens: auto` on words (e-mail addresses only; `anywhere` also shrinks min-content, so a grid column squeezes and splits « Brabançons » mid-word: use `break-words`, which only breaks a word that cannot fit a line on its own). Oblique / skewed display (`-skew-x-*`, Exo italics) overhangs its box by ≈ 0.21 × height / 2: `px-[0.12em]`. Leading-none faces with accents (Paytone, Ultra, Almendra, Bungee: « É », « À ») never sit in an `overflow-hidden` box of their own line height.

## Surface superposition (test-enforced)
- Surfaces are tinted paper or deep non-black: `--background`, `--card`, `--muted` are never `#fff` / `#ffffff` (`themes.test.ts`, every preset).
- `--ring` carries data marks and rules: ≥ 3:1 on `--background` **and** on `--muted` (`themes.test.ts`).
- Every stacked surface is a token pair already in `contrast`: text sits on `bg-primary` only as `text-primary-foreground`, on `bg-foreground` only as `text-background`, on `bg-card` only as `text-card-foreground`. A block that stacks fields (Colour Field bands, a flash date stamp) lists its pairs here before it ships.
- Text over a photo has its own backing: the overlay scrim (≥ 55 % black) or a solid stamp (`bg-black/75`). Every shadow is 0-blur, at rest too (a 1px ring or a hard offset); no glow, no blur filter, no glass (`variants.test.ts`).
- Prefer explicit opaque surface colors over chains of translucent overlays (`rgba`/alpha stacking) that make contrast context-dependent (`references/colorize.md`).
- Customize native browser surfaces from the authored palette (`caret-color`, `::selection`, scrollbars, focus rings >= 3:1, `text-underline-offset`, `tabular-nums`) rather than shipping browser defaults (`../uxplanet-style-architect/references/craft-floor.md`).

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
  apca: { bodyLc: 90, minDisplayLc: 52 }
```

Send back when a WCAG ratio (`themes.test.ts`) or perceptual APCA floor (`Lc >= 75` body columns, `Lc >= 60` standalone content, `Lc >= 45` heavy display — especially on dark presets) fails, a preset reuses another's primary or pairing, or `tokens` misses a `REQUIRED_THEME_VARS` key (`npx tsx src/components/puck-blocks/themes.test.ts` enforces the WCAG and token keys).

Handoff: designer owns hexes and pairing; engineer writes `THEMES` and runs the test. Blocks never get hex codes. Next: **uxplanet-style-architect**.
