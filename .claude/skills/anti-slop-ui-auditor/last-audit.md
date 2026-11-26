# Last audit — 2026-11-25 (all 25 sites: sideways motion, hover lift, gallery/carousel quality, footer clones)

```yaml
AuditVerdict:
  scope: [all-25-motion, all-25-galleries, all-25-footers]
  viewports: [390x844, 1440x900]
  checks: [gates, rendered, motion, reduced-motion, gallery, template-fatigue]
  status: pass
  evidence:
    gates: "all 15 CLAUDE.md checks green (rate-limit + contact-messages on the real DB), tsc + lint clean. variants.test.ts motion gate now also bans translateX / any X translate in presets, any transform on hover, and sideways reveal keyframes (fails on the 2026-11-24 globals.css). signatures.test.ts: reel counter 01 / 05, labelled prev/next, prev disabled at 01, focusable named region, scroll-snap, column-aligned gutter, frames on all four layouts, numbered captions, reelStep / nearestSlide keys + edges, frame Puck field. restaurants.test.ts: footer variant cap 1, every non-notebook Gallery names a frame, no self-numbered captions"
    rendered: "200 renders (25 sites x 4 pages x 2 viewports) on /demo: horizontal overflow 0, broken images 0, console errors 0, first block after the navbar at opacity 1 everywhere"
    motion: "before: the 5 brutal sites (Braise, Friterie, Bouillon, La Fosse, Teglia) slid sections -24px sideways on every page and lifted cards/CTAs by (-3,-3). After (current globals.css motion block injected into the 40 brutal pages, see findings): X translate 0, overflow 0, vertical clip-path stamp seen on 39/40 pages (one page too short to reveal), first block never clipped; hover on motion-cta / motion-card moves 0,0 with a 0-blur inset 4px edge. The other 20 sites: X translate 0 on all 160 renders"
    reduced-motion: "all 25 homes under reduce (and the 5 brutal homes with the new CSS): 0 sections transformed, faded or clipped"
    gallery: "strip = GalleryReel on 10 sites; Playwright on Batte at 1440 and 390: counter 01/05 -> 02 (next) -> 03 (ArrowRight) -> 05 (End, next disabled) -> 01 (Home) -> 05 (native scroll to end); first photo left edge = heading left edge (168 px / 24 px); frames reviewed on a contact sheet (hard Batte, torn Liboké / Cendre, mount Ghislain)"
    template-fatigue: "7 footer pairs were the same layout in another font (columns Osteria/Marée, wordmark Kuro/Vermeil, colophon Nordique/Cabinet, ledger Braise/Sumac, receipt Friterie/Péristyle, manifest Bouillon/Batte, stamp Canal/Pistil). The second of each now has its own: chart, etiquette, exlibris, kilim, pediment, gauge, stipple; reviewed side by side at 1440 and 390; each Footer.variant is now on one site"
  findings:
    - { severity: fixed, where: "globals.css site-reveal-brutal", rule: motion, fix: "translateX(-24px) sideways slide -> vertical clip-path stamp, steps(3)" }
    - { severity: fixed, where: "globals.css brutal hover", rule: motion, fix: "(-3,-3) lift + 6px offset -> no movement, 0-blur inset press" }
    - { severity: fixed, where: "Gallery strip / grid / featured / masonry", rule: gallery, fix: "bare strip -> GalleryReel (counter, prev/next, keys, aligned gutter); centered generic shell -> flush-left heading, numbered captions, per-site frame" }
    - { severity: fixed, where: "7 footer pairs", rule: template-fatigue, fix: "7 new style-matched variants, cap 1 per variant" }
    - { severity: fixed, where: "Sumac kilim, Péristyle pediment", rule: rendered, fix: "en dash missing in the heading font -> body font for values; odd 5th fact cell at 390 -> spans both columns" }
    - { severity: fixed, where: "dev server :3000", rule: rendered, fix: "Turbopack kept serving the old globals.css until next dev was restarted. Re-run on the served CSS after the restart, no injection: 40 brutal pages at 1440 + 390, X translate 0, overflow 0, stamp seen on 39/40; hover on the 5 homes moves 0,0 with the inset press" }
    - { severity: fixed, where: "31 subpages of sites 1-14 (e.g. Nordique /histoire, Marée /carte)", rule: rendered, fix: "2026-11-26: no h1 -> opt-in headingLevel h1 on the opening Story / Menu / Gallery / HoursAndAddress / ContactForm (same classes, same look); editing.test.ts asserts exactly one h1 on all 100 demo pages; Playwright on the re-seeded *.localhost sites: 200 renders (1440 + 390) at one h1, overflow 0, console errors 0" }
    - { severity: fixed, where: "Osteria Vecchia footer", rule: template-fatigue, fix: "2026-11-26: columns now renders optional note (italic kitchen line) + facts (dashed recipe-card rows); Osteria gets hours, booking phone, metro, legal line; ribbon phone aligned with the contact block (01 43 55 27 18); reviewed at 1440 and 390" }
    - { severity: fixed, where: "dev server port", rule: rendered, fix: "2026-11-26: npm run dev / start now bind :3100, the port CLAUDE.md, the auditor and the seed output use (was next dev on :3000)" }
```
