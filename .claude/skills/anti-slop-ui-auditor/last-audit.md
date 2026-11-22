# Last audit record

Latest `AuditVerdict` from this skill (moved out of `.claude/rules/design-pipeline.md`). Replace it after each audit.

## Last audit (2026-11-22, `anti-slop-ui-auditor`, restaurant signatures)
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, landing]
  viewports: [390x844, 1440x900]
  checks: [gates, rendered, openings, signatures, motion, reduced-motion, editor]
  status: pass
  findings:
    - { severity: fixed, where: "l-atelier-nordique / 1440", rule: overflow, fix: "editorial heading broke inside 'patience': text column 1/3 -> 2/5, clamp lowered" }
    - { severity: fixed, where: "braise-et-levain / 1440", rule: same-opening, fix: "third Manifesto line wrapped and pushed the ticker below the fold: 'Four à bois.', max 9.5rem, leading 0.95" }
    - { severity: fixed, where: "osteria-vecchia notebook", rule: no-signature, fix: "stamp print hidden under its note, slips covered captions: slips taped on the top corner, last prints 2x1" }
    - { severity: fixed, where: "maison-marais bento", rule: no-signature, fix: "dead space in tall/inverse tiles: wide tile photo beside text, tall tile portrait photo" }
    - { severity: fixed, where: "kuro / osteria / marais / nordique 390", rule: broken-flow, fix: "primary CTA below the first screen: tighter mobile crops and padding, board CTAs above the list (all <= 844)" }
    - { severity: fixed, where: "seed copy", rule: slop-copy, fix: "numbers split from units across lines: non-breaking spaces (7 h 30, 12 €, n° 3, phone numbers)" }
    - { severity: minor, where: "braise-et-levain ticker", rule: motion, fix: "deferred: moving strip pauses on hover only (no keyboard pause); static under reduced motion" }
    - { severity: minor, where: "/editor at narrow widths", rule: editor, fix: "pre-existing: Puck layout hydration mismatch (sidebar classes) under ~1000 px" }
    - { severity: minor, where: "pages opening with Story/Menu/ContactForm", rule: broken-flow, fix: "pre-existing, deferred: no h1 (blocks use h2)" }
```
- Gates: the 14 CLAUDE.md commands (incl. new `signatures.test.ts`) + `CHECK_IMAGES=1` (71 images 200): green. `restaurants.test.ts` now enforces lock 1 (5 distinct openings) and lock 2 (exclusive signatures).
- Rendered: 20 site pages at 390 and 1440: no horizontal overflow, no broken image, alt everywhere. Openings compared side by side: editorial bleed / chalkboard split / dark spotlight / type manifesto / framed poster.
- Signatures screenshotted: Courses timeline, notebook, SplitScene (sticky photo), ticket menu, Bento (2x2 anchor).
- Motion: hover per preset (brutal shadow on the ticket wrapper, deco border on bento tiles, dramatic CTA glow), no overflow on hover. Reduced motion: 0 moving sections, ticker `animation-name: none`, aria-hidden copy hidden.
- Editor (admin, already signed in): Braise Manifesto line edited -> preview updated -> restored; Story block dragged twice, reload restored the saved order (nothing published); Bento and notebook fields open on Marais / Osteria; 0 console errors at 1440.
- Landing: `#modeles` tail "même bibliothèque.", cards show the new `showcase.character` lines; `/demo/*` 200 with one h1.
