# Last audit — 2026-11-22 (sites 11-15: Lierre, Bouillon Midi, Alpage, Cantine du Canal, Cendre; pre-footer re-stage of Marée Basse and Le Cabinet)

```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, maree-basse, vermeil, le-cabinet, sumac, friterie-pirotte, lierre, bouillon-midi, alpage, cantine-du-canal, cendre, landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, template-fatigue, pre-footer, motion, reduced-motion, editor]
  status: pass
  evidence:
    gates: "all 14 test files of CLAUDE.md green (rate-limit + contact-messages on the real DB), CHECK_IMAGES 224 images 200, tsc + lint clean, re-run after the last visual fixes. New gates seen failing on purpose: Cendre pre-footer set to Coda:affluence -> 'Cantine du Canal / Cendre share prefooter'; Canal /contact order swapped -> 'Alpage / Cantine du Canal share contactLast'; both restored green"
    rendered: "15 sites x 4 pages x 3 viewports = 180 renders on /demo: overflow 0, broken images 0, missing alt 0, sections below opacity 1 after scroll 0 (one first-load timing hit on lierre 390, re-checked at 1 with a slower scroll)"
    openings: "5 new home first screens at 1440 side by side: vitrail (curved window, today's case), label (equipment plate, crop marks), raster (12-col guides, flush-left giant name, red rule), collage (circle photo among flat shapes, sticker), fragment (torn photo off-centre on ash). None shares a silhouette with the 10 existing openings; lock 1 green for 15"
    signatures: "Vitrine, Specs, Affinage, Timetable, Almanac screenshotted at 1440 and 390: no card grid; Affinage and Almanac switch to a vertical rail/list below lg, Timetable to ruled day blocks; lock 2 green for 15"
    template-fatigue: "new footers frieze / manifest / grid / stamp / ember and contact layouts vignette / workorder / index / pop / ash, each used once; home orders varied after review (4 of 5 new homes first followed hero > signature > Story > Gallery > Coda: re-ordered so no two share a rhythm)"
    pre-footer: "home closings: HoursAndAddress:ruled x2, :board x2, :card x2, Coda:calendar x2, Coda:rules x2, Menu:list, ContactForm:letter, Coda:statement, Coda:affluence, Coda:booking; no neighbours alike (test). Marée and Cabinet keep HoursAndAddress on home, moved above the photo section"
    motion: "first block after the navbar at opacity 1 at scroll 0 (844x390) on the 5 new homes"
    reduced-motion: "7 sites x home + /contact under reduce: 0 sections or footers with opacity != 1, a transform or an animation"
    editor: "admin, demo-resto-lierre /contact: ContactForm heading edited and shown, layout vignette -> pop rendered (3px pill inputs) and back; Footer frieze -> stamp -> frieze. demo-resto-canal /: Timetable days[0] row edited and shown, restored; Story dragged below Timetable and back. 0 console errors, nothing published"
  findings:
    - { severity: fixed, where: "lierre / Vitrine 1440 + 390", rule: overflow, fix: "hanging tags covered the next shelf label: shelf gap space-y-32, tags max-w-44; below sm each pastry gets its own shelf line" }
    - { severity: fixed, where: "alpage / raster", rule: cookie-cutter, fix: "descenders crossed the red rule (pb-[0.16em]); column guides drawn once (border-l + last:border-r)" }
    - { severity: fixed, where: "bouillon-midi footer manifest", rule: template-fatigue, fix: "address cell shifted odd/even: right edge doubled; address moved out of the fact grid" }
    - { severity: fixed, where: "cantine-du-canal Coda:affluence 390", rule: overflow, fix: "bar labels truncated (« CAL… »): smaller, unclipped" }
    - { severity: fixed, where: "alpage seed", rule: slop-copy, fix: "same street as Le Cabinet (rue du Page): moved to rue Lesbroussart" }
    - { severity: fixed, where: "4 new homes", rule: clone, fix: "same section rhythm: Bouillon, Alpage, Canal, Cendre re-ordered" }
    - { severity: minor, where: "running dev server :3000", rule: rendered, fix: "it stopped recompiling globals.css; .site-mosaic, .site-grain, .cf-codes verified by compiling globals.css with @tailwindcss/node and by injecting the same rules in Playwright. Restart next dev to see them live" }
    - { severity: minor, where: "inner pages opening on Menu / Story / ContactForm (old and new sites)", rule: broken-flow, fix: "no <h1> there (house convention since sites 1-10); never more than one h1 anywhere" }
```
