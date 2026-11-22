# Restaurant signatures — design

## Intent
The 5 demo restaurants (`prisma/restaurants/`) share the same block shapes and differ mostly in color and variant picks. Kuro and Maison Marais even open on the same `ShowcaseHero:overlay`. Goal: each site gets an unmistakable spatial silhouette, one signature centerpiece and lived-in French copy, while staying 100% editable in Puck and reusing one shared block library (that library is what the SaaS landing sells).

## Goals
- **Lock 1 — zero repeated openings:** the home block right after the Navbar (`type:layout`) is unique across all 5 sites (not only adjacent ones).
- **Lock 2 — one signature per site:** `RestaurantSeed.signature` names a `type:layout` (or `type`) that appears on that site and on no other site.
- **Lock 3 — silhouettes** as pitched below, checked side-by-side in Playwright.
- French copy rewritten: producers, seasons, service habits, specific dishes; no AI clichés (`BANNED` list grows).
- One Page Love + UX Planet + Shopify lessons written into the 4 pipeline skills and `.claude/rules/design-pipeline.md`.
- Repo hygiene: `.gitignore` audit, `.env.example`.

## Non-goals / anti-goals
- No redesign of `src/app/page.tsx`. Only copy change: `templates.tail` "mêmes blocs." → "même bibliothèque.". `#modeles` cards already read `RESTAURANTS[].showcase`.
- No per-restaurant one-off components (approach C rejected): every new block/layout is generic and insertable by clients.
- No JS animation, no per-block keyframes except the Manifesto ticker (CSS, paused under reduced motion), no layout shift, no horizontal overflow at 390px.
- Failure even if it "works": two openings that read alike in a thumbnail; a signature that is a card grid with a different border.

## Approaches
- **A (chosen):** 4 new reusable blocks + 5 new layouts on existing blocks, each designed around one site's soul.
- B: only new layouts on existing blocks — rejected, keeps the lookalike block shapes.
- C: bespoke component per restaurant — rejected, breaks the shared library.

## Silhouettes & new pieces

| Site | Opening (home block 1) | Signature |
|---|---|---|
| L'Atelier Nordique (Japandi, calm) | `ShowcaseHero:editorial`, reworked: asymmetric, photo full-bleed on the right ⅔ at `lg`, one light oversized line hanging in left whitespace, hairlines. Mobile: photo first, then text. | **`Courses`** (new, category Restaurant): tasting menu as a vertical timeline — numbered courses on a hairline rail, alternating sides at `lg`, each with `name`, `note` (tasting), `producer`, `origin`. Single column on mobile. |
| Osteria Vecchia (Cottagecore, warm) | `ShowcaseHero:board` (new layout): photo on one side, "ardoise du jour" on the other — the menu *is* the opening. Board lines come from a new optional `board` array (`name`, `price`), chalk-dark surface on theme tokens. | `Gallery:notebook` (new layout): editorial kitchen notebook — mixed print sizes (span classes driven by index pattern: large / small / tall / wide), slight rotations (±1–2°), and interleaved **handwritten-style notes** (market list, recipe scraps) from a new optional per-image `note` field rendered as paper slips in the `site-heading` font, asymmetric gutters. Captions under each print. |
| Kuro Izakaya (Tenebrism, dramatic) | `ShowcaseHero:spotlight` (new layout): near-black field, one small lit photo off-center, name set vertically (`writing-mode: vertical-rl` at `sm+`, horizontal on mobile), deep negative space. | **`SplitScene`** (new, category Features): `position: sticky` atmosphere photo on one side while the other side scrolls through titled steps (`items`: `title`, `body`) — counter seats, sake, booking. Not sticky on mobile (photo first). |
| Braise & Levain (Neo-Brutalism, brutal) | **`Manifesto`** (new, category Hero): huge stacked words across full width (`lines` array), sub line, CTA, optional ticker (`ticker` array) — CSS marquee duplicated `aria-hidden`, static wrapped list under `prefers-reduced-motion`, `overflow-hidden` container. | `Menu:ticket` (new layout): printed counter sheet — monospace, thick rules, perforated edge (CSS radial-gradient mask), big tabular prices, section as "SORTIE DU FOUR 7H" style headers. Same `MenuItem` data, so dishes stay editable. |
| Maison Marais (Art Deco, deco) | `ShowcaseHero:poster` (new layout): symmetric framed poster inside a double page border, photo in an arch (`rounded-t-full`), fan ornaments in CSS (no images), centered small-caps badge. | **`Bento`** (new, category Features): "Une journée à la brasserie" — **asymmetric hierarchy**: tile 1 is the dominant anchor (spans 2 cols × 2 rows at `lg`, photo + long text), others are contrasting smaller tiles (one tall, one wide, one text-only inverse). Each tile: `time`, `title`, `body`, `dish`, `image?`. Pattern fixed by index; mobile = stacked, anchor first. |

Navbar/footer variants stay as today (all 5 distinct). Kuro's other pages keep `ShowcaseHero:overlay`; the overlay-navbar test rule widens to `overlay | spotlight`.

Section cadence (One Page Love takeaways): story before menu on home; a second CTA before the footer; one "local flavour" module per site (Osteria: market notes, Braise: oven times, Marais: hours of the day, Kuro: counter seats, Nordique: producers).

## Block contract (all new pieces)
- Own file in `src/components/puck-blocks/`, exports component + `ComponentConfig`, registered in `puck.config.tsx` (`Components`, `components`, category). Client-insertable.
- Serializable props, every seeded key a Puck field (existing editor test), safe `defaultProps`, new optional props default to old render (`pickVariant` for new layouts, added to `variants.test.ts`).
- Theme tokens only (`bg-background`, `text-primary`, `rounded-[var(--radius)]`, `site-heading`), `tone` field where it makes sense.
- Hover via `motion-card` / `motion-media` / `motion-cta` only; reveal comes from the root `motion`.
- `<img>` with alt, fixed aspect ratios (no CLS), `min-w-0` / `break-words` against 390px overflow.

## Tests (`prisma/restaurants/restaurants.test.ts`)
- Lock 1: `new Set(homeOpening).size === 5` where opening = `type:layout` of `home[1]`.
- Lock 2: each `r.signature` appears in that site's pages; the 5 signatures are distinct; no other site uses it.
- Overlay navbar rule accepts `spotlight`. `BANNED` extended (also in brief skill).
- Existing gates unchanged (no-consecutive-clone, editor fields, motions, featured gallery).

## Copy
Rewrite home/carte/histoire/contact text for all 5 via `restaurant-brief-strategist` voice rules: named producers (fictional but plausible, marked `.example` emails stay), seasons, prices in €, service facts, concrete sensory detail; tasting notes for Nordique, market notes for Osteria, oven times for Braise, counter etiquette for Kuro, daily rhythm for Marais.

## Docs & skills
- `uxplanet-style-architect`: signature + unique-opening requirement, notebook/bento asymmetry rules, OPL lessons.
- `anti-slop-ui-auditor`: side-by-side openings screenshot check, signature check, ticker reduced-motion check.
- `restaurant-brief-strategist`: local-flavour module, story-before-menu, extended banned list.
- `brand-color-typography-director`: display + mono pairing allowed (OPL), board/ticket surfaces contrast.
- Rules: `design-pipeline.md` table (+ opening & signature columns), `components-astryx.md` inventory, `demo-and-contact.md` untouched unless seed shape changes.
- `last-audit.md` replaced after the audit.

## Hygiene
- `.gitignore`: keep `.env*`, add `!.env.example`; add `/test-results`, `/playwright-report`, `/blob-report`, `/playwright/.cache`, `*.log`, `.cache/`, `.eslintcache`, `/tmp`.
- `.env.example`: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_DOMAIN`, `AUTH_SECRET` with placeholders + one-line comments.

## Verification
Re-seed, full test list from `CLAUDE.md`, `tsc`, lint; Playwright at 390×844 and 1440×900 on all 5 homes + signature sections, hover, `prefers-reduced-motion`, Puck editor edit/drag on a new block; One Page Love live sites visited for reference before building.

## Builder's calls (mine, correctable)
- Exact notebook/bento span patterns, ticker speed, ornament shapes.
- Fictional producer names and new Unsplash ids (HEAD-checked with `CHECK_IMAGES=1`).
- `signature` stored as a string on `RestaurantSeed` (not shown on the landing).
