# Restaurant Design Pipeline (anti-slop)

Four project skills in `.claude/skills/`, run **in this order**. Each one outputs a fenced YAML spec that the next one requires; a missing key sends the work back one step.

| # | Skill (file) | Output | Owns |
|---|---|---|---|
| 1 | `restaurant-brief-strategist` (`.claude/skills/restaurant-brief-strategist/SKILL.md`) | `BriefSpec` | positioning, service facts, real French menu + prices, page purposes, voice, banned phrases |
| 2 | `brand-color-typography-director` (`.claude/skills/brand-color-typography-director/SKILL.md`) | `PaletteSpec` | `THEMES` preset tokens, font pairing, radius, WCAG ratios |
| 3 | `uxplanet-style-architect` (`.claude/skills/uxplanet-style-architect/SKILL.md`) | `LayoutSpec` | named UX Planet style, block variants, section cadence, root `motion` preset (reveal + hover), no-clone rule, landing `showcase` copy |
| 4 | `anti-slop-ui-auditor` (`.claude/skills/anti-slop-ui-auditor/SKILL.md`) | `AuditVerdict` | automated gates + Playwright at 390×844 / 1440×900, hover + reduced-motion, editor edit/drag check; `block` stops approval |

No client restaurant site is done until all four specs exist and the `AuditVerdict` is `pass` with every `checks` entry run.

## Color & typography steps (Shopify, "palette de couleurs pour site web")
1. Définir votre identité de marque — 3-5 adjectives, emotions, sector codes followed or broken on purpose.
2. Choisir une couleur principale — color psychology (warm = dynamic, cool = calm); `--primary` sourced from something real in the place.
3. Sélectionner des couleurs secondaires — "une ou deux" max, named relationship (complémentaires, analogues, triadiques, complémentaires divisées, monochromatique).
4. Déterminer la couleur d'arrière-plan — neutral tinted paper, or deep non-black for night venues; content first.
5. Choisir la couleur de la typographie — one body color, contrast ≥ 4.5:1 (enforced by `themes.test.ts`).

## Style diversity rules (UX Planet, "50 Design Styles Every Designer Should Know")
- Each site names one style from the article (current: Japandi, Farmhouse / Cottagecore, Tenebrism, Neo-Brutalism, Art Deco).
- Structure comes from block variants only (`Navbar.variant`, `Footer.variant`, `ShowcaseHero.layout`, `Story.layout`, `Gallery.layout`, `Menu.layout`, `tone`); see the variant list in `components-astryx.md`.
- No-consecutive-clone (in `RESTAURANTS` order): adjacent sites differ in navbar variant, home hero, footer variant and first-3 home blocks; all 5 navbar variants distinct. Enforced by `prisma/restaurants/restaurants.test.ts`.
- Motion: one root `motion` preset per site (`calm` / `warm` / `dramatic` / `brutal` / `deco`), CSS-only, hover via `motion-card` / `motion-media` / `motion-cta`; the 5 demos use 5 distinct values (test-enforced).
- Editor usability: every seeded prop and array-item key must be a Puck field (`restaurants.test.ts`); a gap is fixed in the block, not in the test.
- Banned copy phrases live in the brief skill and in `BANNED` in `restaurants.test.ts` (change both together).

## Current assignments
| Site (`RESTAURANTS` order) | Style | Navbar | Home hero | Footer | Motion |
|---|---|---|---|---|---|
| L'Atelier Nordique | Japandi (#11) | minimal | editorial (+ Story `quote`) | simple | calm |
| Osteria Vecchia | Farmhouse / Cottagecore (#15) | ribbon | split | columns | warm |
| Kuro Izakaya | Tenebrism (#30) | overlay (every page opens on an overlay hero) | overlay | wordmark | dramatic |
| Braise & Levain | Neo-Brutalism (#50) | bar | centered (+ Story `overlap`) | columns | brutal |
| Maison Marais | Art Deco (#17) | centered | overlay | wordmark | deco |

Palette note: izakaya uses ink text (`#140b09`) on vermilion `#e5533a`; on a near-black page no red reaches 4.5:1 against both the page and white text.

## Last audit (2026-11-22, `anti-slop-ui-auditor`)
```yaml
AuditVerdict:
  scope: [l-atelier-nordique, osteria-vecchia, kuro-izakaya, braise-et-levain, maison-marais, landing]
  viewports: [390x844, 1440x900, 844x390, 390x600]
  checks: [gates, rendered, motion, reduced-motion, editor]
  status: pass
  findings:
    - { severity: fixed, where: "maison-marais / osteria-vecchia 844x390", rule: motion, fix: "first block after the navbar no longer reveals (loaded at 88% opacity on short screens)" }
    - { severity: fixed, where: "braise-et-levain ProductGrid", rule: motion, fix: "hard shadow moved from the surfaceless card to the bordered image tile" }
    - { severity: fixed, where: "/demo/*", rule: editor, fix: "instant = false: Next 16 dev error on every /demo navigation" }
    - { severity: minor, where: "/editor (all sites)", rule: editor, fix: "deferred: a content block can be dropped above the locked Navbar (drag permission is per block, not per slot)" }
    - { severity: minor, where: "pages opening with Story/Menu/ContactForm", rule: broken-flow, fix: "deferred: no h1 (blocks use h2)" }
```
- Gates: the 13 CLAUDE.md commands + `CHECK_IMAGES=1` (71 images 200), `tsc`, lint: green.
- Rendered: 20 `/demo` pages + landing + `kuro-izakaya.localhost` at 390 and 1440: no overflow, no broken image, alt everywhere, no section stuck below `opacity: 1`. Landing `#modeles` unchanged.
- Motion: hover computed styles match each preset (calm scale, warm lift, dramatic light + glow, brutal hard shadow, deco center rule); no overflow on hover. Reduced motion: 0 animated sections, CTAs static.
- Editor (admin, all 5 sites, `/carte`): `data-editing` set, 0 animated/faded sections, 0 console errors. Kuro: dish name and Menu heading edits show in the preview, a Menu block drags and undoes (nothing published).
