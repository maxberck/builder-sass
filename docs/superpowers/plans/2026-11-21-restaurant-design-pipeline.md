# Restaurant Design Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Four chained design skills (brief → palette → layout → audit), reusable structural variants on Puck blocks, 5 structurally distinct restaurant demos, and a landing-page template showcase that works in local and production.

**Architecture:** Optional `variant` / `layout` fields on existing blocks (missing field = today's render, so saved pages don't change). Demos are re-composed from those variants. A public read-only `/demo/[site]/[[...slug]]` route renders the demo pages from the **in-repo seed data** (`prisma/restaurants`), not the DB, so it works without seeding and never renders client-editable content on the app domain.

**Tech Stack:** Next.js 16 App Router, Puck 0.20 (`Render` from `@measured/puck/rsc`), Tailwind, tsx assert tests.

**Spec:** this conversation (Option A approved, `/demo` preview route approved). Design summary below, in place of a separate spec file (CLAUDE.md: no duplicate docs).

## Design summary

- **Skills** (`.claude/skills/<name>/SKILL.md`, created via `anthropic-skills:skill-creator` + `superpowers:writing-skills`): each one reads the previous one's spec and writes a fenced YAML block with a fixed shape. The next skill refuses to start when a required key is missing.
  1. `restaurant-brief-strategist` → `BriefSpec { name, city, positioning, service, priceBand, menu[{section,name,price}], pages[slug,purpose], voice, bannedPhrases[] }`
  2. `brand-color-typography-director` → `PaletteSpec { identity, primary, secondary[], background, text, tokens{REQUIRED_THEME_VARS}, fonts{heading,body}, contrast[{pair,ratio}] }`. Steps follow the Shopify guide's 5 headings, verbatim.
  3. `uxplanet-style-architect` → `LayoutSpec { style (UX Planet name), navbar, footer, heroLayout, sections[{block,layout,tone}], rhythm, differsFrom[] }`. No-consecutive-clone rule: the navbar variant, hero layout and the first 3 block types must differ from the previous site in the list.
  4. `anti-slop-ui-auditor` → `AuditVerdict { status: pass|block, findings[{severity,where,rule,fix}] }`. Blocks on banned phrases, contrast < 4.5:1 (text) or < 3:1 (large text / UI), broken images, horizontal overflow at 390 px / 1440 px, or a cloned layout.
- **Variants:** see Task 2. Every new value is optional, and the old default render is kept.
- **Demo route:** links that start with `/` inside demo data are rewritten to `/demo/<site>/...`. The route is `noindex`. **My call:** the ContactForm stays visible on `/demo` but shows "Aperçu : formulaire désactivé" (disabled submit), because `/api/contact` on the app domain would answer `404 no-site`.
- **Landing:** a new `#modeles` section with 5 cards (photo, name, style, layout character, palette swatches from `THEMES`, "Voir la démo" link to `/demo/<site>`). The data comes from a `showcase` field on each `RestaurantSeed`, so cards can't drift from the sites.

## Global Constraints

- Every new prop is optional. An absent value renders exactly like today (no visual change to saved pages).
- Blocks use theme tokens only (`bg-background`, `text-primary`, `rounded-[var(--radius)]`). No hex in blocks, and no `var(--x, inherit)`.
- Navbar/Footer keep `permissions: { delete: false, drag: false, duplicate: false }`.
- Demo copy is French and contains none of: "voyage culinaire", "symphonie de saveurs", "expérience unique", "laissez-vous tenter", "au cœur de", "écrin", "savoureux mélange", "passion" (list owned by `restaurant-brief-strategist`, mirrored in the test).
- Landing keeps `LANDING_CONTENT` for business copy and the `--accent-cobalt` token. No gradients or glass.
- Use the existing Unsplash ids in `PHOTOS` only (already HEAD-checked).

## Review Focus

1. A page saved before this change (no `variant`) must render identically → each block test asserts the default branch is chosen for `undefined`.
2. A `/demo` link with an unknown site or slug → `notFound()`, never a crash (Task 4 test).
3. External, `mailto:` and `#anchor` hrefs inside demo data must NOT be prefixed (Task 4 test).
4. The overlay navbar over a non-image first block must stay readable → `overlay` falls back to `bar` styling unless the next block is an overlay `ShowcaseHero` (Task 2 test via a `navbarVariantFor` check in restaurants test).
5. 390 px: the centered/ribbon navbars wrap with no horizontal scroll → Playwright check in Task 6.

---

### Task 1: The four skills + pipeline doc

**Files:**
- Create: `.claude/skills/restaurant-brief-strategist/SKILL.md`
- Create: `.claude/skills/brand-color-typography-director/SKILL.md`
- Create: `.claude/skills/uxplanet-style-architect/SKILL.md`
- Create: `.claude/skills/anti-slop-ui-auditor/SKILL.md`
- Create: `.claude/rules/design-pipeline.md` (order, spec schemas, Shopify 5 steps, UX Planet diversity rules, banned phrases)
- Modify: `CLAUDE.md` (one "Design Pipeline" bullet pointing to the rule file)

- [ ] **Step 1:** Fetch both reference URLs (web-fetch agent). Extract the Shopify section names and principles, and the UX Planet style names that fit restaurant sites (e.g. Swiss/International, Editorial, Brutalism, Minimalism, Art Deco, Japandi, Retro…). Keep only styles the article actually lists.
- [ ] **Step 2:** Write each SKILL.md. Each has: frontmatter `name` + trigger `description`, then Inputs (previous spec), Checklist, Designer↔engineer rules (which tokens/fields in this repo it maps to: `THEMES`, block `variant`/`layout` values from Task 2), Output (the exact YAML shape), and Refuse-if conditions.
- [ ] **Step 3:** Verify: `ls .claude/skills/*/SKILL.md` lists 4 files, and each frontmatter `name` equals its folder name.
- [ ] **Step 4:** Commit `docs: add restaurant design pipeline skills`.

### Task 2: Structural variants on blocks

**Files:**
- Modify: `src/components/puck-blocks/Navbar.tsx`, `Footer.tsx`, `ShowcaseHero.tsx`, `Story.tsx`, `Gallery.tsx`
- Modify: `src/config/puck.config.tsx` (root wrapper gets `relative` for the overlay navbar)
- Create: `src/components/puck-blocks/variants.test.ts`

**Interfaces (Produces):**
- `NavbarProps += { variant?: "bar" | "minimal" | "centered" | "ribbon" | "overlay"; tagline?: string }`. `ribbon` shows `tagline` (hours/phone) in a primary strip above the bar. `overlay` = absolute and transparent over the first section, with light text.
- `FooterProps += { variant?: "simple" | "columns" | "wordmark"; brand?: string; address?: string }`. `wordmark` = oversized `brand`.
- `ShowcaseHeroProps.layout += "split" | "editorial"`. split = text left, first image right. editorial = oversized heading, small offset image, hairline rules.
- `StoryProps += { layout?: "split" | "overlap" | "quote" }`. overlap = full-width image with the text card overlapping its bottom edge. quote = large pull-quote of the first paragraph, no image.
- `GalleryProps.layout += "masonry" | "strip"`. masonry = CSS columns. strip = horizontal scroll-snap row (keyboard-scrollable, `tabIndex=0`, `aria-label`).
- Each block exports a pure `xxxVariant(props): <union>` that maps `undefined`/unknown to the old default. Renders switch on it.

- [ ] **Step 1: Failing test** `variants.test.ts`: `navbarVariant({})==="bar"`, `navbarVariant({variant:"nope"})==="bar"`, `footerVariant({})==="simple"`, `storyLayout({})==="split"`, `heroLayout({})==="centered"`, `galleryLayout({layout:"x"})==="grid"`. Also check that every variant value appears in its Puck `fields.*.options`.
- [ ] **Step 2:** `npx tsx src/components/puck-blocks/variants.test.ts` → FAIL (exports missing).
- [ ] **Step 3:** Implement the variants and add `select`/`radio` fields to each config.
- [ ] **Step 4:** The test passes. `themes.test.ts`, `Menu.test.ts`, `npx tsc --noEmit` and `npm run lint` are green.
- [ ] **Step 5:** Add the test command to the CLAUDE.md verification list. Update the components-astryx.md inventory. Commit `feat: structural variants for Navbar, Footer, ShowcaseHero, Story, Gallery`.

### Task 3: Run the pipeline on the 5 restaurants and re-compose them

**Files:**
- Modify: `prisma/restaurants/kit.ts` (`RestaurantSeed += showcase: { style: string; character: string; heroImage: string }`; `sitePages` keeps one nav/footer per site)
- Modify: `prisma/restaurants/{nordique,osteria,kuro,braise,marais}.ts`
- Modify: `src/components/puck-blocks/themes.ts` (only if the PaletteSpec/audit asks for a token change)
- Modify: `prisma/restaurants/restaurants.test.ts`, `src/components/puck-blocks/themes.test.ts`

Target assignment (from the LayoutSpec; order = `RESTAURANTS` order, no adjacent clones):

| Site | Navbar | Hero (home) | Footer | Signature |
|---|---|---|---|---|
| nordique | minimal | editorial | simple | Swiss/minimal, wide margins, Story `quote` |
| osteria | ribbon | split | columns | warm editorial, Gallery `masonry` |
| kuro | overlay | overlay | wordmark | dark night, Gallery `strip` |
| braise | bar | centered | columns | chunky bakery, ProductGrid first, Story `overlap` |
| marais | centered | overlay | wordmark | belle-époque, Menu `list` up top |

(The executor finalises cells from the actual LayoutSpec output. The test below enforces the rule, not these exact cells.)

- [ ] **Step 1: Failing tests** in `restaurants.test.ts`:
  - 5 distinct Navbar variants, one per site (the same within a site).
  - For each adjacent pair (i, i+1): different navbar variant, different home hero layout, different first-3 home block types.
  - Every `showcase` field is non-empty, and `heroImage` is in the Unsplash URL format.
  - No banned phrase (case-insensitive) in any string of any page.
  - An `overlay` navbar is only allowed when the page's next block is a `ShowcaseHero` with `layout: "overlay"`.
- [ ] **Step 2:** `themes.test.ts`: add WCAG contrast ≥ 4.5 for `foreground/background`, `primary-foreground/primary`, `muted-foreground/background`, `card-foreground/card` (small `contrast(hex, hex)` helper inside the test).
- [ ] **Step 3:** Run both → FAIL.
- [ ] **Step 4:** Run the 4 skills per site (BriefSpec → PaletteSpec → LayoutSpec). Rewrite the seed files and adjust tokens.
- [ ] **Step 5:** Both tests pass. `npm run seed:restaurants` succeeds. Commit `feat: structurally distinct restaurant demos`.

### Task 4: `/demo` read-only preview route

**Files:**
- Create: `src/app/demo/[site]/[[...slug]]/page.tsx`
- Create: `src/lib/demo.ts` + `src/lib/demo.test.ts`
- Modify: `src/components/puck-blocks/ContactForm.tsx` / `ContactFormFields.tsx` (optional `preview?: boolean` prop → disabled submit + note)

**Interfaces (Produces):**
- `demoSiteKey(r: RestaurantSeed): string` = domain without `.localhost` (e.g. `kuro-izakaya`).
- `findDemoPage(site: string, slug: string[] | undefined): { restaurant: RestaurantSeed; page: DemoPage } | null`
- `prefixDemoLinks<T>(value: T, base: string): T` deep-copies and rewrites string props whose key matches `/href$/i` and value starts with `/` (not `//`) to `base + value`. Keeps `#…`, `mailto:`, `tel:`, `http(s):`. Sets `preview: true` on ContactForm props.

- [ ] **Step 1: Failing test** `demo.test.ts`: `prefixDemoLinks({links:[{href:"/carte"}]}, "/demo/kuro-izakaya")` → `/demo/kuro-izakaya/carte`; `"/"` → `/demo/kuro-izakaya`; `"#reservation"`, `"mailto:a@b"`, `"https://x"` and `"//evil.com"` stay unchanged; `findDemoPage("nope", [])===null`; `findDemoPage("kuro-izakaya", ["carte"])?.page.slug==="/carte"`; `findDemoPage("kuro-izakaya", ["x"])===null`.
- [ ] **Step 2:** `npx tsx src/lib/demo.test.ts` → FAIL.
- [ ] **Step 3:** Implement `demo.ts`. The page builds `{ root: { props: { title, description, theme } }, content }` like the seed, renders `<Render>`, sets `generateStaticParams` for all 5×4 pages, metadata `title: { absolute }` + `robots: { index: false }`, and calls `notFound()` on null.
- [ ] **Step 4:** The test passes. tsc and lint are green. Add the test to the CLAUDE.md list. Document the route in `architecture.md` (why it's seed-data-only). Commit `feat: read-only /demo preview of restaurant templates`.

### Task 5: Landing showcase section

**Files:**
- Modify: `src/app/page.tsx` (new `#modeles` section after `#produit`, nav anchor, `LANDING_CONTENT.templates = { heading, tail, cta }`)

- [ ] **Step 1:** Map `RESTAURANTS` to cards: `showcase.heroImage` (`next/image` is not configured for Unsplash, so use `<img loading="lazy">` with alt), name, `showcase.style`, `showcase.character`, 4 swatches (`--background`, `--foreground`, `--primary`, `--muted` from `THEMES[r.theme]`, with an `aria-hidden` swatch row and the style in text), and a link to `/demo/<demoSiteKey>`. Grid: 1 column at 390 px, 2 at md, with the first card spanning 2 columns at lg (5 = 2+3 rows, no orphan).
- [ ] **Step 2:** tsc and lint are green. Commit `feat(landing): restaurant template showcase`.

### Task 6: Audit + verification

- [ ] **Step 1:** Run `anti-slop-ui-auditor` on all 20 demo pages plus the landing: Playwright at 390×844 and 1440×900 on `http://localhost:3100/demo/<site>/<slug>` and `http://kuro-izakaya.localhost:3100/` (host route). Check `document.documentElement.scrollWidth <= innerWidth`, that every `img` has `naturalWidth > 0`, and take screenshots. Fix any `block` findings, then re-run.
- [ ] **Step 2:** The full CLAUDE.md suite + `CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts` + `npx tsc --noEmit` + `npm run lint` all pass.
- [ ] **Step 3:** Update the docs (`components-astryx.md` inventory, `architecture.md` demo section + seed table, `design-pipeline.md` final assignments). Commit. Report the skill names/paths and remind about `/graphify` + `/clear`.
