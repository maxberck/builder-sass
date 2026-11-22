---
name: brand-color-typography-director
description: Use when choosing or changing a site's colors, surface tokens or font pairing in this repo (a preset in src/components/puck-blocks/themes.ts), after a BriefSpec exists. Produces the PaletteSpec that uxplanet-style-architect consumes.
---

# Brand Color & Typography Director → `PaletteSpec`

Step 2 of 4 (`.claude/rules/design-pipeline.md`). Input: a complete `BriefSpec` (from **restaurant-brief-strategist**). If any BriefSpec key is missing, stop and send it back.

The method follows the five steps of Shopify's guide "Comment choisir la bonne palette de couleurs pour votre site" (shopify.com/fr/blog/palette-de-couleur-pour-site-web), in order:

## 1. Définir votre identité de marque
Take the BriefSpec `voice.adjectives` (3–5 adjectives) and `positioning`. Write which emotions the colors must evoke and which they must avoid for this audience. Name the competitors' usual colors (e.g. every trattoria uses red-white-green) and decide: follow the sector code or depart from it, with one reason.

## 2. Choisir une couleur principale
One `--primary`. Use color psychology from the brief, not taste: warm tones (rouge, orange, jaune) are dynamic and attention-grabbing, cool tones (bleu, vert, violet) are calm and professional. Derive it from something real in the place (charcoal ember, bottle-green banquette, terracotta tile) and write that source next to the hex.

## 3. Sélectionner des couleurs secondaires
"Limitez-vous à une ou deux couleurs secondaires." Pick the relationship by name on the roue chromatique: `complémentaires`, `analogues`, `triadiques`, `complémentaires divisées`, `monochromatique`. In this repo, secondaries become `--muted` (quiet surface) and optionally `--card`; the complementary accent is reserved for CTAs (it's `--primary` on buttons).

## 4. Déterminer la couleur d'arrière-plan
The background must "valoriser vos contenus sans les éclipser": a neutral, slightly tinted paper (never pure #fff) for light sites, or a deep non-black (#111–#1c1c1c) when the brief is nocturnal. Test the food photos on it.

## 5. Choisir la couleur de la typographie
One uniform body text color (`--foreground`) with sufficient contrast. Headings may differ in font, not in a new color. Check every pair with a WCAG contrast computation (Shopify points to WebAIM Contrast Checker; the repo test does the same math):
- `--foreground` / `--background`, `--card-foreground` / `--card`, `--primary-foreground` / `--primary`, `--muted-foreground` / `--background`: **≥ 4.5:1**.
- Borders/UI against background: ≥ 3:1 is not required for decorative hairlines, but focus rings (`--ring`) must hit 3:1.

## Typography pairing
- `--site-heading` + `--site-body` from the `next/font` variables in `src/app/layout.tsx` (fraunces, playfair, lora, mincho, bricolage, dm-serif, big-shoulders, cormorant, eb-garamond, gloock, shrikhand, instrument; mono: jetbrains). Adding a font = a new `next/font` import with `preload: false`.
- One display face with character + one quiet text face. Never two display faces. Never the same pairing as an existing preset.
- Allowed, from One Page Love (TAB Kitchen, Madie): a heading that mixes the display face's italic/light and heavy caps word by word ("*Les* GRANDES HEURES"), and a mono face for labels, times and prices (tickets, oven times, corner labels). Mono is a utility face, never body copy for more than 2 lines.
- Also seen live (One Page Love, 2026-11): tracked uppercase sans labels (letter-spacing ~3 px) over an italic serif body (The Devonshire); a **two-tone monochrome** site where one hue carries text, rules and buttons on cream (Le Petit Bleu: teal); outlined (stroke-only) caps section titles with mono counts (Madie); a light-weight display serif used at paragraph size (~30 px) for the intro (Monte). A monochrome preset still needs `--primary` ≠ `--foreground` hue *value* so CTAs stand out (darker or lighter step).
- Shopify reference palettes that fit venues not yet in the repo: « Ardoise et ivoire » (charcoal + ivory, vintage premium: a cave), « Côtier » (sky blue, warm beige, earthy brown: seaside), « Noir audacieux et or » (black + gold: a night bar), « Automnal » (plum + forest green + warm beige).
- `--radius` is part of the identity (0 = editorial/severe, 0.25rem = classic, 0.75–1.25rem = warm/craft).

## 6. Signature surfaces
Blocks with their own surface still use tokens only, and each pair must reach 4.5:1: `ShowcaseHero:board` (chalkboard = `bg-foreground` / `text-background`), `Menu:ticket` (paper = `bg-card` / `text-card-foreground`), `ShowcaseHero:spotlight` (fixed `bg-black` / white, 21:1), `Bento` inverse tile (`bg-primary` / `text-primary-foreground`), `Arrivals` board (`bg-foreground` / `text-background`), `Sauces` dabs (each `swatch` is one of the pairs above plus `bg-muted` / `text-foreground`), `ShowcaseHero:pane` status pill (`bg-foreground/85` / `text-background`), `ShowcaseHero:diptych` (white on the 55 % black scrim). Check them in the PaletteSpec `contrast` list when the site uses them.

## Output — fenced YAML, all keys required
```yaml
PaletteSpec:
  slug: kuro-izakaya
  preset: izakaya                 # key in THEMES
  identity: [direct, nocturne, précis]
  primary: { hex: "#c8361f", source: "vermillon des lanternes" }
  secondary: { relationship: complémentaires, colors: ["#1f1c1c"] }
  background: "#121112"
  text: "#ece6da"
  tokens: { --background: "#121112", --foreground: "#ece6da", ... }   # every REQUIRED_THEME_VARS key
  fonts: { heading: "var(--font-mincho)", body: "var(--font-instrument)", radius: "0rem" }
  contrast: [{ pair: "foreground/background", ratio: 14.9 }, ...]
```

## Refuse / send back when
A ratio is under the threshold, a preset reuses another preset's primary or font pairing, or `tokens` misses a `REQUIRED_THEME_VARS` key (`src/components/puck-blocks/themes.test.ts` enforces both).

## Designer ↔ engineer handoff
Designer owns hex values and pairing; engineer writes them into `THEMES` and runs `npx tsx src/components/puck-blocks/themes.test.ts`. Blocks never get hex codes: only tokens. Next: **uxplanet-style-architect**.
