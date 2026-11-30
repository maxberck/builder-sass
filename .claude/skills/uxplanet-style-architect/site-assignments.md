# Site assignments

Not auto-loaded. Who uses what is printed from the seed, so it cannot go stale:

```bash
npx tsx prisma/restaurants/assignments.ts            # all 65
npx tsx prisma/restaurants/assignments.ts kogut      # one site; read its neighbours too
```

What the seed cannot say:
- Cendre vs L'Atelier Nordique (both calm, Japanese-rooted): Nordique = bone paper, hairlines, air, light serif; Cendre = ash field, heavy soft serif, dark. Never converge them.
- izakaya uses ink text (`#140b09`) on vermilion `#e5533a`: on a near-black page no red reaches 4.5:1 against both the page and white text.
- Photos: unsplash.com search pages read in Playwright, each candidate seen on a contact sheet (Unsplash's internal search API is blocked in auto mode). `PHOTOS` in `kit.ts` holds reviewed photos no site uses yet: look there first. Rejected on sight 2026-11-30 (labels or wrong subject): `sojuStack`, `sojuShelf`, `cheeseWheels`, `ciderGlass`, `cheeseBoard`.
- References that gave structure: One Page Love (The Devonshire, Le Petit Bleu, Monte, Madie), open-design.ai restaurant cases (hours and last booking beside the action; one dish leads the menu; an asymmetric photo set), omoro.io `/styles` (names), `/ui` (surfaces move in bands, asymmetric splits, prose ≤ 65ch).
