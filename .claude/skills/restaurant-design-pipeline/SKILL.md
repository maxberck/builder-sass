---
name: restaurant-design-pipeline
description: Runs the four-step restaurant design pipeline in order (restaurant-brief-strategist, brand-color-typography-director, uxplanet-style-architect, anti-slop-ui-auditor) and checks that each spec hands off complete. Use for any new or reworked restaurant or client site design in this repo, a new demo under prisma/restaurants/, or before calling a site design done.
---

# Restaurant Design Pipeline

Hard rules, their owners, backward compatibility and wrapping: `.claude/rules/design-pipeline.md` (rules, auto-loaded by path).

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
