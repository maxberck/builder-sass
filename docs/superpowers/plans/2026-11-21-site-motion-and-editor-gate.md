# Site Motion + Editor-Field Gate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each of the 5 restaurant demos its own style-specific scroll reveal and hover feel through a new page-level Puck `motion` setting, and add a check that every seeded prop can be edited in Puck. Make both mandatory in the design pipeline.

**Architecture:** A `motion` root field next to `theme` sets `data-motion` on the `div.site-theme` wrapper. All motion is CSS in `globals.css`, keyed on that attribute: a scroll reveal on block `<section>`s using `animation-timeline: view()` (inside `@supports`, so browsers without it show static content), plus hover effects on a few opt-in hook classes (`motion-card`, `motion-media`, `motion-cta`) added to existing blocks. Pages with no `motion`, or an unknown value, render `none`, which means no attribute and no change.

**Tech Stack:** Next 16 / Puck 0.20 root render (`puck.isEditing`), Tailwind 4 + plain CSS in `src/app/globals.css`, `tsx` + `node:assert` tests.

**Spec:** Approved in conversation (2026-11-21): Option A. The page-level Motion setting sits next to Theme, defaults to `"none"`, is CSS-only and respects `prefers-reduced-motion`. The landing `#modeles` section stays untouched. Step 4 gets an editor-field check.

## Global Constraints
- `src/app/page.tsx` and `src/components/landing/*` are not modified.
- Motion values (exact): `none | calm | warm | dramatic | brutal | deco`. Missing or unknown values fall back to `none` (via `pickVariant`).
- Only `transform` and `opacity` are animated (plus `box-shadow` / `filter: brightness()` on hover). No `width`/`height`/`margin`/`letter-spacing` animation, so no layout shift.
- Everything sits under `@media (prefers-reduced-motion: no-preference)`, so reduced-motion users get zero motion.
- No scroll reveal in the Puck editor (`puck.isEditing`), so blocks are never half-transparent while a client edits or drags.
- Scaled images sit in an `overflow-hidden` parent, so there is no horizontal overflow at 390 px.
- No new dependency and no `framer-motion` in blocks, because blocks render in server `<Render>`.

## Style → motion assignments
| Site | Style | `motion` | Reveal | Hover |
|---|---|---|---|---|
| L'Atelier Nordique | Japandi | `calm` | opacity 0→1, 900 ms ease-out | media `scale(1.02)` over 700 ms |
| Osteria Vecchia | Cottagecore | `warm` | rise `translateY(24px)` + fade | card lifts `-4px` + soft shadow |
| Kuro Izakaya | Tenebrism | `dramatic` | `scale(.97)` + fade from dark | media `brightness(.75)→1`, CTA glow ring in `--primary` |
| Braise & Levain | Neo-Brutalism | `brutal` | no fade, `translateX(-16px)` hard ease (steps) | card/CTA `translate(-3px,-3px)` + `box-shadow: 6px 6px 0 var(--foreground)` |
| Maison Marais | Art Deco | `deco` | symmetric `scaleX(.94)` + fade from center | CTA underline grows from center (`transform: scaleX` on `::after`) |

## Review Focus
1. Pages saved before this change (no `motion` in root props) render byte-identical markup. Test: `siteMotion(undefined) === "none"` and the root render emits no `data-motion`.
2. Reduced motion: with `prefers-reduced-motion: reduce` emulated, every `section` has computed `opacity: 1` and `transform: none`. This is covered by the Playwright check in Task 4.
3. The editor iframe: reveal is off while editing, and text fields and drag still work. Covered by Task 4's editor check.
4. A seeded prop with no Puck field, which shows on the page but can't be edited. Covered by Task 2's test.
5. Browsers without `animation-timeline` (Firefox) show the content statically, never stuck at opacity 0. The `@supports` wrapper handles this, and Task 4 checks the CSS for it.

---

### Task 1: `motion` root field + CSS presets + block hooks

**Files:**
- Create: `src/components/puck-blocks/motion.ts`
- Modify: `src/config/puck.config.tsx` (RootProps, root.fields, root.render)
- Modify: `src/app/globals.css` (append after `.site-theme` rules)
- Modify (hook classes only): `ShowcaseHero.tsx`, `Story.tsx`, `Gallery.tsx`, `ProductGrid.tsx`, `Menu.tsx` (cards layout), `Features.tsx`, `Hero.tsx`
- Test: `src/components/puck-blocks/variants.test.ts` (append)

**Interfaces:**
- Produces: `MOTIONS = ["none","calm","warm","dramatic","brutal","deco"] as const`, `type SiteMotion`, `siteMotion(v: unknown): SiteMotion` (= `pickVariant(v, MOTIONS)`), `motionField` (Puck `select`, label "Motion", English labels like `themeField`: "None", "Calm (fade)", "Warm (lift)", "Dramatic (light)", "Brutal (hard shadow)", "Deco (symmetric)").
- `RootProps` gains `motion?: string`. Root render: `data-motion={m === "none" ? undefined : m}` and `data-editing={puck?.isEditing ? "" : undefined}`.
- CSS hooks: `.motion-card` (card surfaces), `.motion-media` (an `overflow-hidden` wrapper whose `img` scales or brightens), `.motion-cta` (primary CTA links). Reveal targets `.site-theme[data-motion]:not([data-editing]) section`.

- [ ] **Step 1: Failing test** (append to `variants.test.ts`)
```ts
import { MOTIONS, siteMotion, motionField } from "./motion";
import { puckConfig } from "../../config/puck.config";
assert.equal(siteMotion(undefined), "none");
assert.equal(siteMotion("toString"), "none");
assert.equal(siteMotion("brutal"), "brutal");
assert.deepEqual(options(motionField), [...MOTIONS].sort());
const root = (p: object) => renderToStaticMarkup(createElement(puckConfig.root!.render as never, { ...p, children: null }));
assert.ok(!root({}).includes("data-motion"), "old pages: no motion attribute");
assert.ok(root({ motion: "calm" }).includes('data-motion="calm"'));
assert.ok(root({ motion: "calm", puck: { isEditing: true } }).includes("data-editing"), "editor flag set");
```
- [ ] **Step 2:** `npx tsx src/components/puck-blocks/variants.test.ts`. Expected: FAIL (cannot find `./motion`).
- [ ] **Step 3:** Implement `motion.ts` and wire it into `puck.config.tsx`. Add the hook classes to blocks (classes only, no markup restructuring, and wrap an image in `overflow-hidden` only where its parent isn't already). Write the CSS per the assignments table: one `@keyframes` per preset, each `animation: … linear both; animation-timeline: view(); animation-range: entry 0% cover 30%;` inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`. Hovers go inside `@media (hover: hover) and (prefers-reduced-motion: no-preference)`. Use tokens only, no hex.
- [ ] **Step 4:** Re-run the test (PASS), then `npx tsc --noEmit`.
- [ ] **Step 5:** Commit `feat(blocks): page-level motion presets (CSS, reduced-motion aware)`.

### Task 2: Seeds carry motion + editor-field gate

**Files:**
- Modify: `prisma/restaurants/kit.ts` (`RestaurantSeed.motion: SiteMotion`)
- Modify: the 5 seed files (`motion` per the table)
- Modify: `prisma/seed-restaurants.ts:29`, `src/lib/demo.ts:37` (add `motion: r.motion` to root props)
- Test: `prisma/restaurants/restaurants.test.ts`

**Interfaces:**
- Consumes: `MOTIONS`, `SiteMotion` (Task 1), `puckConfig.root.fields`, `puckConfig.components[type].fields`.

- [ ] **Step 1: Failing tests** (append)
```ts
// Motion: every demo has one, all 5 distinct (no-consecutive-clone extends to interactions).
assert.equal(new Set(RESTAURANTS.map((r) => r.motion)).size, 5, "5 distinct motions");
for (const r of RESTAURANTS) assert.ok(MOTIONS.includes(r.motion) && r.motion !== "none", `${r.name}: motion`);
// Editor usability: every seeded prop (and array item key) is a Puck field, so clients can edit it.
for (const r of RESTAURANTS) for (const p of r.pages) for (const b of p.content) {
  const fields = puckConfig.components[b.type].fields as Record<string, { type: string; arrayFields?: object }>;
  for (const [k, v] of Object.entries(b.props)) {
    if (k === "id") continue;
    assert.ok(k in fields, `${r.name} ${p.slug} ${b.type}.${k}: seeded but not editable`);
    if (Array.isArray(v) && fields[k].arrayFields) for (const item of v) for (const ik of Object.keys(item))
      assert.ok(ik in fields[k].arrayFields!, `${r.name} ${b.type}.${k}[].${ik}: not editable`);
  }
}
for (const k of ["title", "description", "theme", "motion"]) assert.ok(k in puckConfig.root!.fields!, `root.${k} editable`);
```
- [ ] **Step 2:** `npx tsx prisma/restaurants/restaurants.test.ts`. Expected: FAIL on `motion` (a TS/undefined error). If the field gate exposes a real gap in an existing block, add the missing field to that block (that is the fix, not loosening the test).
- [ ] **Step 3:** Add `motion` to the type, the 5 seeds, `seed-restaurants.ts` and `demo.ts`.
- [ ] **Step 4:** Re-run the test (PASS), plus `npx tsx src/lib/demo.test.ts` and `npx tsc --noEmit`.
- [ ] **Step 5:** Commit `feat(restaurants): style-distinct motion per demo + editor-field gate`.

### Task 3: Pipeline skills + rules (mandatory gates)

Use `superpowers:writing-skills` (and `anthropic-skills:skill-creator` conventions). These are edits only, with no new skills: the 4 skills already exist.

**Files:**
- `.claude/skills/uxplanet-style-architect/SKILL.md`: new section "5. Motion & hover": the `motion` values, the style → motion table, the GPU/no-shift/reduced-motion rules, and a required `motion` key in `LayoutSpec` (+ in `differsFrom`).
- `.claude/skills/anti-slop-ui-auditor/SKILL.md`: new blocking rules `motion` (overflow or layout shift from hover, content stuck at opacity 0, motion still on under reduced motion) and `editor` (the field gate fails, a text field can't be typed into, a block can't be dragged, console errors in `/editor`). Add the Playwright editor check (`/editor/demo-resto-<slug>?slug=/carte`: type in a field, check the preview updates, drag a content block) and the reduced-motion evaluate snippet.
- `.claude/rules/design-pipeline.md`: Step 3 = style + motion, Step 4 = visual + editor audit, a `Motion` column in "Current assignments", and an updated "Last audit".
- `.claude/rules/components-astryx.md`: item 7 gets the root `motion` field + hook classes. The rule for new blocks: use hook classes, never per-block keyframes.
- `.claude/rules/architecture.md`: the seed / demo root props include `motion`.
- `CLAUDE.md`: no new test files, so no change, except confirming the design-pipeline line still reads right.

- [ ] **Step 1:** Make the edits. Each skill stays under about 80 lines.
- [ ] **Step 2:** `npx tsx prisma/restaurants/restaurants.test.ts` (the banned list stays in sync).
- [ ] **Step 3:** Commit `docs(pipeline): motion + editor gates in skills and rules`.

### Task 4: Re-seed, full verification, audit

- [ ] **Step 1:** `npm run seed:restaurants`, then restart `next dev` on port 3100 (published pages are cached).
- [ ] **Step 2:** Run the full CLAUDE.md suite (13 commands) plus `CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts`. All must pass.
- [ ] **Step 3:** In Playwright at 390×844 and 1440×900, check the 20 `/demo` pages, `kuro-izakaya.localhost:3100` and the landing `/`. Run the auditor's evaluate snippet (overflow, broken images, alt), hover a `.motion-card` / `.motion-cta` and re-check overflow, and take screenshots. Emulate `reducedMotion: "reduce"` and assert every `section` has computed `opacity === "1"`. Check that the landing `#modeles` looks unchanged.
- [ ] **Step 4:** Editor check: log in as admin, open `/editor/demo-resto-<one per site>`, edit a Menu dish name and a ShowcaseHero heading, drag one content block, and confirm no reveal opacity in the iframe and zero console errors (`browser_console_messages`), including the Turbopack overlay.
- [ ] **Step 5:** Write the `AuditVerdict` into `design-pipeline.md` "Last audit", commit `chore: motion audit pass`, and remind the user to run `/graphify` and `/clear`.
