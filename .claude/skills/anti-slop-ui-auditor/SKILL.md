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

Clipped text inside fixed-height boxes is an `overflow` finding even when the page does not scroll sideways: `[...document.querySelectorAll('.site-theme p, .site-theme h3')].filter(e => e.scrollHeight > e.clientHeight + 1)` (2026-11-27: a fixed-row salon grid crushed one-row frames and cut their names). Counting list items in a test or a probe: match `/<li[ >]/`, since React emits `<link rel="preload">` for every image. The clipped-text probe also catches `.sr-only` lines (1 px boxes, by design): skip them (`:not(.sr-only)`).

Wide display faces in a grid column (Syne, Rubik Mono, Luckiest Guy): a grid item's `min-width: auto` lets one long word widen the column, so the page scrolls sideways at 390 and `break-words` splits the name mid-word at 1440 (Facette, 2026-11-28). Fix in the block: `min-w-0` on the text column and one size down, then look at the name at both widths. Inline fields are React nodes in the editor (2026-11-28, sites 46-55): a block that joins them (`[a, b].join(" · ")`), puts them in a template literal or slices them for an initial prints `[object Object]` in the editor only; `editing.test.ts` catches it. Render them side by side with a conditional separator, and take initials only from `typeof x === "string"`. One-ink (riso) photos multiply a grayscale photo over the ink: a dark source photo prints almost black; pick a light photo and check it on the openings sheet.

## 2b. `wrap` — every heading, all three viewports (2026-11-29)
Per heading (`h1-h3, .site-heading`, skip `aria-hidden`, `.sr-only`, `svg`), walk its text nodes, take each word's `Range.getClientRects()` and group them into lines by `top`:
- **mid-word**: one word's rects sit on 2+ lines (a compound breaking at its own hyphen is fine) → `wrap`, block;
- **widow**: 3+ words and the last line holds one word narrower than half the longest line (a balanced « Une ancienne / imprimerie » is not a widow, « TABLE DE / DURBUY » is); **dangling**: a line ends on « à, de, du, le, la, les, en, et, au, aux, un, une, des, sur, par » → `wrap`, block on h1-h2 (with `text-wrap: balance` and `glue()` both should be 0, except two-word names that cannot fit one line and ties longer than the shared 13-character cap, e.g. « à / Saint-Gilles », which are minor: tying them splits a word in the wide faces);
- **spill**: the glyphs' right / left edge passes the parent's content box (skewed and italic display overhang) → `overflow`;
- **measure**: a `p` over 140 characters wider than 80ch or narrower than 16ch (`canvas.measureText("0")` for the ch width) → `wrap`, minor.
Count headings checked and report the hits per viewport.  The fix is shared CSS or the block, never a seed reword (`brand-color-typography-director`, Wrapping).

## 2c. `skeleton` + `similarity` — page architecture side by side
`restaurants.test.ts` enforces the skeleton locks (`uxplanet-style-architect` §3). Also look at the result: list each site's four skeletons (types, signature = SIG) for the batch and its 4 neighbours each side; two sites whose pages differ only by which signature fills the same slots are a `skeleton-clone`, even when the test passes. Pages of 1 block are fine; pages that are all 2-3 blocks are not.
Then compare what the eye sees, zone by zone (opening, page header, form, footer): paint each zone's rects on a 12×8 grid (text 1, field 2, image 3, heading 4) and compare sites cell by cell at 1440. Two neighbours ≥ 80 % alike in the same zone, or a group of more than 8 sites ≥ 80 % alike, is a `clone` finding whatever their variant names are.

## 2d. `nav` — mobile burger, every site, 390×844 and 844×390 (2026-11-29)
Per home page: `.site-burger` visible and ≥ 44×44, no overflow, `nav` inside the viewport. Click it: `#site-menu` is `:popover-open`, its panel (`#site-menu > div`) starts at top 0 at full width, not pure white; 4 links, each row ≥ 44 px, link/panel contrast ≥ 4.5:1 (composite alpha), no word on 2 lines (Range rects), none past the right edge. `Escape` closes and focus returns to the burger; a tap on the scrim closes **without navigating** (the URL must not change: a native `::backdrop` passes the tap to the link under it, 2026-11-29); at 390, Enter on the burger then Tab ×2 lands on the first link. Follow one link (URL ends `/carte`) and an in-page `#anchor` (sheet closes). At 1440: no burger, `#site-menu` computes `display: contents`, 4 links inside the `nav` box. Under `reducedMotion: "reduce"` the open panel has `transition-duration: 0s`. Editor (`/editor/<seed id>`): no `.site-burger`, labels inline-editable.

## 2e. `concept` — carriers, not drawings (every site)
Each concept comes from type, grid, surfaces, real photos or `conceptData`. On the page, with root `ornaments: "none"`, list what is still drawn:
```js
() => [...document.querySelectorAll('.site-theme > section, .site-theme > footer')].flatMap(e => [
  ...[...e.querySelectorAll('svg')].filter(v => !v.closest('a,button,[role=img],[data-mark]') && !v.classList.contains('lucide') && v.getBoundingClientRect().width),
  ...[...e.querySelectorAll('[aria-hidden]')].filter(x => { const c = getComputedStyle(x), r = x.getBoundingClientRect(); return r.width > 14 && r.height > 8 && !x.textContent.trim() && !x.querySelector('img') && (c.clipPath !== 'none' && !/inset/.test(c.clipPath) || c.borderRadius !== '0px' || /gradient/.test(c.backgroundImage) && !/to top, rgba\(0, 0, 0/.test(c.backgroundImage) || c.rotate !== 'none'); }),
])
```
Every hit is a `drawing` finding unless it plots a number it also prints (`data-mark`). Fix it in the block with `data-ornament`, and re-check the layout: a hidden marker must not leave an empty grid column (narrow text probe, §2b).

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
Gate first: `npx tsx src/components/puck-blocks/variants.test.ts` (anti-slop motion gate: no `hover:scale-*`, `hover:-translate-y-*`, `hover:shadow-md+`, `animate-bounce/pulse/ping/spin`, `transition-all` in blocks; no `scale()`, float-up translate, blurred box-shadow or blur filter in the site presets). Desktop: hover one `.motion-card` / `.motion-media` / `.motion-cta` per site, check the computed `transform` stays `none` and every `box-shadow` blur is 0, hovered and at rest, then re-run §2 (`overflow` stays false). Landscape phone at scroll 0: first section `opacity: 1`; after scrolling to the bottom, every section `opacity: 1`. **Mid-scroll void** (every home, 3 viewports): step down by 1/8 of the viewport, two frames each, and add up the part of the viewport covered by sections at `opacity < 0.4` or clipped by `inset()`; more than 135 px at any step is a `void` finding (the end state alone hid a 54 % blank screen). Under `reducedMotion: "reduce"`:
```js
() => [...document.querySelectorAll('.site-theme section')].filter(s => { const c = getComputedStyle(s); return c.opacity !== '1' || c.transform !== 'none'; }).length   // 0
```
`.site-ticker` has `animation-name: none` and its `aria-hidden` copy is hidden.

## 6. `editor` — logged in as admin
Per site, `http://localhost:3100/editor/<seed id>?slug=/contact` (ids like `demo-resto-friterie`, searchable in the `/admin/sites` catalog) (and `/carte`): change a field of the ContactForm, Footer and one info block in the right panel and see it in the preview; switch one `layout`/`variant` select and see the render change; try to drag one content block one slot: the order must not change (section order is locked, `editor-permissions.md`); on a `Menu`, add and remove a dish with the in-canvas buttons and undo both. `browser_console_messages` empty, no Next/Turbopack overlay. Never publish. Logging in needs the admin's current password (changed at first login): ask the user to sign in in the Playwright browser; never forge a session cookie.

Editor driving notes (Puck): field ids are `<blockId>_<type>_<prop>` (`#volute-contact-Footer-3_text_note`, `_select_layout`, `_select_tone`); select option values are JSON (`selectOption('{"value":"balloon"}')`); the outline buttons in the left panel (`getByRole('button', { name: 'ContactForm', exact: true })`) select a block; the canvas is `frameLocator('iframe')` with `[data-puck-component]` wrappers; in-canvas item buttons need `click({ force: true })`.

## Blocking findings (any one → `status: block`)
| Rule | Check |
|---|---|
| clone | ≥ 80 % alike on the zone grid (§2c); or neighbours share navbar, opening, footer, first-3 home blocks, motion, `/carte` menu staging or contact layout; or two sites differ only by color/font |
| pre-footer | neighbours close their home on the same `type:layout` or role; a `type:layout` closes more than two homes; the pre-footer repeats the footer's content (hours twice) or surface (inverse over inverse) |
| template-fatigue | two footers or two contact forms read alike side by side; any `Features:cards` / `ContactForm:stacked` in a demo; an equal-box grid (§4) the LayoutSpec does not name |
| slop-copy | banned phrase; a claim without a concrete noun; English filler in French copy |
| contrast | any pair < 4.5:1 (display ≥ 24 px: < 3:1) after alpha compositing (§2f); text on a photo without its own backing; a pure `#fff` surface |
| broken-image | `brokenImages` non-empty, wrong subject, missing alt |
| overflow | `overflow: true`, clipped text, nav unreachable at 390 px, no burger or a burger < 44 px below lg, a sheet that does not open / close on Escape / closes by navigating, a heading spilling past its padding (§2b) |
| wrap | a word split mid-word at any viewport; a widow or a dangling « de / la » on an h1-h2 at two or more of the three viewports, over-cap ties excepted (§2b); at one viewport it is minor |
| skeleton-clone | the macro-architecture test fails, or two sites in a window of 5 share their page cadence with only the signature swapped (§2c) |
| cookie-cutter | hero → 3 icon cards → testimonial → CTA; centered-everything; gradients/blobs/glass |
| broken-flow | no primary CTA on home, nav link to a 404, form field without a label |
| drawing | any site: a drawn object, mascot or decorative shape stands for the concept (§2e); data marks that carry their numbers are fine |
| void | more than 135 px of blank, unrevealed section at any scroll step (§5) |
| scroller | anything in the page that scrolls sideways, shows a native scrollbar, or has slide chrome (counter, arrows, dots); the burger popover is not one |
| shadow | a blurred `box-shadow`, a blur filter or `backdrop-filter`, at rest or on hover |
| palette | `themes.test.ts` fails, or two presets read as one side by side |
| photo | a branded label or a wrong subject (the alt names a dish the photo does not show): look at every new photo on a contact sheet |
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
  checks: [gates, rendered, wrap, nav, skeleton, similarity, concept, contrast, openings, signatures, template-fatigue, motion, void, reduced-motion, photos, editor]
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards → 1 col below sm" }
```
`pass` only with zero `block` findings after re-running the gates on the fixed build. Write it to `.claude/skills/anti-slop-ui-auditor/last-audit.md` (replace) and report it verbatim. A block fix that changes a variant goes back through **uxplanet-style-architect**.
