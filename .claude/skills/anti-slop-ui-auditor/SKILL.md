---
name: anti-slop-ui-auditor
description: Use when a site, demo, landing section or Puck block in this repo is about to be called done, or when pages look generic, cloned, cramped on mobile or AI-written, or footers, contact forms and info sections look the same across sites. Final gate after uxplanet-style-architect; outputs an AuditVerdict that blocks approval on any blocking finding.
---

# Anti-Slop UI Auditor → `AuditVerdict`

Step 4 of 4 (`.claude/rules/design-pipeline.md`). Inputs: the three specs and the **rendered** pages. A verdict without a rendered check is not a verdict. Every `checks` entry below is required.

## 1. `gates` — automated, all green first
```bash
npx tsx prisma/restaurants/restaurants.test.ts                   # locks, caps, banned copy, editor fields
CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts    # every image answers 200
npx tsx src/components/puck-blocks/themes.test.ts                # WCAG per preset
npx tsx src/components/puck-blocks/variants.test.ts              # old pages keep their render
npx tsc --noEmit && npm run lint
```
Plus the full list in `CLAUDE.md` before concluding.

## 2. `rendered` — Playwright MCP, 390×844, 844×390, 1440×900
Pages: `http://localhost:3100/demo/<slug>` + `/carte`, `/histoire`, `/contact` per site, and `/` (landing `#modeles`). Scroll to the bottom (lazy images), then:
```js
() => ({
  overflow: document.documentElement.scrollWidth > innerWidth,
  brokenImages: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
  noAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
})
```
Screenshot each page/viewport and look at it. Scroll first or screenshot with `locator.screenshot()` after `scrollIntoViewIfNeeded()`: a full-page shot taken without scrolling shows unrevealed sections as blank. Home first screen at 390×844, measured:
```js
() => ({ h1: document.querySelector('h1').getBoundingClientRect().bottom, cta: document.querySelector('.motion-cta')?.getBoundingClientRect().bottom, img: document.querySelector('section img')?.getBoundingClientRect().top })   // all ≤ 844
```
An overflow hit names the culprit with `[...document.querySelectorAll('.site-theme *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1)`; a long single word in a wide display face is fixed in the block (let the heading wrap), never by rewording one seed.

## 3. `openings` + `signatures` — side by side, 1440
First viewport of every home page together: no shared silhouette. Each site's `signature` screenshotted: unlike every other site's sections and unlike a card grid.

## 4. `template-fatigue` — side by side, 1440 and 390
Screenshot, for all sites, the **footer**, the **pre-footer zone** (the home block right before the footer, with the footer under it in the same shot), the **`/contact` form** and every **info section** (`Features`, `HoursAndAddress`, `ProductGrid`), and lay them out in one row per kind. The pre-footer row also checks the LayoutSpec `preFooter` role. Then:
```js
// in each page: equal-box grids (≥ 3 siblings, same width, all bordered/filled)
() => [...document.querySelectorAll('.site-theme section')].filter(s => [...s.querySelectorAll('*')].some(g => {
  const k = [...g.children]; if (k.length < 3) return false;
  const w = k.map(c => Math.round(c.getBoundingClientRect().width));
  return new Set(w).size === 1 && w[0] < innerWidth / 2 && k.every(c => { const cs = getComputedStyle(c); return cs.borderStyle !== 'none' && cs.borderWidth !== '0px' || cs.backgroundColor !== getComputedStyle(s).backgroundColor; });
})).length
```
Read each hit: a hit is fine only when the LayoutSpec `cards` entry names it as the style's card treatment.

## 5. `motion` + `reduced-motion`
Gate first: `npx tsx src/components/puck-blocks/variants.test.ts` (anti-slop motion gate: no `hover:scale-*`, `hover:-translate-y-*`, `hover:shadow-md+`, `animate-bounce/pulse/ping/spin`, `transition-all` in blocks; no `scale()`, float-up translate, blurred box-shadow or blur filter in the site presets). Desktop: hover one `.motion-card` / `.motion-media` / `.motion-cta` per site, check the computed `transform` stays `none` (except `brutal`) and every `box-shadow` blur is 0, then re-run §2 (`overflow` stays false). Landscape phone at scroll 0: first section `opacity: 1`; after scrolling to the bottom, every section `opacity: 1`. Under `reducedMotion: "reduce"`:
```js
() => [...document.querySelectorAll('.site-theme section')].filter(s => { const c = getComputedStyle(s); return c.opacity !== '1' || c.transform !== 'none'; }).length   // 0
```
`.site-ticker` has `animation-name: none` and its `aria-hidden` copy is hidden.

## 6. `editor` — logged in as admin
Per site, `http://localhost:3100/editor/<seed id>?slug=/contact` (ids like `demo-resto-friterie`, listed on `/dashboard`) (and `/carte`): change a field of the ContactForm, Footer and one info block in the right panel and see it in the preview; switch one `layout`/`variant` select and see the render change; try to drag one content block one slot: the order must not change (section order is locked, `architecture.md`); on a `Menu`, add and remove a dish with the in-canvas buttons and undo both. `browser_console_messages` empty, no Next/Turbopack overlay. Never publish. Logging in needs the admin's current password (changed at first login): ask the user to sign in in the Playwright browser; never forge a session cookie.

## Blocking findings (any one → `status: block`)
| Rule | Check |
|---|---|
| clone | neighbours share navbar, opening, footer, first-3 home blocks, motion, `/carte` menu staging or contact layout; or two sites differ only by color/font |
| pre-footer | neighbours close their home on the same `type:layout` or role; a `type:layout` closes more than two homes; the pre-footer repeats the footer's content (hours twice) or surface (inverse over inverse) |
| template-fatigue | two footers or two contact forms read alike side by side; any `Features:cards` / `ContactForm:stacked` in a demo; an equal-box grid (§4) the LayoutSpec does not name |
| slop-copy | banned phrase; a claim without a concrete noun; English filler in French copy |
| contrast | any pair < 4.5:1 (display ≥ 24 px: < 3:1); white text on a photo without scrim |
| broken-image | `brokenImages` non-empty, wrong subject, missing alt |
| overflow | `overflow: true`, clipped text, nav unreachable at 390 px |
| cookie-cutter | hero → 3 icon cards → testimonial → CTA; centered-everything; gradients/blobs/glass |
| broken-flow | no primary CTA on home, nav link to a 404, form field without a label |
| motion | hover overflow/shift, content stuck below `opacity: 1`, any motion under reduce; a hover that scales, floats up, glows or casts a blurred shadow (nothing moves on hover; `brutal` = 0-blur inset press); any entrance that moves sideways (`translateX`); a hover cue that does not match the LayoutSpec `hover:` |
| no-signature | signature missing, a uniform card grid, or used by another site |
| editor | a seeded prop with no Puck field (fix the block, never the test), a field that can't be typed, a block that can be dragged, inserted or deleted, in-canvas item buttons that do nothing, console errors |

Non-blocking (`severity: minor`): spacing drift, one weak crop, copy that could be sharper.

## Output — fenced YAML
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, ..., landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, template-fatigue, motion, reduced-motion, editor]
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards → 1 col below sm" }
```
`pass` only with zero `block` findings after re-running the gates on the fixed build. Write it to `.claude/skills/anti-slop-ui-auditor/last-audit.md` (replace) and report it verbatim. A block fix that changes a variant goes back through **uxplanet-style-architect**.
