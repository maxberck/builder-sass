---
paths:
  - "prisma/restaurants/**"
  - "src/components/puck-blocks/**"
  - ".claude/skills/**"
  - ".claude/skills/uxplanet-style-architect/references/**"
  - "docs/audits/last-audit.md"
---

# Restaurant Design Pipeline (anti-slop)

The order of the four skills and the color steps: skill `restaurant-design-pipeline`. This rule keeps what holds while editing blocks and seeds.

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
| Mobile burger popover | `.claude/skills/uxplanet-style-architect/references/block-catalog.md` (Navbar), auditor §2d |
| New block, variant or motion: uniqueness, registration, gates | skill `puck-component-creation` |
| Inline editing, phone/tablet in the editor, visual and motion invariants | `puck-block-invariants.md` |

**Backward compatibility.** Client clones keep their look: a new look is an optional value whose absence renders the old markup. Shared fixes that do reach clones: the 120 px reveal, static photo rows, reserved photo ratios, 0-blur shadows, ruled rows for dishes without a photo.

**Wrapping is shared CSS, never a seed reword.** Headings are balanced, prose is `pretty` (`globals.css`); short French words are tied to the next one by `glue()` (`tones.ts`: 10-character cap in shared blocks, `Infinity` only where measured); words never split (`break-all` only on e-mail addresses); a skewed display heading gets `px-[0.12em]`.

## Current assignments
`npx tsx prisma/restaurants/assignments.ts [site]` prints them from the seed; what the seed cannot say is in `.claude/skills/uxplanet-style-architect/references/site-assignments.md`. Before laying out a site, read its neighbours.

## Last audit
- The latest `AuditVerdict` lives in `docs/audits/last-audit.md`; replace it after each audit.
