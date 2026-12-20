---
name: anti-slop-ui-auditor
description: Audits rendered pages (gates, Playwright at four viewports, contrast, similarity, editor check) and outputs an AuditVerdict that blocks approval on any blocking finding; final gate after uxplanet-style-architect. Use when a site, demo, landing section or Puck block in this repo is about to be called done, or when pages look generic, cloned, cramped on mobile or AI-written.
when_to_use: Run as Step 4 after uxplanet-style-architect or before approving any demo, landing page, or Puck block change ("auditer le design", "vérifier le rendu", "contraste", "fidélité au style").
argument-hint: "[brief-spec-path] [palette-spec-path] [layout-spec-path] [preview-url]"
context: fork
agent: visual-qa-auditor
background: false
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash
  - mcp__playwright__*
disallowed-tools:
  - Write
  - Edit
---

# Anti-Slop UI Auditor -> `AuditVerdict`

Step 4 of 4 (skill `restaurant-design-pipeline`; hard rules: `.claude/rules/design-pipeline.md`). Arguments: the on-disk paths to `BriefSpec`, `PaletteSpec`, and `LayoutSpec`, followed by the preview URL. This skill runs with `context: fork` and has no access to the caller's conversation history: never infer or reconstruct these inputs from prior chat. If any path or the preview URL is missing, stop and request the missing value. Read all three specs from disk before auditing. Target: `$ARGUMENTS`. Inputs: the three specs and the **rendered** pages. A verdict without a rendered check is not a verdict. Every `checks` entry below is required. Probes are functions of `scripts/probes.js`, run one at a time with Playwright `browser_evaluate`.

Read `references/checklist.md` (mandatory criteria §2b-§2f and blocking rules) and `references/editor.md` (driving Puck in §6) before running checks.

## 1. `gates` — automated, all green first
```bash
npx tsx prisma/restaurants/restaurants.test.ts                   # locks, caps, banned copy, editor fields
CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts    # every image answers 200
npx tsx src/components/puck-blocks/themes.test.ts                # WCAG per preset
npx tsx src/components/puck-blocks/variants.test.ts              # old pages keep their render
npx tsc --noEmit && npm run lint
```
Plus `npm run verify` before concluding.

## 2. `rendered` — Playwright MCP, 390×844, 844×390, 768×1024, 1440×900
Pages: `http://<slug>.localhost:3100` (the seeded verified domain, dev only: only 5 demos are public at `/demo/<slug>`; any other `/demo/<slug>` is a 404) + `/carte`, `/histoire`, `/contact` per site, and `/` (landing `#modeles`). Scroll to the bottom (lazy images), then:
Probe `rendered`.
Screenshot each page/viewport and look at it. Scroll first or screenshot with `locator.screenshot()` after `scrollIntoViewIfNeeded()`: a full-page shot taken without scrolling shows unrevealed sections as blank. Home first screen at 390×844, measured:
Probe `firstScreen`.
An overflow hit names the culprit with probe `overflowing`; a long single word in a wide display face is fixed in the block (let the heading wrap), never by rewording one seed.

Clipped text inside fixed-height boxes is an `overflow` finding even when the page does not scroll sideways: probe `clipped`. Counting list items in a test or a probe: match `/<li[ >]/`, since React emits `<link rel="preload">` for every image.

Wide display faces in a grid column (Syne, Rubik Mono, Luckiest Guy): a grid item's `min-width: auto` lets one long word widen the column, so the page scrolls sideways at 390 and `break-words` splits the name mid-word at 1440. Fix in the block: `min-w-0` on the text column and one size down, then look at the name at both widths. Inline fields are React nodes in the editor: a block that joins them (`[a, b].join(" · ")`), puts them in a template literal or slices them for an initial prints `[object Object]` in the editor only; `editing.test.ts` catches it. Render them side by side with a conditional separator, and take initials only from `typeof x === "string"`. One-ink (riso) photos multiply a grayscale photo over the ink: a dark source photo prints almost black; pick a light photo and check it on the openings sheet.

## 3. `openings` + `signatures` — side by side, 1440
First viewport of every home page together: no shared silhouette. Each site's `signature` screenshotted: unlike every other site's sections and unlike a card grid.

## 4. `template-fatigue` — side by side, 1440 and 390
Screenshot, for all sites, the **footer**, the **pre-footer zone** (the home block right before the footer, with the footer under it in the same shot), the **`/contact` form** and every **info section** (`Features`, `HoursAndAddress`, `ProductGrid`), and lay them out in one row per kind. The pre-footer row also checks the LayoutSpec `preFooter` role. Then:
Probe `equalBoxes`.
Read each hit with its row count (`new Set(children.map(c => Math.round(c.getBoundingClientRect().top))).size`): a hit whose children sit on as many rows as there are children is a vertical list (ruled rows, form fields), not a grid; decorative bars (drips, photo corners) are not cards either. A same-row set is fine only when the LayoutSpec `cards` entry names it as the style's card treatment.
Pre-footer vs footer, by text: read the pre-footer's copy against the footer `facts` / `note`. Hours, an event day (« jeudi 19 h ») or a booking rule said in both is a `pre-footer` block (fix: give the footer facts the pre-footer does not carry). A dark pre-footer over a footer on the same `bg-background` reads as one band: the footer takes `bg-muted` or a hard top rule.

## 5. `motion` + `reduced-motion`
Gate first: `npx tsx src/components/puck-blocks/variants.test.ts` (anti-slop motion gate: no `hover:scale-*`, `hover:-translate-y-*`, `hover:shadow-md+`, `animate-bounce/pulse/ping/spin`, `transition-all` in blocks; no `scale()`, float-up translate, blurred box-shadow or blur filter in the site presets). Desktop: hover one `.motion-card` / `.motion-media` / `.motion-cta` per site, check the computed `transform` stays `none` and every `box-shadow` blur is 0, hovered and at rest, then re-run §2 (`overflow` stays false). Landscape phone at scroll 0: first section `opacity: 1`; after scrolling to the bottom, every section `opacity: 1`. **Mid-scroll void** (every home, 4 viewports): step down by 1/8 of the viewport, two frames each, and add up the part of the viewport covered by sections at `opacity < 0.4` or clipped by `inset()`; more than 135 px at any step is a `void` finding (the end state alone hid a 54 % blank screen). Under `reducedMotion: "reduce"`:
Probe `reducedMotion`.
`.site-ticker` has `animation-name: none` and its `aria-hidden` copy is hidden.

## 6. `editor` — logged in as admin
Per site, `http://localhost:3100/editor/<seed id>?slug=/contact` (ids like `demo-resto-friterie`, searchable in the `/admin/sites` catalog) (and `/carte`): change a field of the ContactForm, Footer and one info block in the right panel and see it in the preview; switch one `layout`/`variant` select and see the render change; try to drag one content block one slot: the order must not change (section order is locked, `editor-permissions.md`); on a `Menu`, add and remove a dish with the in-canvas buttons and undo both. `browser_console_messages` empty, no Next/Turbopack overlay. Never publish. Logging in needs the admin's current password (changed at first login): ask the user to sign in in the Playwright browser; never forge a session cookie.

Driving Puck (field ids, selects, canvas locators): `references/editor.md`.


## 7. `focus` + `ai-defaults`
Keyboard, per home at 1440 and 390: press Tab through the page; every link, button and field shows a ring ≥ 3:1 against its surface (`:focus-visible`, not `outline: none`), and focus order follows visual order. A missing ring is a `block`.
AI-default looks: lay the openings sheet (§3) next to the five looks in `.claude/skills/uxplanet-style-architect/references/craft-floor.md`. A site that reads as one of them without its spec naming that choice is a `block` finding sent back to **uxplanet-style-architect**.

## 8. `apca` + `style-fidelity`

Run `probes.apcaAudit()` at 1440×900 and 390×844 on every rendered page: any body text < Lc 75 or display >= 36px < Lc 45 is a block (`apca-contrast`).

Then run `probes.styleFidelity("<LayoutSpec.style>")`: verify that the declared style's measurable CSS/DOM signatures are actually rendered, not merely claimed in YAML. Any failed fidelity check or missing marker from `LayoutSpec.styleFidelityMarkers` is a block (`style-fidelity`) sent back to `uxplanet-style-architect`.

## Output — fenced YAML
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, ..., landing]
  viewports: [390x844, 844x390, 768x1024, 1440x900]
  checks: [gates, rendered, wrap, nav, skeleton, similarity, concept, contrast, apca, style-fidelity, openings, signatures, template-fatigue, motion, void, reduced-motion, photos, editor, focus, ai-defaults]
  status: pass            # pass | block
  findings:
    - { severity: block, where: "kuro-izakaya /carte 390", rule: overflow, fix: "Menu cards → 1 col below sm" }
```
`pass` only with zero `block` findings after re-running the gates on the fixed build. Return it verbatim; this skill runs read-only, so the caller replaces `docs/audits/last-audit.md` with it. A block fix that changes a variant goes back through **uxplanet-style-architect**.
