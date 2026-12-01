---
paths:
  - "prisma/restaurants/**"
  - "src/components/puck-blocks/**"
  - ".claude/skills/**"
---

# Restaurant Design Pipeline (anti-slop)

Four project skills in `.claude/skills/`, run **in this order**. Each one outputs a fenced YAML spec that the next one requires; a missing key sends the work back one step.

| # | Skill (file) | Output | Owns |
|---|---|---|---|
| 1 | `restaurant-brief-strategist` (`.claude/skills/restaurant-brief-strategist/SKILL.md`) | `BriefSpec` | positioning, service facts, real French menu + prices, page purposes, voice, banned phrases |
| 2 | `brand-color-typography-director` (`.claude/skills/brand-color-typography-director/SKILL.md`) | `PaletteSpec` | `THEMES` preset tokens, font pairing, radius, WCAG ratios |
| 3 | `uxplanet-style-architect` (`.claude/skills/uxplanet-style-architect/SKILL.md`) | `LayoutSpec` | named style on 4 layers, five carriers, geometry per zone, section cadence, root `motion`, no-clone rule, landing `showcase` copy |
| 4 | `anti-slop-ui-auditor` (`.claude/skills/anti-slop-ui-auditor/SKILL.md`) | `AuditVerdict` | automated gates + Playwright at 390×844 / 844×390 / 768×1024 / 1440×900, wrap, skeleton + zone similarity, drawings, contrast, mid-scroll void, hover + reduced motion, photos, editor edit / locked-order check; `block` stops approval |

No client restaurant site is done until all four specs exist and the `AuditVerdict` is `pass` with every `checks` entry run.

## Color & typography steps (Shopify, "palette de couleurs pour site web")
1. Définir votre identité de marque — 3-5 adjectives, emotions, sector codes followed or broken on purpose.
2. Choisir une couleur principale — color psychology (warm = dynamic, cool = calm); `--primary` sourced from something real in the place.
3. Sélectionner des couleurs secondaires — "une ou deux" max, named relationship (complémentaires, analogues, triadiques, complémentaires divisées, monochromatique).
4. Déterminer la couleur d'arrière-plan — neutral tinted paper, or deep non-black for night venues; content first.
5. Choisir la couleur de la typographie — one body color, contrast ≥ 4.5:1 (enforced by `themes.test.ts`).

## Hard rules (each has one owner)
| Rule | Owner |
|---|---|
| Four layers, carriers, geometry per zone, pre-footer, motion and hover | `uxplanet-style-architect` |
| Nothing is drawn, on any of the 65 sites: root `ornaments: "none"` + `data-ornament` in blocks | `uxplanet-style-architect` §1a, auditor §2e |
| Caps and neighbour locks (navbar, motion, headers, footer, form, pre-footer, chronology, notes), skeletons, tones, banned copy | `prisma/restaurants/restaurants.test.ts` |
| Palette distance, red-on-paper family, contrast, no pure white, font pairings | `themes.test.ts` |
| Reveal window, 0-blur shadows, no blur / glass, no sideways scroller, hover gate, variant lists | `variants.test.ts` |
| Galleries: every `Gallery` but `notebook` names a `frame`; captions are numbered by the block; nothing scrolls sideways | `restaurants.test.ts`, `signatures.test.ts` |
| Every seeded prop is a Puck field | `restaurants.test.ts`: fix the block, never the test |
| Section order is locked, clients insert nothing | `editor-permissions.md` |
| Mobile burger popover | `.claude/skills/uxplanet-style-architect/block-catalog.md` (Navbar), auditor §2d |
| New block, variant or motion: uniqueness, editing contract, gates | `puck-component-creation.md` |

**Backward compatibility.** Client clones keep their look: a new look is an optional value whose absence renders the old markup. Shared fixes that do reach clones: the 120 px reveal, static photo rows, reserved photo ratios, 0-blur shadows, ruled rows for dishes without a photo.

**Wrapping is shared CSS, never a seed reword.** Headings are balanced, prose is `pretty` (`globals.css`); short French words are tied to the next one by `glue()` (`tones.ts`: 10-character cap in shared blocks, `Infinity` only where measured); words never split (`break-all` only on e-mail addresses); a skewed display heading gets `px-[0.12em]`.

## Current assignments
`npx tsx prisma/restaurants/assignments.ts [site]` prints them from the seed; what the seed cannot say is in `.claude/skills/uxplanet-style-architect/site-assignments.md`. Before laying out a site, read its neighbours.

## Last audit
- The latest `AuditVerdict` lives in `.claude/skills/anti-slop-ui-auditor/last-audit.md`; replace it after each audit.
