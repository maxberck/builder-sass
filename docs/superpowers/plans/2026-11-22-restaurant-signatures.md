# Restaurant Signatures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give each of the 5 demo restaurants a unique opening, one signature centerpiece and rewritten French copy, through 4 new reusable Puck blocks and 5 new layouts, with the 3 locks enforced by tests.

**Architecture:** New blocks live in `src/components/puck-blocks/<Name>.tsx` (component + `ComponentConfig`), registered in `src/config/puck.config.tsx`. New layouts extend existing `LAYOUTS` lists via `pickVariant`, so saved pages render unchanged. Seeds in `prisma/restaurants/*.ts` gain a `signature` field; `restaurants.test.ts` enforces unique openings and signatures.

**Tech Stack:** Next.js 16 App Router, TypeScript strict, Tailwind, `@measured/puck`, `tsx` + `node:assert` tests, `react-dom/server` render tests, Playwright MCP.

**Spec:** `docs/superpowers/specs/2026-11-22-restaurant-signatures-design.md`

## Global Constraints
- Do not change the design of `src/app/page.tsx`; only `templates.tail`: `"mêmes blocs."` → `"même bibliothèque."`.
- Theme tokens only (`bg-background`, `text-foreground`, `bg-primary`, `rounded-[var(--radius)]`, `site-heading`); never `var(--x, inherit)`.
- Hover only through `motion-card` / `motion-media` / `motion-cta`; the only new keyframes are the Manifesto ticker, disabled under `prefers-reduced-motion: reduce`.
- No horizontal overflow at 390px; fixed aspect ratios on every `<img>` (no CLS); every `<img>` has `alt` and the `{/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}` comment like existing blocks.
- Every seeded prop and array-item key is a Puck field (existing gate in `restaurants.test.ts`).
- New optional props: missing/unknown value → old render.
- No new dependencies. No `"use client"` in blocks (config is used by server `<Render>`).
- French copy: no phrase from `BANNED`; brief skill and test lists change together.

## Review Focus
1. Client empties an array (`lines`, `courses`, `tiles`, `items`, `board`) in the editor → block renders its header without crashing or empty boxes.
2. Long French words (`Faubourg-Saint-Denis`, Manifesto lines) at 390px → no element wider than the viewport.
3. `prefers-reduced-motion: reduce` → ticker static, nothing animates.
4. Client inserts a new block from the panel (defaultProps only) → readable, sensible placeholder render.
5. Page saved before this change (no `board`, no `note`, old `layout`) → identical markup to before.

Tests for 1, 4, 5 go in `src/components/puck-blocks/signatures.test.ts` (Tasks 3–7); 2 and 3 in Task 10 (Playwright).

---

### Task 1: Repo hygiene + landing copy

**Files:**
- Modify: `.gitignore`, `src/app/page.tsx` (`templates.tail` only)
- Create: `.env.example`

- [ ] **Step 1:** In `.gitignore` keep `.env*`, add `!.env.example` right after; add `/test-results`, `/playwright-report`, `/blob-report`, `/playwright/.cache`, `*.log`, `.cache/`, `.eslintcache`, `/tmp`.
- [ ] **Step 2:** Create `.env.example` with `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_DOMAIN`, `AUTH_SECRET`, placeholder values (`postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true`, `...:5432/postgres`, `app.example.com`, `change-me-32-random-bytes`) and a one-line `#` comment each.
- [ ] **Step 3:** Change `templates.tail` to `"même bibliothèque."`.
- [ ] **Step 4:** Verify: `git check-ignore -v .env .env.local .env.example test-results/x` → `.env*` lines match, `.env.example` not ignored. `git diff src/app/page.tsx` → one line.
- [ ] **Step 5:** Commit `chore: env example, gitignore audit, landing templates tail`.

### Task 2: Reference study + pipeline skills

**Files:**
- Modify: `.claude/skills/{restaurant-brief-strategist,brand-color-typography-director,uxplanet-style-architect,anti-slop-ui-auditor}/SKILL.md`
- Use `superpowers:writing-skills` for the edits.

- [ ] **Step 1:** Playwright: open 3–4 live sites from `https://onepagelove.com/genre/restaurant` (TAB Kitchen, 11 Bar, Madie, Nowa) at 1440×900 and 390×844; note hero composition, menu treatment, pacing. Notes stay in the conversation, not in a file.
- [ ] **Step 2:** Brief skill: add "local flavour module" (one per site), "story before menu", "second CTA before footer"; extend banned list (add: `"authentique"` only if unused as a fact, `"niché"`, `"véritable institution"`, `"ambiance chaleureuse"`, `"produits frais et de saison"`, `"cadre idyllique"`, `"pour les papilles"`).
- [ ] **Step 3:** Color/type skill: display + mono pairing allowed; board (chalk) and ticket (paper) surfaces must keep text ≥ 4.5:1.
- [ ] **Step 4:** Style architect: `LayoutSpec` gains `opening` (unique across all sites) and `signature` (unique, not a card grid); asymmetry rules for notebook (≥3 print sizes, notes interleaved) and bento (one anchor tile ≥ 2×2, contrasting small tiles); OPL lessons list.
- [ ] **Step 5:** Auditor: new checks `openings-side-by-side` (5 home screenshots at 1440 compared), `signature-present`, `ticker-reduced-motion`.
- [ ] **Step 6:** Commit `docs(skills): signature + unique-opening gates, One Page Love lessons`.

### Task 3: ShowcaseHero `board` / `spotlight` / `poster` + editorial rework

**Files:**
- Modify: `src/components/puck-blocks/ShowcaseHero.tsx`, `src/components/puck-blocks/variants.test.ts`
- Create: `src/components/puck-blocks/signatures.test.ts`

**Interfaces:**
- Produces: `ShowcaseHeroProps.layout` adds `"board" | "spotlight" | "poster"`; new optional `board?: { name: string; price: string }[]` (field `board`, array, `getItemSummary` name).

- [ ] **Step 1: Failing tests.** `variants.test.ts`: options list becomes `["board","centered","editorial","overlay","poster","split","spotlight"]`; `heroLayout({ layout: "poster" }) === "poster"`. `signatures.test.ts` (new, header `// Run: npx tsx src/components/puck-blocks/signatures.test.ts`):
  - render `ShowcaseHero` with `layout:"board"`, 2 board lines → markup contains both names and prices.
  - `layout:"board"`, `board: []` → no `<ul>` rendered, heading present.
  - `layout:"spotlight"` → contains `vertical-rl` class (`sm:[writing-mode:vertical-rl]`).
  - `layout:"poster"` → contains `rounded-t-full`.
  - `ShowcaseHeroConfig.defaultProps` render for each new layout does not throw.
  - Old props (`layout:"split"`, no `board`) markup equals a snapshot string captured before editing (capture it in Step 1 by running the render once on the current code and pasting the string).
- [ ] **Step 2:** Run both tests → FAIL (unknown layout / options mismatch).
- [ ] **Step 3: Implement.** `board`: `lg:grid-cols-2`, photo `motion-media` 4/5, board panel `bg-foreground text-background` with `site-heading` title and dotted-leader rows (reuse Menu row pattern). `spotlight`: `bg-black text-white min-h-[85svh]`, one image `w-[min(22rem,70vw)]` offset `lg:ml-[55%]`, heading `sm:[writing-mode:vertical-rl]`. `poster`: centered, `max-w-3xl`, double border (`border-4 border-double border-primary`), image `aspect-[3/4] rounded-t-full`, fan ornaments = two `aria-hidden` divs with `repeating-conic-gradient` on theme `--primary`. `editorial` rework: at `lg` image becomes `lg:absolute lg:right-0 lg:inset-y-0 lg:w-2/3` inside `relative` section, heading stays left in `lg:max-w-[40%]`; mobile order = image then text.
- [ ] **Step 4:** Run `npx tsx src/components/puck-blocks/variants.test.ts` and `signatures.test.ts` → `variants ok`, `signatures ok`.
- [ ] **Step 5:** Commit `feat(blocks): ShowcaseHero board, spotlight, poster layouts`.

### Task 4: Gallery `notebook` + Menu `ticket`

**Files:**
- Modify: `Gallery.tsx`, `Menu.tsx`, `variants.test.ts`, `signatures.test.ts`, `Menu.test.ts` if it lists layouts

**Interfaces:**
- Produces: `GalleryProps.layout` adds `"notebook"`; image item gains optional `note?: string` (arrayField `note`, textarea, label "Handwritten note (notebook layout)"). `MenuProps.layout` adds `"ticket"` (select option).

- [ ] **Step 1: Failing tests** in `signatures.test.ts`:
  - notebook with 5 images, 2 notes → markup has ≥3 distinct span classes among `col-span-2 row-span-2`, `row-span-2`, `col-span-2`, plain; both notes rendered; a `rotate-` class present.
  - notebook with `note` empty → no note slip element (`data-note`).
  - Menu `layout:"ticket"` → contains `font-mono` and `tabular-nums`; groups section titles in order.
  - Menu ticket with `items: []` → header renders, no `<ul>`.
  - `variants.test.ts`: gallery options add `"notebook"`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** Notebook: `grid grid-cols-2 lg:grid-cols-6 auto-rows-[10rem] gap-x-6 gap-y-10`, span by `i % 5` pattern `[lg:col-span-3 lg:row-span-2, lg:col-span-2, lg:col-span-1 lg:row-span-2, lg:col-span-2, lg:col-span-3]` (mobile: first spans 2), rotation `±1°/2°` by index (`motion-safe:` not needed: static transform). Note slips: `data-note`, `bg-card` paper with `site-heading italic`, placed after their image in DOM, `-mt-6 ml-6` overlap. Ticket: `max-w-xl mx-auto bg-card font-mono border-y-4 border-foreground`, perforation = `aria-hidden` div with `bg-[radial-gradient(circle,var(--background)_6px,transparent_7px)] bg-[length:20px_20px]`, section header uppercase, price `text-xl tabular-nums`.
- [ ] **Step 4:** Run all 3 block tests → ok.
- [ ] **Step 5:** Commit `feat(blocks): Gallery notebook, Menu ticket layouts`.

### Task 5: `Manifesto` block (Hero)

**Files:** Create `src/components/puck-blocks/Manifesto.tsx`; modify `puck.config.tsx` (Components, components, `Hero` category), `globals.css` (ticker keyframes), `signatures.test.ts`.

**Interfaces:**
- Produces: `ManifestoProps = { lines: { text: string }[]; sub: string; ctaLabel: string; ctaHref: string; ticker: { text: string }[]; tone: Tone }`; exports `Manifesto`, `ManifestoConfig`.

- [ ] **Step 1: Failing tests:** 3 lines → each in an `<h1>` as `<span class="block">`; ticker items rendered twice, second copy inside `aria-hidden="true"`; `ticker: []` → no `.site-ticker`; `lines: []` → no `<h1>`, sub still shown; `"Manifesto" in puckConfig.components` and in `categories.Hero.components`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** Lines `text-[clamp(3rem,14vw,11rem)] leading-[0.85] uppercase break-words site-heading`; ticker wrapper `overflow-hidden border-y-4 border-current` with `.site-ticker` track. `globals.css`: `@keyframes site-ticker { to { transform: translateX(-50%) } }` applied under `@media (prefers-reduced-motion: no-preference)` only; reduced → `flex-wrap`, second copy `hidden`.
- [ ] **Step 4:** Run → `signatures ok`; `npx tsc --noEmit`.
- [ ] **Step 5:** Commit `feat(blocks): Manifesto hero with CSS ticker`.

### Task 6: `Courses` block (Restaurant)

**Files:** Create `Courses.tsx`; modify `puck.config.tsx` (`Restaurant` category), `signatures.test.ts`.

**Interfaces:**
- Produces: `CoursesProps = { eyebrow: string; heading: string; intro: string; courses: { name: string; note: string; producer: string; origin: string }[]; footnote: string; tone: Tone }`.

- [ ] **Step 1: Failing tests:** 3 courses → `<ol>` with 3 `<li>`, numbers `01 02 03`, alternation class `lg:ml-auto` on even items; `courses: []` → no `<ol>`; producer and origin rendered joined by ` · `; registered in `Restaurant`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** `<ol>` with a 1px `bg-current/20` rail (`absolute left-4 lg:left-1/2`), items `lg:w-1/2`, number in `site-heading` large light, `motion-card` on item surface.
- [ ] **Step 4:** Run → ok.
- [ ] **Step 5:** Commit `feat(blocks): Courses tasting timeline`.

### Task 7: `SplitScene` + `Bento` blocks (Features)

**Files:** Create `SplitScene.tsx`, `Bento.tsx`; modify `puck.config.tsx` (`Features` category), `signatures.test.ts`.

**Interfaces:**
- Produces: `SplitSceneProps = { heading: string; image: string; imageAlt: string; side: "left" | "right"; items: { title: string; body: string }[]; ctaLabel: string; ctaHref: string; tone: Tone }`. `BentoProps = { eyebrow: string; heading: string; tiles: { time: string; title: string; body: string; dish: string; image: string }[]; tone: Tone }`.

- [ ] **Step 1: Failing tests:** SplitScene → image wrapper has `lg:sticky lg:top-0`; `side:"right"` adds `lg:order-2`; `items: []` → no `<ol>`; empty `image` → no `<img>`. Bento with 4 tiles → tile 0 has `lg:col-span-2 lg:row-span-2`, tile 1 `lg:row-span-2`, tile 2 `lg:col-span-2`, tile 3 has `bg-primary`; 1 tile → still anchor class; `tiles: []` → no grid; both registered in `Features`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** SplitScene: `lg:grid-cols-2`, photo column `lg:h-svh` sticky, `motion-media`; items in `<ol>` with `min-h-[60svh]` spacing at `lg`. Bento: `grid gap-3 lg:grid-cols-4 lg:auto-rows-[14rem]`, span pattern by index `i % 4` as tested, deco-friendly `border border-primary/40 motion-card`, image only when `url`, `time` in `site-heading` tabular small caps.
- [ ] **Step 4:** Run → ok; `npx tsc --noEmit`.
- [ ] **Step 5:** Commit `feat(blocks): SplitScene and Bento`.

### Task 8: Lock tests

**Files:** Modify `prisma/restaurants/kit.ts` (`RestaurantSeed.signature: string`), `restaurants.test.ts`.

- [ ] **Step 1: Failing tests** in `restaurants.test.ts`:
  - `assert.equal(new Set(sig.map((s) => s.hero)).size, 5, "lock 1: 5 distinct openings")`.
  - each `r.signature` matches some block `type` or `type:layout` on its own pages; `new Set(signatures).size === 5`; no other restaurant's pages contain it.
  - overlay navbar rule: next block is `ShowcaseHero` with layout `overlay` or `spotlight`.
  - `BANNED` gets the phrases added in Task 2 Step 2.
- [ ] **Step 2:** Run `npx tsx prisma/restaurants/restaurants.test.ts` → FAIL (`signature` missing; lock 1 Kuro/Marais).
- [ ] **Step 3:** Commit nothing yet (Task 9 makes it pass; commit together).

### Task 9: Seed rewrite (5 sites, French copy)

**Files:** Modify `prisma/restaurants/{nordique,osteria,kuro,braise,marais}.ts`, `kit.ts` (`PHOTOS` additions).

Run `restaurant-brief-strategist` → `brand-color-typography-director` (only if a surface needs a token) → `uxplanet-style-architect` per site; keep their YAML specs in the conversation.

| Site | signature | home[1] | Home must include |
|---|---|---|---|
| Nordique | `Courses` | `ShowcaseHero:editorial` | Story `quote`, Courses (7 courses, producers + origin) |
| Osteria | `Gallery:notebook` | `ShowcaseHero:board` | notebook with ≥5 prints and ≥3 notes (market list, recipe scrap) |
| Kuro | `SplitScene` | `ShowcaseHero:spotlight` | SplitScene (counter seats, sake, booking) |
| Braise | `Menu:ticket` | `Manifesto` | ticker of oven times; ticket menu on `/carte` |
| Marais | `Bento` | `ShowcaseHero:poster` | Bento 4 tiles (7h, 12h, 19h, 23h) |

- [ ] **Step 1:** Rewrite each site's copy (all 4 pages) per brief: named fictional producers, seasons, € prices, service facts; keep slugs, ids prefixes, navbar/footer variants, themes, motions. Keep no-consecutive-clone first-3 home blocks distinct.
- [ ] **Step 2:** `npx tsx prisma/restaurants/restaurants.test.ts` → `restaurants ok`; `CHECK_IMAGES=1 …` → `N images ok`.
- [ ] **Step 3:** `npx tsx src/lib/demo.test.ts` → ok.
- [ ] **Step 4:** Commit `feat(restaurants): signature pieces, unique openings, rewritten French copy`.

### Task 10: Verify, audit, docs

**Files:** Modify `.claude/rules/design-pipeline.md` (table + Opening + Signature columns, Kuro note "home opens on spotlight"), `.claude/rules/components-astryx.md` (inventory: 4 blocks, 5 layouts), `CLAUDE.md` (add `npx tsx src/components/puck-blocks/signatures.test.ts` to verification list), `.claude/skills/anti-slop-ui-auditor/last-audit.md`.

- [ ] **Step 1:** `npm run seed:restaurants`, restart `next dev` on port 3100.
- [ ] **Step 2:** Full test list from `CLAUDE.md` + `signatures.test.ts` + `npx tsc --noEmit` + `npm run lint` → all ok.
- [ ] **Step 3:** Playwright on `http://<site>.localhost:3100/` for all 5: 1440×900 and 390×844 screenshots of home; `document.documentElement.scrollWidth <= 390` on every page at 390; hover on signature + CTA; `browser_emulate_media` reduced motion → ticker static; side-by-side opening comparison.
- [ ] **Step 4:** Editor: `/editor/demo-resto-braise` (login as admin) → edit a Manifesto line, drag Bento/Courses position on another site; publish not required.
- [ ] **Step 5:** `/demo/<site>` previews and landing `#modeles` load (landing unchanged except tail).
- [ ] **Step 6:** `design:design-critique` + `design:accessibility-review` on screenshots; fix findings; write `AuditVerdict` to `last-audit.md`.
- [ ] **Step 7:** Update rules/CLAUDE.md; commit `docs: signatures pipeline, audit verdict`. Remind user: `/graphify` then `/clear`.
