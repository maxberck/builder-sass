# Last audit — 2026-11-24 (sites 21-25: Mine de Plomb, Le Bibelot, Teglia, Liboké, Le Guéridon; hover/motion cleanup on all 25; caps raised to 5 for navbar/motion; landing #modeles curated to 9)

```yaml
AuditVerdict:
  scope: [mine-de-plomb, le-bibelot, teglia, liboke, le-gueridon, all-25-motion, landing]
  viewports: [390x844, 844x390, 1440x900]
  checks: [gates, rendered, openings, signatures, template-fatigue, pre-footer, motion, reduced-motion, editor]
  status: pass
  evidence:
    gates: "all 14 CLAUDE.md checks green (rate-limit + contact-messages on the real DB), CHECK_IMAGES 358 images 200, tsc + lint clean, re-run after the last fixes. restaurants.test.ts: N = 25, navbar/motion cap 5, overlay allowlist + pasted. variants.test.ts: new anti-slop motion gate (bans hover scale / float-up / blurred shadow / bounce-pulse-ping-spin / transition-all in blocks; scale, float-up, blurred box-shadow, blur filter in the presets); checked against the old globals.css, where it fails"
    rendered: "5 new sites x 4 pages x 3 viewports = 60 renders on /demo (dev server :3000, restarted so the new CSS is served): overflow 0, broken images 0, missing alt 0, exactly one h1 per page, 0 console errors"
    openings: "sketch (pencil construction lines over the photo, dimension line), souvenir (perforated postcard, stamp, postmark), construct (2px Bauhaus frame, primary shapes, numbered rows), pasted (name on torn paper strips, taped photocopy), lace (round photo in a doily) at 1440 and 390: no shared silhouette with the 20 existing openings; lock 1 green for 25"
    signatures: "Plating (plan), Jukebox (strips), Teglia (tiling), Route (route), Lots (catalogue); neighbours never share a mechanism, no chart run (Péristyle specimen -> plan -> strips -> tiling -> route -> catalogue); lock 2 green for 25"
    template-fatigue: "5 new footers (margin, postcard, construct, poster, lace) and 5 new contact layouts (draft, postcard, blocks, poster, lot), each used once; Jukebox strip grid is Kitsch's named card treatment"
    pre-footer: "Coda:booking (2/2), Coda:setlist (new), Story:quote (2/2), ContactForm:poster, Menu:list (2/2); neighbours differ (test). Plomb Coda, Bibelot setlist and Teglia quote moved to muted so no pre-footer shares its footer's surface"
    motion: "all 25 homes at 1440: hover on the first motion-cta / motion-card / motion-media -> transform none except brutal (-3px,-3px), every hover-applied box-shadow at 0 blur, images never scale, no overflow. First block opacity 1 at scroll 0 at 844x390; no section left below opacity 1 after scrolling"
    reduced-motion: "all 25 homes under reduce: 0 sections with opacity != 1 or a transform"
    editor: "admin at 1440 on the 5 new sites: signature heading edited and shown live; /contact Footer variant switched to ledger, ContactForm layout switched to another new layout, HoursAndAddress note edited, all reflected in the preview; Plating dragged below the Footer and restored with undo on Mine de Plomb. 0 console errors, nothing published"
    landing: "#modeles shows 9 curated cards (no empty grid cell at 1440) + 16 text links, heading « Vingt-cinq restaurants, vingt-cinq structures »"
  findings:
    - { severity: fixed, where: "globals.css motion presets", rule: motion, fix: "warm 4px lift + blurred shadow, dramatic 28px glow + image zoom, calm image zoom, deco scaleX on whole sections -> ink/border/underline/light cues; brutal keeps its 0-blur offset" }
    - { severity: fixed, where: "liboke pasted hero", rule: contrast, fix: "torn strips on bg-card vanished into the dark field: light paper (bg-foreground / text-background)" }
    - { severity: fixed, where: "mine-de-plomb, le-bibelot, teglia homes", rule: pre-footer, fix: "pre-footer on the footer's surface: tone -> muted (Teglia gallery -> default so tones still alternate)" }
    - { severity: minor, where: "kuro-izakaya spotlight, lierre vitrine", rule: motion, fix: "static blurred shadows (lit-photo halo, pastry shadow on the glass shelf) are style-justified light/physics, not hover effects; left as is" }
    - { severity: minor, where: "Puck editor", rule: editor, fix: "a content block can be dropped after the locked Footer (Puck behaviour, existing before this change); undo restores it" }
    - { severity: minor, where: "full-page screenshots", rule: rendered, fix: "scroll-reveal sections stay hidden in one tall capture; reviewed under reduced motion and verified at opacity 1 after scrolling" }
```
