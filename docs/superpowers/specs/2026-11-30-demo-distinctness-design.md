# Demo distinctness: design

**Why.** The 2026-11-29 audit (65 demos × 4 pages, 1440 and 390) found that openings and signatures differed but inner pages, forms, footers and palettes had converged: the locks compared layout *names*, not what the page looks like. 29 of 65 palettes were a red primary on cream; one dark photo header opened 64 inner pages; `brutal` reveals left up to 55 % of the screen blank while scrolling; galleries scrolled sideways with a scrollbar and slide controls.

**Goals**
- Two demos are told apart by geometry, palette and content, not by a label.
- A concept is carried by type, grid, surfaces, real photographs and `conceptData` on all 65 demos. Nothing is drawn.
- No blank screen while scrolling, no sideways scroller, no blurred shadow, no glass.
- Client clones keep their look: new looks are opt-in values.

**Non-goals.** No schema, auth or API change; no new photo source; no new section order on the sites that already stood apart.

**Approaches.** (1) Recolour only: cheap, keeps the clones. (2) **Shared structure first, then 28 sites in waves — chosen.** (3) Redo all 65: twice the work, disturbs sites that stand apart.

**Decisions**
- `ornaments: "none"` on the Puck root hides everything a block marks `data-ornament`; missing = old pages keep their drawings.
- One block, `Dossier`, holds the 16 photo + measure grids that replace the drawn signatures.
- Sideways galleries become static rows for everyone (clones too): a scroller with hidden chrome is a dead end for a mouse.
- Also shared with clones: the 120 px reveal, reserved photo ratios, 0-blur shadows, ruled rows for dishes without a photo.
- Numbers (caps, distances) live in the tests; docs point to them.
