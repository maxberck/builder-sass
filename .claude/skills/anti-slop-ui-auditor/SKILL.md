---
name: anti-slop-ui-auditor
description: Use when a site, demo, landing section or Puck block in this repo is about to be called done, or when pages look generic, cloned, cramped on mobile or AI-written. Final gate after uxplanet-style-architect; outputs an AuditVerdict that blocks approval on any blocking finding.
---

# Anti-Slop UI Auditor → `AuditVerdict`

Step 4 of 4 (`.claude/rules/design-pipeline.md`). Inputs: `BriefSpec`, `PaletteSpec`, `LayoutSpec`, and the **rendered** pages. A verdict without a rendered check is not a verdict.

## Automated gates (run first, all must pass)
```bash
npx tsx prisma/restaurants/restaurants.test.ts          # clones, banned phrases, variants, showcase
CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts   # every image answers 200
npx tsx src/components/puck-blocks/themes.test.ts        # WCAG ratios per preset
npx tsc --noEmit && npm run lint
```

## Rendered check (Playwright MCP, both viewports)
Viewports **390×844** and **1440×900**. Pages: `http://localhost:3100/demo/<slug>` + `/carte`, `/histoire`, `/contact` for each site, plus `http://localhost:3100/` (landing `#modeles`). Run in the page:
```js
() => ({
  overflow: document.documentElement.scrollWidth > innerWidth,
  brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
  noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
})
```
Scroll to the bottom first (images are `loading="lazy"`). Take a screenshot per page/viewport and look at it.

## Blocking findings (any one → `status: block`)
| Rule | Check |
|---|---|
| clone | Two adjacent sites share navbar, hero, footer or first-3 home sequence; or two sites differ only by color/font |
| slop-copy | Any BriefSpec `bannedPhrases`; claims without a concrete noun ("une cuisine d'exception"); English filler in French copy |
| contrast | Any text pair < 4.5:1 (large display text ≥ 24 px: < 3:1); white text on a photo without the scrim |
| broken-image | `brokenImages` non-empty, wrong subject (pizza on the izakaya), or missing alt |
| overflow | `overflow: true`, text cut off, nav links unreachable at 390 px |
| cookie-cutter | Hero → 3 icon cards → testimonial → CTA template; centered-everything with no style from LayoutSpec; decorative gradients/blobs/glass |
| broken-flow | Primary CTA missing on home, nav link to a 404, form without labels |

Non-blocking (`severity: minor`): spacing inconsistencies, one-off weak photo crop, copy that could be sharper.

## Output — fenced YAML
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, landing]
  viewports: [390x844, 1440x900]
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards grid → 1 col below sm" }
```
`status: pass` only when there are zero `block` findings **after** re-running the gates on the fixed build. Report the verdict verbatim to the user.

## Designer ↔ engineer handoff
Designer judges `slop-copy`, `cookie-cutter` and photo fit from screenshots; engineer owns overflow, contrast math, images and tests. A fix to a block goes back through **uxplanet-style-architect** if it changes a variant.
