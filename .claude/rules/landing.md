---
paths:
  - "src/app/page.tsx"
  - "src/app/demos/page.tsx"
  - "src/components/landing/**"
---

# SaaS Landing Page Rules

## Anti-AI-Slop Landing Page (`src/app/page.tsx`)
- Design like a serious European B2B SaaS product, NOT generic AI templates:
  - Avoid cliché neon/purple-to-pink gradients, floating glassmorphism blobs, 3D robot/abstract renders, and empty filler metrics.
  - Use restrained editorial typography, clear visual hierarchy, high-contrast surfaces, and concrete domain copy (custom domains without subdomains, content editing with a locked section order (never « glisser-déposer »: `editor-permissions.md`), reusable imported blocks, B2B lead prospecting).
  - Leverage `design:design-system`, `design:ux-copy`, and `design:accessibility-review` skills before finalizing.

## Visual Direction Reference (`https://kovalseo.com/`)
- Inspect `https://kovalseo.com/` with Playwright MCP to capture its layout rhythm, section cadence, typography scale, palette, spacing, and card/CTA patterns.
- Reinterpret that aesthetic into a clean, distinctive SaaS homepage in `src/app/page.tsx` (do NOT copy KovalSEO trademarks, logos, or verbatim copy):
  - Adapt all copy, features, pricing/offerings, and social proof placeholders to our website-builder SaaS (independent custom domains without subdomains, locked-layout client editor, reusable block library, B2B prospecting).
  - Mark any temporary business info (company name, metrics, testimonials, contact details) clearly in a single config object at the top of `src/app/page.tsx` (`LANDING_CONTENT`; only `BRAND` lives in `src/components/landing/ui.tsx`, shared with `/demos` and the dashboards; client components import that file, so seed data and themes stay in `DemoCard.tsx`) so the user can swap in real data later in 2 minutes.
- Run `design:design-system`, `design:ux-copy`, `design:design-critique`, and `design:accessibility-review` to eliminate any AI-slop patterns and verify contrast/responsiveness.

## Landing Motion (`src/components/landing/motion.tsx`)
- Accent color: `--accent-cobalt: #002eff` in `src/app/globals.css` (use the token, not the hex).
- `Reveal` / `RevealItem` (scroll-in), `StickyHeader`, `Raster` (fixed dot raster behind the page with a mouse-following lens, fine pointers only), `ScrollRail` (section progress rail with cobalt hairline), `ArrivingFooter`.
- `PixelDisplayText`: display text drawn on a DPR-aware canvas as a pixel grid; pixels near the pointer are pushed away and tinted cobalt. Glyphs are sampled from a hidden DOM copy (CSS controls layout); an `sr-only` heading carries the text, and the plain copy shows on touch, with reduced motion, and before JS. `decorative` drops the heading.
