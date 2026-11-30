# Demo distinctness: plan

**Spec:** `docs/superpowers/specs/2026-11-30-demo-distinctness-design.md`. Status: executed 2026-11-30.

| Task | Files | Proof |
|---|---|---|
| Reveal window, ornaments switch | `globals.css`, `motion.ts`, `puck.config.tsx`, `demo.ts`, `seed-restaurants.ts` | `variants.test.ts` (reveal window, ornaments), mid-scroll void probe (auditor §5) |
| Static rows, 0-blur shadows, reserved ratios | `Gallery.tsx`, `Zine.tsx`, `Vitrine.tsx`, `Spread.tsx`, `ShowcaseHero.tsx`, `HeroLayouts.tsx`, `SplitScene.tsx` (`GalleryReel.tsx` deleted) | `variants.test.ts` gate, `signatures.test.ts` (`stripSpan` fills every row) |
| Photo-led menus | `Menu.tsx` (`lead`, `gazette`, ruled rows) | `signatures.test.ts` |
| New geometries | `Navbar.tsx`, `HeroLayouts66.tsx`, `Contact66.tsx`, `Footer66.tsx`, `Features.tsx`, `Story.tsx`, `Dossier.tsx` | `variants.test.ts`, `signatures.test.ts`, `editing.test.ts` |
| Waves 1-3 | `prisma/restaurants/*.ts`, `themes.ts`, `tags.ts` | `restaurants.test.ts`, `themes.test.ts` |
| Docs and skills | `.claude/rules`, `.claude/skills` | fresh-agent runs before and after (RED / GREEN) |

Adding sites later: follow `.claude/rules/design-pipeline.md`; a new batch raises the caps in `restaurants.test.ts` first.
