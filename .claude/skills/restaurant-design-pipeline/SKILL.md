---
name: restaurant-design-pipeline
description: Runs the four-step restaurant design pipeline in order (restaurant-brief-strategist, brand-color-typography-director, uxplanet-style-architect, anti-slop-ui-auditor) and checks that each spec hands off complete. Use for any new or reworked restaurant or client site design in this repo, a new demo under prisma/restaurants/, or before calling a site design done.
---

# Restaurant Design Pipeline

Hard rules, their owners, backward compatibility and wrapping: `.claude/rules/design-pipeline.md` (rules, auto-loaded by path).

Four project skills in `.claude/skills/`, run **in this order**. Each one outputs a fenced YAML spec that the next one requires; a missing key sends the work back one step. The brief wins: when it explicitly calls for a period, palette or surface mood, honour it instead of falling back on neutral restraint.

| # | Skill (file) | Output | Owns |
| --- | --- | --- | --- |
| 1 | `restaurant-brief-strategist` (`.claude/skills/restaurant-brief-strategist/SKILL.md`) | `BriefSpec` | positioning, service facts, real French menu + prices, page purposes, voice, banned phrases |
| 2 | `brand-color-typography-director` (`.claude/skills/brand-color-typography-director/SKILL.md`) | `PaletteSpec` | `THEMES` preset tokens, font pairing, radius, WCAG 2.2 + APCA Lc ratios |
| 3 | `uxplanet-style-architect` (`.claude/skills/uxplanet-style-architect/SKILL.md`) | `LayoutSpec` | named style on 4 layers, spatial thesis, five carriers, geometry per zone, section cadence, root `motion`, no-clone rule, landing `showcase` copy |
| 4 | `anti-slop-ui-auditor` (`.claude/skills/anti-slop-ui-auditor/SKILL.md`) | `AuditVerdict` | automated gates + Playwright at 390x844 / 844x390 / 768x1024 / 1440x900, wrap, skeleton + zone similarity, drawings, contrast, mid-scroll void, hover + reduced motion, photos, editor edit / locked-order check; `block` stops approval |

No client restaurant site is done until all four specs exist and the `AuditVerdict` is `pass` with every `checks` entry run.

## Two passes before any code
1. **Plan (tokens and structure):** steps 1–3 produce `BriefSpec`, `PaletteSpec`, `LayoutSpec`. The colour steps live in `brand-color-typography-director`.
2. **Critical review against the brief:** before writing a seed or a block, reread the three specs against the `BriefSpec` and answer in writing:
   - Does every page purpose and `conceptData` value reach a block, and is the signature built from data, photos and type?
   - Which of the five AI-default looks (`.claude/skills/uxplanet-style-architect/references/craft-floor.md`) is nearest, and what in the specs moves away from it?
   - Quality floor: contrast pairs listed, keyboard focus visible on every control, structure planned for 390 → 1440, root `motion` with a reduced-motion fallback.
   A "no" sends the work back to the step that owns it. Only then write code; step 4 audits the render.
