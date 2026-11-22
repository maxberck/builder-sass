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
Viewports **390×844**, **844×390** (landscape phone) and **1440×900**. Pages: `http://localhost:3100/demo/<slug>` + `/carte`, `/histoire`, `/contact` for each site, plus `http://localhost:3100/` (landing `#modeles`). Run in the page:
```js
() => ({
  overflow: document.documentElement.scrollWidth > innerWidth,
  brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
  noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
})
```
Scroll to the bottom first (images are `loading="lazy"`). Take a screenshot per page/viewport and look at it.

**Motion check** (desktop): hover one `.motion-card` / `.motion-media` / `.motion-cta` per site, re-run the snippet (`overflow` must stay false) and screenshot the hover state. Then emulate reduced motion (`page.emulateMedia({ reducedMotion: "reduce" })`) and run:
```js
() => [...document.querySelectorAll('.site-theme section')].filter(s => { const c = getComputedStyle(s); return c.opacity !== '1' || c.transform !== 'none'; }).length   // must be 0
```
Ticker (`Manifesto` with `ticker`): under reduced motion the `.site-ticker` track has `animation-name: none` and its `aria-hidden` copy is not displayed.

Also at normal motion: at scroll 0 on a landscape phone (844×390) the first section has `opacity: 1`, and after scrolling to the bottom every section has `opacity: 1` (nothing stuck half-revealed).

## Openings & signatures check (desktop)
Screenshot the first viewport of **every** home page (all sites in `RESTAURANTS`) and look at them side by side: no two may share a silhouette (photo-behind-text twice = block). Then scroll to each site's `signature` (seed field) and screenshot it: it must be visibly unlike every other site's sections, and unlike a card grid.

## Editor check (Playwright, logged in as admin)
For each site: `http://localhost:3100/editor/demo-resto-<slug>?slug=/carte`. Click one Menu block, change a dish name in the right panel and confirm the preview iframe shows it; select a ShowcaseHero/Story and edit its heading; drag one content block (not Navbar/Footer) one slot and back; confirm `browser_console_messages` has no errors and no Next/Turbopack error overlay. Do not publish. The automated half (every seeded prop is a Puck field) is in `restaurants.test.ts`.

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
| motion | Hover causes overflow/layout shift, content stuck below `opacity: 1`, any motion under reduced motion, two adjacent sites with the same `motion` |
| same-opening | Two home first screens read alike side by side, or `restaurants.test.ts` lock 1 fails |
| no-signature | The `signature` block is missing, generic (uniform cards), or used by another site |
| menu-staging | Two adjacent sites stage their `/carte` the same way (same `Menu.layout` as the page's main menu), or a menu over 4 sections has no index (accordion, section counts) |
| editor | Field gate fails (a seeded prop has no Puck field: add the field to the block, never loosen the test), a field can't be typed into, a content block can't be dragged, console/runtime errors in `/editor` |

Non-blocking (`severity: minor`): spacing inconsistencies, one-off weak photo crop, copy that could be sharper.

## Output — fenced YAML
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, landing]
  viewports: [390x844, 1440x900]
  checks: [gates, rendered, openings, signatures, motion, reduced-motion, editor]   # all required
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards grid → 1 col below sm" }
```
`status: pass` only when there are zero `block` findings **after** re-running the gates on the fixed build. Report the verdict verbatim to the user.

## Designer ↔ engineer handoff
Designer judges `slop-copy`, `cookie-cutter` and photo fit from screenshots; engineer owns overflow, contrast math, images and tests. A fix to a block goes back through **uxplanet-style-architect** if it changes a variant.
