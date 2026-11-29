# Last audit — 2026-11-29 (Navbar mobile burger sheet, all 55 demos)

```yaml
AuditVerdict:
  scope: [all 55 demos (home page per site), "Navbar block: bar, minimal, centered, ribbon, overlay", "/editor/demo-resto-friterie"]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, nav, wrap, motion, reduced-motion, editor]
  status: pass
  specs: "BriefSpec: the 55 nav labels unchanged (4 links mapped 1:1 to /, /carte, /histoire, /contact, all <= 18 characters); trigger copy « Pages » / « Fermer », never « Menu » (the food page is often « Le menu »). PaletteSpec: no new hex; the panel reuses its bar's tested pair (bg-background / bg-card + text-foreground; overlay = white on solid black); links in the body face (Sedgwick and Grenze stay on h1-h2 and the brand). LayoutSpec: one trigger + panel treatment per navbar variant (SHEETS in Navbar.tsx), so neighbours (which never share a variant) never share a mobile menu; entrance follows the root motion preset. References read in Playwright at 1440 and 390: omoro.io /styles /palettes /fonts /ui use a text « Menu » trigger at 390; open-design.ai /fr/showcase uses a 44 px icon burger with an aria-label opening a full-width sheet with 44 px rows"
  root-cause: "Navbar had no mobile mode: every variant flex-wrapped its links at all widths (no burger, no sheet). Fixed once in the shared block: below lg the one link list lives in a native popover (#site-menu), opened by .site-burger; from lg both wrappers are lg:contents, so the desktop row is unchanged"
  evidence:
    gates: "all 17 test scripts in CLAUDE.md + security-headers green (rate-limit, contact-messages, site-admin on the real DB); variants.test.ts adds 'mobile nav ok' (per variant: one popover, open + close triggers, burger lg:hidden, sheet lg:contents, each label once, accessible name, no pure white; editor render has no popover / burger). tsc clean, lint 0 problems. CHECK_IMAGES=1: 680 images answer 200"
    rendered: "55 homes x 390x844 and 844x390 (110 passes): horizontal overflow 0, burger visible and >= 44x44, nav inside the viewport. 1440x900, 55 homes: no burger, #site-menu display contents, 4 links inside the nav box, overflow 0"
    nav: "110 passes: sheet opens (:popover-open), panel at top 0 and full width, panel not pure white, 4 links, every row >= 44 px, minimum link/panel contrast 5.68:1 (alpha composited), 0 words on 2 lines, 0 links past the right edge; Escape closes and focus returns to the burger; a tap on the scrim closes without navigating; at 390 Enter then Tab x2 lands on the first link. Link follow (Alpage, Kuro) lands on /carte; an in-page #anchor closes the sheet. Found and fixed: a native ::backdrop let the dismissing tap fall through to the link under it (Friterie, Usagi, Vermeil opened /contact, Nordique /carte), so the popover is now the full-screen scrim and NavbarSheet.tsx closes it on a scrim tap. Kuro looked muddy with the overlay panel at black/90 (the hero name ghosted behind the links), so it is now solid black"
    wrap: "nav labels probed per word with Range rects on all 110 mobile passes: 0 mid-word splits; minimal brand min-w-0 wraps at spaces only"
    motion: "sheet entrance per preset, 390x844: calm 0.28 s, warm 0.28 s (12 px rise, same as the section reveal), dramatic 0.42 s, brutal 0.18 s steps(3), deco 0.28 s; settled state opacity 1, transform / clip-path / filter none. No translateX, no float-up translate, no scale (variants.test.ts motion gate green)"
    reduced-motion: "same 5 sites (one per preset) under reducedMotion reduce: transition-duration 0s, sheet fully visible at once"
    editor: "Playwright MCP browser with its existing admin session (no forged cookie, no password used): /editor/demo-resto-friterie canvas shows 0 .site-burger, 0 [popover], the 4 links in the bar, 5 inline-editable nav nodes (brand + 4 labels). Nothing edited or published"
  findings: []
  notes: "Not covered: rotating a phone while the sheet is open (it stays open in the top layer); no body scroll lock under the scrim (overscroll-behavior: contain on the sheet only)"
```
