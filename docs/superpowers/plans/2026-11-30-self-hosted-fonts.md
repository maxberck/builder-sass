# Self-hosted critical fonts: follow-up task

Status: done 2026-11-30 (steps 1, 2 and 4 in one pass, all 113 families; step 3 not needed, CI downloads no font). Differences from the steps below, each measured against the `next/font/google` build:
- Latin alone was not enough: demos use Vietnamese, Polish, Turkish, romaji and kanji. Every subset is kept, same bytes (1 849 `@font-face`, 1 809 files), the non-Latin ones in `src/app/fonts/extended.css`.
- `localFont`'s own fallback metrics are not used (from the Latin slice, Syncopate got `size-adjust: 6%`): the previous values are in `extended.css`. Big Shoulders keeps its explicit `Impact` fallback.
- Proof: cold `next build` with all non-local network denied (`sandbox-exec`).

**Why.** `next build` downloads all 113 `next/font/google` families in `src/app/layout.tsx` from Google. Measured 2026-11-30: with `.next` deleted, one build failed with 535 errors (Google connections timed out, hundreds of `.woff2` requested at once); the retry, with what Turbopack had already cached, passed. Offline, a cold build always fails. Two builds of the same commit can ship different font files. At runtime the files are already self-hosted (CSP `font-src 'self'`): this is a build problem only. The repo has no CI config yet.

| Step | Change | Proof |
|---|---|---|
| 1 | Add the Latin variable `.woff2` of Instrument Sans and JetBrains Mono, with their OFL licences, in `src/app/fonts/` | `file src/app/fonts/*.woff2` |
| 2 | In `layout.tsx`, replace the `sans` and `mono` calls with `localFont({ src, variable, weight: "<min> <max>", display: "swap" })` from `next/font/local`. Keep `--font-instrument` and `--font-jetbrains` (`globals.css` and `themes.ts` read them) | `npx tsc --noEmit`, `npm run build`, screenshots of `/`, `/login`, `/dashboard` before and after |
| 3 | When CI is added: cache the Turbopack / font cache under `.next` keyed on `package-lock.json` + `layout.tsx`, and let the build job reach `fonts.googleapis.com` and `fonts.gstatic.com` | a second CI run on the same commit |
| 4 | Only if builds must run fully offline: move the theme fonts too, in batches of ~20 (about 110 families, several with italics). Generate the calls with a script, keep every `--font-*` name and `preload: false` | `themes.test.ts`, then `npm run build` with the network off and `.next` deleted |
