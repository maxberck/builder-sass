# Last audit — 2026-11-23 (sites 16-20: La Fosse, Maison Ghislain, Brûlerie de la Batte, Pistil, Le Péristyle; caps raised to 4 for navbar/motion)

```yaml
AuditVerdict:
  scope: [la-fosse, maison-ghislain, brulerie-batte, pistil, le-peristyle, landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, template-fatigue, pre-footer, motion, reduced-motion, editor]
  status: pass
  evidence:
    gates: "all 14 test files of CLAUDE.md green (rate-limit + contact-messages on the real DB), CHECK_IMAGES 298 images 200, tsc + lint clean, re-run after the last fixes. restaurants.test.ts now N = 20, navbar/motion cap 4, overlay allowlist + dots, FlavourMap 390 px overlap gate"
    rendered: "5 new sites x 4 pages x 3 viewports = 60 renders on /demo (dev server :3000): overflow 0, broken images 0, missing alt 0, exactly one h1 on every page, 0 console errors"
    openings: "plank (slab name over a burnt photo plank, hanging tag), cameo (oval engraved frame, ribbon), porthole (riveted brass ring, dial), dots (photo through a dot mask), colonnade (carved name, photo in 5 shafts) at 1440 and 390: no shared silhouette with the 15 existing openings; lock 1 green for 20"
    signatures: "Pit (gantt), Strata (cross-section), RoastCurve (line chart + table), FlavourMap (scatter), Glassware (specimen plate) at 1440 and 390; mechanisms differ from neighbours and Cendre's ring; only 18-19 are consecutive charts; lock 2 green for 20"
    template-fatigue: "new footers brand / bill and contact layouts tag / docket used once; manifest, stamp, receipt, vignette, pop, index reach 2/2 with non-adjacent pairs. /contact forms screenshotted at 1440"
    pre-footer: "Coda:affluence (when), ContactForm:vignette (plan), Coda:punch (loyalty), Coda:statement (statement), Story:quote (story); neighbours differ (test), no pre-footer shares its footer's surface after the Péristyle fix"
    motion: "first block opacity 1 at scroll 0 (844x390) on the 5 homes; hover on motion-cta / motion-media / motion-card: no overflow"
    reduced-motion: "5 sites x 4 pages under reduce: 0 sections with opacity != 1 or a transform"
    editor: "admin at 1440: demo-resto-fosse /contact ContactForm heading edited and shown live, layout tag -> docket -> tag, Footer note edited, brand -> bill -> brand; / Pit fields listed and heading edited live; Story dragged above Pit (order changed). Ghislain/Batte/Pistil/Péristyle signature headings edited live, array fields present. 0 console errors at 1440, nothing published"
  findings:
    - { severity: fixed, where: "maison-ghislain cameo", rule: broken-image, fix: "photo showed branded candy (M&M's): chocCase swapped for a plain praline case, alt rewritten" }
    - { severity: fixed, where: "le-peristyle home", rule: pre-footer, fix: "Story:quote on muted ran into the bg-muted receipt footer: quote -> default, gallery -> muted (tones still alternate)" }
    - { severity: fixed, where: "brulerie-batte /contact docket", rule: broken-flow, fix: "empty square bullets read as checkboxes: filled brass diamonds" }
    - { severity: fixed, where: "le-peristyle Glassware", rule: slop-copy, fix: "Kriek drawn brown (EBC 45) -> EBC 30" }
    - { severity: minor, where: "editor loaded at 390 px", rule: editor, fix: "React hydration warning from Puck's width-based sidebar classes (Puck internals, not the new blocks); none at 1440" }
    - { severity: minor, where: "Pit axis", rule: slop-copy, fix: "midnight reads « 0 h »; acceptable French, « minuit » would need a special case" }
    - { severity: minor, where: "full-page screenshots", rule: rendered, fix: "scroll-reveal sections stay hidden in one tall capture; verified at opacity 1 after scrolling, and under reduce" }
```
