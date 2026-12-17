# Anti-Slop UI Auditor — Checklist détaillée et règles bloquantes

## 2b. `wrap` — every heading, all four viewports (2026-11-29)
Per heading (`h1-h3, .site-heading`, skip `aria-hidden`, `.sr-only`, `svg`), walk its text nodes, take each word's `Range.getClientRects()` and group them into lines by `top`:
- **mid-word**: one word's rects sit on 2+ lines (a compound breaking at its own hyphen is fine) → `wrap`, block;
- **widow**: 3+ words and the last line holds one word narrower than half the longest line (a balanced « Une ancienne / imprimerie » is not a widow, « TABLE DE / DURBUY » is); **dangling**: a line ends on « à, de, du, le, la, les, en, et, au, aux, un, une, des, sur, par » → `wrap`, block on h1-h2 (with `text-wrap: balance` and `glue()` both should be 0, except two-word names that cannot fit one line and ties longer than the shared 13-character cap, e.g. « à / Saint-Gilles », which are minor: tying them splits a word in the wide faces);
- **spill**: the glyphs' right / left edge passes the parent's content box (skewed and italic display overhang) → `overflow`;
- **measure**: a `p` over 140 characters wider than 80ch or narrower than 16ch (`canvas.measureText("0")` for the ch width) → `wrap`, minor.
Count headings checked and report the hits per viewport.  The fix is shared CSS or the block, never a seed reword (`brand-color-typography-director`, Wrapping).

## 2c. `skeleton` + `similarity` — page architecture side by side
`restaurants.test.ts` enforces the skeleton locks (`uxplanet-style-architect` §3). Also look at the result: list each site's four skeletons (types, signature = SIG) for the batch and its 4 neighbours each side; two sites whose pages differ only by which signature fills the same slots are a `skeleton-clone`, even when the test passes. Pages of 1 block are fine; pages that are all 2-3 blocks are not.
Then compare what the eye sees, zone by zone (opening, page header, form, footer): paint each zone's rects on a 12×8 grid (text 1, field 2, image 3, heading 4) and compare sites cell by cell at 1440. Two neighbours ≥ 80 % alike in the same zone, or a group of more than 8 sites ≥ 80 % alike, is a `clone` finding whatever their variant names are.

## 2d. `nav` — mobile burger, every site, 390×844, 844×390 and 768×1024
Per home page: `.site-burger` visible and ≥ 44×44, icon only (no visible text, named by its `aria-label`), no overflow, `nav` inside the viewport. Click it: `#site-menu` is `:popover-open`, its panel (`#site-menu > div`) sits where its variant puts it (`dock`: bottom edge, full width, ≥ 48 px of scrim above; `contents`: top 0, full width, ≥ 50 px of scrim below; `drawer`: right edge, full height, scrim on the left; every other: top 0, full width), not pure white; 4 links, each row ≥ 44 px, link/panel contrast ≥ 4.5:1 (composite alpha), no word on 2 lines (Range rects), none past the right edge. `Escape` closes and focus returns to the burger; a tap on the scrim closes **without navigating** (the URL must not change: a native `::backdrop` passes the tap to the link under it, 2026-11-29); at 390, Enter on the burger then Tab ×2 lands on the first link. Follow one link (URL ends `/carte`) and an in-page `#anchor` (sheet closes). At 1440: no burger, `#site-menu` computes `display: contents`, 4 links inside the `nav` box. Under `reducedMotion: "reduce"` the open panel has `transition-duration: 0s`. `dock`: nothing of the footer ends under the fixed bar.

Editor (`/editor/<seed id>`, never publish): at phone and tablet canvas `.site-burger` is required, ≥ 44×44, on top, and opens its sheet in every tool; Escape and the scrim close it, Enter on it opens it, Enter on a link never leaves the canvas, labels are inline-editable in the opened sheet (« Texte »). Hidden on the 1440 canvas, where links are inline. With `dock` the style carousel stays above the bottom bar. Automated: `e2e/responsive.e2e.ts`.

## 2e. `concept` — carriers, not drawings (every site)
Each concept comes from type, grid, surfaces, real photos or `conceptData`. On the page, with root `ornaments: "none"`, list what is still drawn:
Probe `drawings`.
Every hit is a `drawing` finding unless it plots a number it also prints (`data-mark`). Fix it in the block with `data-ornament`, and re-check the layout: a hidden marker must not leave an empty grid column (narrow text probe, §2b).

## 2f. `contrast` — stacked surfaces and overlays
For every text node on a non-page surface (bands, stamps, inverse footers, chips, text on photos), composite the alpha chain to the first opaque ancestor and compare with the text colour: ≥ 4.5:1, ≥ 3:1 for display ≥ 24 px. Text on a photo needs its own backing (scrim ≥ 55 % black or a solid stamp); measure against the lightest pixel the backing allows (white under the scrim). Report the minimum per site and viewport. Tailwind v4 computes `/85` alphas and some tokens as `oklab(…)`: convert through a 1 px canvas (`fillStyle` → `getImageData`) before computing luminance, or the probe reads them as black (2026-11-29: a false 1.00:1 on the Pellicule sheet, really 14.9:1).

## 2g. `ai-defaults` — Generic Template Chrome

Inspect headings, metadata, labels and CTAs across the rendered page:
- No default all-caps, letter-spaced eyebrow above every heading.
- No decorative middle-dot metadata (`A · B · C`) or artificial labels such as `MOT — fragment`.
- No purposeless monospace micro-labels.
- No decorative arrow attached to a button label.
- Do not mechanically italicize or recolor one word in every heading.
- Micro-copy uses the active, concrete vocabulary of the end user.

**Chanel rule:** concentrate the visual boldness in one strong element. Before delivery, remove the least useful decorative accessory.

## Blocking findings (any one → `status: block`)
| Rule | Check |
|---|---|
| clone | ≥ 80 % alike on the zone grid (§2c); or neighbours share navbar, opening, footer, first-3 home blocks, motion, `/carte` menu staging or contact layout; or two sites differ only by color/font |
| pre-footer | neighbours close their home on the same `type:layout` or role; a `type:layout` closes more than two homes; the pre-footer repeats the footer's content (hours twice) or surface (inverse over inverse) |
| template-fatigue | two footers or two contact forms read alike side by side; any `Features:cards` / `ContactForm:stacked` in a demo; an equal-box grid (§4) the LayoutSpec does not name |
| slop-copy | banned phrase; a claim without a concrete noun; English filler in French copy |
| contrast | any pair < 4.5:1 (display ≥ 24 px: < 3:1) after alpha compositing (§2f); text on a photo without its own backing; a pure `#fff` surface |
| broken-image | `brokenImages` non-empty, wrong subject, missing alt |
| overflow | `overflow: true`, clipped text, nav unreachable at 390 px, no burger or a burger < 44 px below lg (site and editor canvas), a sheet that does not open / close on Escape / closes by navigating, a heading spilling past its padding (§2b) |
| wrap | a word split mid-word at any viewport; a widow or a dangling « de / la » on an h1-h2 at two or more of the four viewports, over-cap ties excepted (§2b); at one viewport it is minor |
| skeleton-clone | the macro-architecture test fails, or two sites in a window of 5 share their page cadence with only the signature swapped (§2c) |
| cookie-cutter | hero → 3 icon cards → testimonial → CTA; centered-everything; gradients/blobs/glass |
| generic-template-chrome | repeated uppercase eyebrows, decorative `A · B · C`, `MOT — fragment` labels, purposeless mono micro-labels, button arrows, or mechanically accented single words in every heading (§2g) |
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
| apca-contrast | `probes.apcaAudit()` reports any visible body text < Lc 75 (target 90) or display >= 36px < Lc 45 under APCA 0.98G-4g, especially on dark presets |
| style-fidelity | `probes.styleFidelity(style)` fails, or the rendered page misses 1+ verifiable markers declared in `LayoutSpec.styleFidelityMarkers` |

Non-blocking (`severity: minor`): spacing drift, one weak crop, copy that could be sharper.
