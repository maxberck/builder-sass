# Last audit — 2026-12-14 (65 demos: repetition, fidelity, block robustness)

Evidence: `docs/audits/2026-12-14-demos/` (before/after captures, `layout-delta.md`, Lighthouse reports, auditor sheets),
`docs/audits/similarity.md` (after), `docs/audits/style-measures/`. Pair matrix: `npx tsx scripts/pair-attributes.ts 2.5`.

```yaml
AuditVerdict:
  scope: [all 65 demos x 4 pages (public sweep, similarity, style measures); bombe + table-de-durbuy reworked]
  viewports: [390x844, 844x390, 768x1024, 1440x900]
  checks: [gates, rendered, nav, similarity, attributes, contrast, focus, lighthouse, editor-e2e]
  status: block
  evidence:
    gates: "npm run verify exit 0 (DB included, 5 pre-existing lint warnings); looks.e2e 1958 renders ok; golden: only the 8 bombe/durbuy pages changed"
    rendered: "1040 renders (65 x 4 pages x 4 viewports): 0 horizontal scroll, 0 distorted image, 0 console error, all HTTP 200, burger icon-only >= 44x44 everywhere, 0 native scrollbar, 0 slideshow control"
    attributes: "0 pairs share >= 3 of {skeleton, fonts, palette, headers, footer, form, motion} (nav = 0.5), before and after; 13 -> 8 pairs at 2.5"
    similarity: "ink >= 40 % whole sites 270 -> 269; header-carte 374 -> 359; cendre/ogive/bombe/durbuy pairs 43-59 % -> all < 40 %"
  findings:
    - { severity: block, where: "table-de-durbuy /histoire (ShowcaseHero editorial)", rule: clone, fix: "unresolved after 3 cycles: header-histoire pairs 6 -> 39, whole-site pairs >= 40 % 4 -> 7 (pistil 49 %, panier-vapeur 44 %)" }
    - { severity: block, where: "ink gate 40 %", rule: similarity, fix: "structural: two sites sharing a header layout score ~100 % on that zone and the caps allow 8 sites per layout; needs more header layouts or a gate on cells >= 80 %" }
    - { severity: block, preExisting: true, where: "globals.css base `outline-ring/50`", rule: focus, fix: ".site-theme :focus-visible { outline: 2px solid var(--foreground); outline-offset: 2px } (2.08-2.39:1 today)" }
    - { severity: block, preExisting: true, where: "presets bombe, durbuy, cendre, ogive --muted-foreground", rule: apca-contrast, fix: "brand-color-typography-director (WCAG 2 ratios pass, APCA Lc 42-75 fails)" }
    - { severity: block, preExisting: true, where: "every motion-cta (HeroParts Ctas)", rule: generic-template-chrome, fix: "drop the arrow icon from the shared CTA" }
    - { severity: minor, preExisting: true, where: "all demo pages", rule: a11y, fix: "no <main> landmark (root renders div.site-theme)" }
    - { severity: minor, preExisting: true, where: "footer e-mail links", rule: target-size, fix: "20 px high below lg" }
    - { severity: minor, preExisting: true, where: "e2e/style-carousel.e2e.ts", rule: editor, fix: "'selecting shifts nothing' fails: h0 read before the canvas settles (4328 / 8670 vs 3944)" }
  not-covered: "slots.e2e (no /composition fixture: scripts/slot-fixture.ts must be run by the user); manual per-variant editor pass via MCP (no admin session; looks.e2e + responsive.e2e stand in); responsive.e2e step 4 (Next dev indicator intercepts the dock burger click)"
```
