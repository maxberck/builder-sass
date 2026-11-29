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

Clipped text inside fixed-height boxes is an `overflow` finding even when the page does not scroll sideways: `[...document.querySelectorAll('.site-theme p, .site-theme h3')].filter(e => e.scrollHeight > e.clientHeight + 1)` (2026-11-27: a fixed-row salon grid crushed one-row frames and cut their names). Counting list items in a test or a probe: match `/<li[ >]/`, since React emits `<link rel="preload">` for every image. The clipped-text probe also catches `.sr-only` lines (1 px boxes, by design): skip them (`:not(.sr-only)`), and skip items inside a horizontal reel (`overflow-x-auto`) in the overflow culprit list — only `scrollWidth > innerWidth` counts (2026-11-28).

Wide display faces in a grid column (Syne, Rubik Mono, Luckiest Guy): a grid item's `min-width: auto` lets one long word widen the column, so the page scrolls sideways at 390 and `break-words` splits the name mid-word at 1440 (Facette, 2026-11-28). Fix in the block: `min-w-0` on the text column and one size down, then look at the name at both widths. Inline fields are React nodes in the editor (2026-11-28, sites 46-55): a block that joins them (`[a, b].join(" · ")`), puts them in a template literal or slices them for an initial prints `[object Object]` in the editor only; `editing.test.ts` catches it. Render them side by side with a conditional separator, and take initials only from `typeof x === "string"`. One-ink (riso) photos multiply a grayscale photo over the ink: a dark source photo prints almost black; pick a light photo and check it on the openings sheet.

## 2b. `wrap` — every heading, all three viewports (2026-11-29)
Per heading (`h1-h3, .site-heading`, skip `aria-hidden`, `.sr-only`, `svg`), walk its text nodes, take each word's `Range.getClientRects()` and group them into lines by `top`:
- **mid-word**: one word's rects sit on 2+ lines (a compound breaking at its own hyphen is fine) → `wrap`, block;
- **widow**: 3+ words and the last line holds one word narrower than half the longest line (a balanced « Une ancienne / imprimerie » is not a widow, « TABLE DE / DURBUY » is); **dangling**: a line ends on « à, de, du, le, la, les, en, et, au, aux, un, une, des, sur, par » → `wrap`, block on h1-h2 (with `text-wrap: balance` both should be 0 except two-word names like « La / Pommeraie » that cannot fit one line);
- **spill**: the glyphs' right / left edge passes the parent's content box (skewed and italic display overhang) → `overflow`;
- **measure**: a `p` over 140 characters wider than 80ch or narrower than 16ch (`canvas.measureText("0")` for the ch width) → `wrap`, minor.
Count headings checked and report the hits per viewport. Reels (`overflow-x-auto`, scroll-snap) are not spills. The fix is shared CSS or the block, never a seed reword (`brand-color-typography-director`, Wrapping).

## 2c. `skeleton` — page architecture side by side
`restaurants.test.ts` enforces the §3b locks of `uxplanet-style-architect` from site 36 on. Also look at the result: list each site's four skeletons (types, signature = SIG) for the batch and its 4 neighbours each side; two sites whose pages differ only by which signature fills the same slots are a `skeleton-clone`, even when the test passes. Pages of 1 block are fine; pages that are all 2-3 blocks are not.

## 2d. `nav` — mobile burger, every site, 390×844 and 844×390 (2026-11-29)
Per home page: `.site-burger` visible and ≥ 44×44, no overflow, `nav` inside the viewport. Click it: `#site-menu` is `:popover-open`, its panel (`#site-menu > div`) starts at top 0 at full width, not pure white; 4 links, each row ≥ 44 px, link/panel contrast ≥ 4.5:1 (composite alpha), no word on 2 lines (Range rects), none past the right edge. `Escape` closes and focus returns to the burger; a tap on the scrim closes **without navigating** (the URL must not change: a native `::backdrop` passes the tap to the link under it, 2026-11-29); at 390, Enter on the burger then Tab ×2 lands on the first link. Follow one link (URL ends `/carte`) and an in-page `#anchor` (sheet closes). At 1440: no burger, `#site-menu` computes `display: contents`, 4 links inside the `nav` box. Under `reducedMotion: "reduce"` the open panel has `transition-duration: 0s`. Editor (`/editor/<seed id>`): no `.site-burger`, labels inline-editable.

## 2e. `concept` — carriers, not drawings (2026-11-29)
Per new site, read the LayoutSpec `carriers` and look at the opening, signature, pre-footer, footer and form: each concept must come from type, grid, surfaces, real photos or `conceptData`. Count drawn objects:
```js
() => [...document.querySelectorAll('.site-theme section, .site-theme footer')].map(s => ({ block: s.querySelector('h1,h2,.site-heading')?.textContent.trim().slice(0, 30), svg: [...s.querySelectorAll('svg')].filter(v => !v.closest('a,button,[role=img]')).length }))
```
Every `svg` outside a control, the `HoursAndAddress` pin / phone / mail markers or a labelled data figure (`role="img"` with numbers in its label or caption) is a `drawing` finding; decorative CSS shapes (a circle, triangle, blob or squiggle that carries no data) count too. `signatures.test.ts` gates sites 56-65 statically; this check covers what CSS draws.

## 2f. `contrast` — stacked surfaces and overlays
For every text node on a non-page surface (bands, stamps, inverse footers, chips, text on photos), composite the alpha chain to the first opaque ancestor and compare with the text colour: ≥ 4.5:1, ≥ 3:1 for display ≥ 24 px. Text on a photo needs its own backing (scrim ≥ 55 % black or a solid stamp); measure against the lightest pixel the backing allows (white under the scrim). Report the minimum per site and viewport. Tailwind v4 computes `/85` alphas and some tokens as `oklab(…)`: convert through a 1 px canvas (`fillStyle` → `getImageData`) before computing luminance, or the probe reads them as black (2026-11-29: a false 1.00:1 on the Pellicule sheet, really 14.9:1).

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

Read each equal-box hit with its row count (`new Set(children.map(c => Math.round(c.getBoundingClientRect().top))).size`): a hit whose children sit on as many rows as there are children is a vertical list (ruled rows, form fields), not a grid; decorative bars (drips, photo corners) are not cards either. Only same-row box sets need a LayoutSpec `cards` entry.
Pre-footer vs footer, by text: read the pre-footer's copy against the footer `facts` / `note`. Hours, an event day (« jeudi 19 h ») or a booking rule said in both is a `pre-footer` block (2026-11-27: three of five new sites repeated one; fixed by giving the footer facts the pre-footer does not carry). A dark pre-footer over a footer on the same `bg-background` reads as one band: the footer takes `bg-muted` or a hard top rule.

## 5. `motion` + `reduced-motion`
Gate first: `npx tsx src/components/puck-blocks/variants.test.ts` (anti-slop motion gate: no `hover:scale-*`, `hover:-translate-y-*`, `hover:shadow-md+`, `animate-bounce/pulse/ping/spin`, `transition-all` in blocks; no `scale()`, float-up translate, blurred box-shadow or blur filter in the site presets). Desktop: hover one `.motion-card` / `.motion-media` / `.motion-cta` per site, check the computed `transform` stays `none` (except `brutal`) and every `box-shadow` blur is 0, then re-run §2 (`overflow` stays false). Landscape phone at scroll 0: first section `opacity: 1`; after scrolling to the bottom, every section `opacity: 1`. Under `reducedMotion: "reduce"`:
```js
() => [...document.querySelectorAll('.site-theme section')].filter(s => { const c = getComputedStyle(s); return c.opacity !== '1' || c.transform !== 'none'; }).length   // 0
```
`.site-ticker` has `animation-name: none` and its `aria-hidden` copy is hidden.

## 6. `editor` — logged in as admin
Per site, `http://localhost:3100/editor/<seed id>?slug=/contact` (ids like `demo-resto-friterie`, listed on `/dashboard`) (and `/carte`): change a field of the ContactForm, Footer and one info block in the right panel and see it in the preview; switch one `layout`/`variant` select and see the render change; try to drag one content block one slot: the order must not change (section order is locked, `editor-permissions.md`); on a `Menu`, add and remove a dish with the in-canvas buttons and undo both. `browser_console_messages` empty, no Next/Turbopack overlay. Never publish. Logging in needs the admin's current password (changed at first login): ask the user to sign in in the Playwright browser; never forge a session cookie.

Editor driving notes (Puck): field ids are `<blockId>_<type>_<prop>` (`#volute-contact-Footer-3_text_note`, `_select_layout`, `_select_tone`); select option values are JSON (`selectOption('{"value":"balloon"}')`); the outline buttons in the left panel (`getByRole('button', { name: 'ContactForm', exact: true })`) select a block; the canvas is `frameLocator('iframe')` with `[data-puck-component]` wrappers; in-canvas item buttons need `click({ force: true })`.

## Blocking findings (any one → `status: block`)
| Rule | Check |
|---|---|
| clone | neighbours share navbar, opening, footer, first-3 home blocks, motion, `/carte` menu staging or contact layout; or two sites differ only by color/font |
| pre-footer | neighbours close their home on the same `type:layout` or role; a `type:layout` closes more than two homes; the pre-footer repeats the footer's content (hours twice) or surface (inverse over inverse) |
| template-fatigue | two footers or two contact forms read alike side by side; any `Features:cards` / `ContactForm:stacked` in a demo; an equal-box grid (§4) the LayoutSpec does not name |
| slop-copy | banned phrase; a claim without a concrete noun; English filler in French copy |
| contrast | any pair < 4.5:1 (display ≥ 24 px: < 3:1) after alpha compositing (§2f); text on a photo without its own backing; a pure `#fff` surface |
| broken-image | `brokenImages` non-empty, wrong subject, missing alt |
| overflow | `overflow: true`, clipped text, nav unreachable at 390 px, no burger or a burger < 44 px below lg, a sheet that does not open / close on Escape / closes by navigating, a heading spilling past its padding (§2b) |
| wrap | a word split mid-word, a widow or a dangling « de / la » on an h1-h2 at any of the three viewports (§2b) |
| skeleton-clone | the macro-architecture test fails, or two sites in a window of 5 share their page cadence with only the signature swapped (§2c) |
| cookie-cutter | hero → 3 icon cards → testimonial → CTA; centered-everything; gradients/blobs/glass |
| broken-flow | no primary CTA on home, nav link to a 404, form field without a label |
| drawing | from site 56: a drawn object, mascot or decorative shape stands for the concept (§2e); data marks that carry their numbers are fine |
| structure-repeat | the batch's inner pages all open the same way (photo stage + two blocks) or two sites differ only by the signature in the same slots (§2c) |
| motion | hover overflow/shift, content stuck below `opacity: 1`, any motion under reduce; a hover that scales, floats up, glows or casts a blurred shadow (nothing moves on hover; `brutal` = 0-blur inset press); any entrance that moves sideways (`translateX`); a hover cue that does not match the LayoutSpec `hover:` |
| no-signature | signature missing, a uniform card grid, or used by another site |
| editor | a seeded prop with no Puck field (fix the block, never the test), a field that can't be typed, a block that can be dragged, inserted or deleted, in-canvas item buttons that do nothing, console errors |

Non-blocking (`severity: minor`): spacing drift, one weak crop, copy that could be sharper.

## Output — fenced YAML
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, ..., landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, wrap, nav, skeleton, concept, contrast, openings, signatures, template-fatigue, motion, reduced-motion, editor]
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards → 1 col below sm" }
```
`pass` only with zero `block` findings after re-running the gates on the fixed build. Write it to `.claude/skills/anti-slop-ui-auditor/last-audit.md` (replace) and report it verbatim. A block fix that changes a variant goes back through **uxplanet-style-architect**.
