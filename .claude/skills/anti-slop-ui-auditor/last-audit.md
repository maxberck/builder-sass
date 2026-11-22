# Last audit — 2026-11-22 (sites n°6–n°10 added, 10 demos)

```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, maree-basse, vermeil, le-cabinet, sumac, friterie-pirotte, landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, motion, reduced-motion, editor]
  status: pass
  evidence:
    gates: "12 test files + CHECK_IMAGES (147 images 200) + tsc + lint all green"
    rendered: "10 sites x 4 pages x 3 viewports = 120 renders: overflow 0, broken images 0, missing alt 0, >1 h1 0, sections stuck below opacity 1: 0"
    openings: "10 home first screens side by side at 1440: editorial / board / spotlight / manifesto / poster / horizon / diptych / entry / sheet / pane — no shared silhouette"
    signatures: "Arrivals, WineList, Menu:accordion, Spread, Sauces screenshotted at 1440 (Spread + Sauces also at 390): none is a card grid; Spread pins clear at 390"
    motion: "hover on motion-cta/card/media for the 5 new sites: no overflow; landscape 844x390 first section opacity 1"
    reduced-motion: "0 sections with opacity != 1 or transform under reduce, 5 new sites"
    editor: "Sumac: Spread pin name + x edited (number input min 0 max 100; 140 rejected, 60 applied), Story dragged above Spread; heading edited on Arrivals, WineList, Menu:accordion, Sauces, ShowcaseHero:diptych and shown in preview; accordion all open in editor; 0 console errors; nothing published"
  findings:
    - { severity: fixed, where: "friterie-pirotte / 390", rule: overflow, fix: "pane order row: lead time capped at 40 % so the dish name no longer breaks mid-word; seed text shortened" }
    - { severity: fixed, where: "maree-basse / 1440", rule: broken-flow, fix: "horizon band 5:1 at lg so the primary CTA is in the first viewport; heading leading 0.95 (accent no longer touches the badge)" }
    - { severity: fixed, where: "friterie-pirotte / Sauces", rule: contrast, fix: "section tone muted -> default (mustard dabs vanished on mustard); muted swatch now has a border on any tone" }
    - { severity: fixed, where: "landing #modeles", rule: cookie-cutter, fix: "heading count 5 -> 10; last card wide when the 3-col grid would end on an empty cell" }
    - { severity: fixed, where: "le-cabinet", rule: motion, fix: "calm would be used 3 times -> deco (gate: max 2 per motion)" }
    - { severity: minor, where: "landing hero / 900 px", rule: overflow, fix: "pre-existing: PixelDisplayText canvases are 12–36 px wider than the viewport at 900 px; not touched (landing design frozen)" }
```
