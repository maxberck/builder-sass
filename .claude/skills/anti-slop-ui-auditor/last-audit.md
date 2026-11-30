# Last audit — 2026-11-30 (demo distinctness rework, all 65 sites)

```yaml
AuditVerdict:
  scope: [all 65 demos x 4 pages, shared blocks, pipeline skills]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, wrap, nav, skeleton, similarity, concept, contrast, openings, signatures, template-fatigue, motion, void, reduced-motion, photos, editor]
  status: pass
  evidence:
    gates: "19 commands exit 0 (the CLAUDE.md list + security-headers; rate-limit, contact-messages and site-admin on the real DB); CHECK_IMAGES=1: every image answers 200; tsc and lint clean"
    rendered: "780 renders, scrolled to the bottom: 0 HTTP error, 0 console error, 0 horizontal overflow, 0 broken image, 0 missing alt, one h1 per page; 28 reworked homes: h1 and main action inside 844 at 390"
    wrap: "9 630 headings: 0 mid-word, 0 spill, 0 text block under 12ch; minor items below"
    nav: "130 passes (65 sites x 390 and 844): sheet opens at top 0 full width, 4 links, rows >= 44 px, min contrast 4.64:1, Escape returns focus, scrim tap does not navigate, link lands on /carte; 1440: no burger, links inside the viewport. The split trigger was 41-42 px on two sites: widened to 44"
    similarity: "12x8 grid, 1440, pairs >= 80 % alike, before -> after: openings 110 -> 40, /carte header 247 -> 87, /histoire 395 -> 138, /contact 421 -> 120, forms 301 -> 112, footers 344 -> 166; no alike neighbours, no group above 8 (was 24)"
    concept: "0 drawn element left on the 260 pages under ornaments: none; kept as photo crops (Facette, Peristyle) or labelled data (Teglia sold slices, Ghislain mm sections, RoastCurve, Bocaux)"
    contrast: "0 text pair under 4.5:1 (3:1 display) after alpha compositing on solid surfaces, 780 renders; text over photos is covered by the 55 % scrim rule, not re-measured"
    palette: "18 presets replaced; red on light paper 29 -> 15 sites; nearest pair printed by themes.test.ts"
    void: "worst unrevealed band 40 px at any scroll step (was 55 % of the viewport)"
    motion: "169 hovers: nothing moves, every shadow 0-blur; 0 sideways scroller, 0 blur filter, 0 backdrop-filter"
    reduced-motion: "65 homes: 0 section with opacity, transform or animation"
    photos: "assigned dish photos seen on contact sheets; dropped for labels or wrong subject: sojuStack, sojuShelf, cheeseWheels, ciderGlass, cheeseBoard, blackPlateDish, steelBowls, milkFlip, plateRed"
    editor: "24 /editor homes: 49-96 inline fields, item controls, no burger, no hidden section, no [object Object], 0 console errors; Kogut: Dossier item added (6 -> 7) and undone, a drag leaves the order unchanged. Nothing published"
    skills: "fresh Sonnet agents, same prompts before and after (one run each): auditor blocked 1 of 5 planted defects -> 5 of 5; architect answered a carousel + kawaii request with a reel and chronology -> static row, carriers, sentence dates; color picked red on cream -> basil green"
  findings:
    - { severity: minor, where: "le-peristyle / 390, pommeraie /histoire 390, maison-marais /histoire 1440", rule: wrap, fix: "one-word last line at one viewport" }
    - { severity: minor, where: "maison-marais, lierre, clos-des-vignes, l-edition, liboke, le-gueridon, gua", rule: wrap, fix: "a short word ends a line because the tie is longer than 13 characters" }
  not-covered: "mobile zone similarity; screen readers; real client domains after a dev-server restart (published pages are cached); next build"
```
