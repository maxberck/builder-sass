# Last audit — 2026-11-27 (sites 26-30: Chandni, Pojang, Pomme Nuage, Panier Vapeur, Ogive; 30-site regression)

```yaml
AuditVerdict:
  scope: [chandni, pojang, pomme-nuage, panier-vapeur, ogive, all-30-overflow-390, landing, demos]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, template-fatigue, motion, reduced-motion, editor]
  status: pass
  evidence:
    gates: "all 16 CLAUDE.md test scripts green (rate-limit, contact-messages, site-admin on the real DB), tsc + lint clean; CHECK_IMAGES=1: 422 images answer 200. restaurants.test.ts: N = 30, navbar + motion caps 6 (approved 2026-11-27), footer cap 1, contact / pre-footer cap 2, locks 1 + 2, neighbour rules, `initial` allowed under the overlay navbar. signatures.test.ts: pixelSrc, easel canvas geometry, rebus aria-label, initial letter, spriteCells / stat / stampedRow / currentOffice / glyphOf edges, empty arrays render nothing. editing.test.ts: one h1 on all 120 demo pages, no [object Object] with inline nodes"
    rendered: "60 renders (5 sites x 4 pages x 3 viewports) on /demo: HTTP 200, broken images 0, missing alt 0, one h1, every section at opacity 1 after scrolling, console errors 0. Regression: all 30 sites x 4 pages at 390: overflow 0. Home first screen at 390 (bottom of h1 / CTA, top of photo, px): Chandni 343 / 830 / 448, Pojang 244 / 432 / 562, Pomme Nuage 591 / 809 / 177, Panier Vapeur 610 / 800 / 205, Ogive 619 / 807 / 124"
    openings: "Guéridon + the 5 new homes side by side at 1440: medallion over a thali (cartouche), pixelated photo in a stepped frame + HUD (arcade), painting of the photo lined up on the photo (easel), name spelled with pictograms + round photo + stamp (rebus), illuminated initial over the vault (initial); no shared silhouette"
    signatures: "Tiffin (stack), Sprites (inventory), Trompe (pairs), TickSheet (tick-sheet), Offices (arcade): five new mechanisms, none a chart, neighbours differ (Guéridon catalogue -> stack). Sprites' equal slots are Pixel Art's named card treatment (LayoutSpec cards)"
    template-fatigue: "signature, pre-footer and footer of the 5 sites tiled at 1440: footers jali / hud / paradox / rebus / explicit each unique; pre-footers Coda:punch (loyalty) / Gallery:strip (story) / ContactForm:easel (plan) / Features:numbered (rule) / Story:overlap (story), neighbours differ in type:layout and role; contact forms filigree / dialog / easel / glyph / rubric each used once"
    motion: "hover on motion-cta / motion-card / motion-media on the 5 homes: transform none, 0 moved px, every box-shadow blur 0 (Pojang brutal = inset press). Landscape 844x390: first section opacity 1 at scroll 0, 0 hidden after scrolling"
    reduced-motion: "5 homes under reducedMotion reduce: 0 sections faded or transformed"
    editor: "admin session (user signed in; no forged cookie), /editor/<seed id>?slug=/ on the 5 sites: signature list + add -> +1, undo -> back; sidebar Heading edit shows in the canvas, undo clears it; dragging the signature onto the hero leaves the section order unchanged; hero layout radio -> Centered changes the render, undo restores it; console errors 0; nothing published"
  findings:
    - { severity: fixed, where: "panier-vapeur /contact 390", rule: overflow, fix: "« Van Wesenbekestraat » in Unbounded pushed HoursAndAddress 24 px wide -> [overflow-wrap:anywhere] on the block heading (fixes every client's long one-word heading); 30-site sweep at 390 after the fix: 0 overflow" }
    - { severity: fixed, where: "pomme-nuage / 1440", rule: broken-flow, fix: "name below the fold under a 16:9 photo -> easel photo 21:9 at lg, 4:3 on phones, h1 text-5xl below sm" }
    - { severity: fixed, where: "chandni + ogive + panier-vapeur / 390", rule: broken-flow, fix: "main CTA at 919-930 px (below the fold) -> CTAs above the board lines in cartouche / rebus / initial; rebus photo first and smaller on phones (was at 794 px); cartouche photo 16:9 on phones" }
    - { severity: fixed, where: "pomme-nuage home pre-footer", rule: pre-footer, fix: "ContactForm:easel on a day-sky muted field right above the paradox footer's day-sky band -> easel field on bg-primary (blue hour)" }
    - { severity: fixed, where: "Footer:rebus", rule: editor, fix: "brand.split on an inline-edit node would crash in the editor -> typeof guard, plain render otherwise" }
```
