# Self-hosted critical fonts: follow-up task

Status: not started. Scope of the first pass: the two fonts every app page preloads. The 111 theme fonts stay on `next/font/google`.

**Why.** `next build` downloads all 113 `next/font/google` families in `src/app/layout.tsx` from Google. Measured 2026-11-30: with `.next` deleted, one build failed with 535 errors (Google connections timed out, hundreds of `.woff2` requested at once); the retry, with what Turbopack had already cached, passed. Offline, a cold build always fails. Two builds of the same commit can ship different font files. At runtime the files are already self-hosted (CSP `font-src 'self'`): this is a build problem only. The repo has no CI config yet.

| Step | Change | Proof |
|---|---|---|
| 1 | Add the Latin variable `.woff2` of Instrument Sans and JetBrains Mono, with their OFL licences, in `src/app/fonts/` | `file src/app/fonts/*.woff2` |
| 2 | In `layout.tsx`, replace the `sans` and `mono` calls with `localFont({ src, variable, weight: "<min> <max>", display: "swap" })` from `next/font/local`. Keep `--font-instrument` and `--font-jetbrains` (`globals.css` and `themes.ts` read them) | `npx tsc --noEmit`, `npm run build`, screenshots of `/`, `/login`, `/dashboard` before and after |
| 3 | When CI is added: cache the Turbopack / font cache under `.next` keyed on `package-lock.json` + `layout.tsx`, and let the build job reach `fonts.googleapis.com` and `fonts.gstatic.com` | a second CI run on the same commit |
| 4 | Only if builds must run fully offline: move the theme fonts too, in batches of ~20 (about 110 families, several with italics). Generate the calls with a script, keep every `--font-*` name and `preload: false` | `themes.test.ts`, then `npm run build` with the network off and `.next` deleted |

**Limits.** Steps 1-3 do not make the build offline-capable: one remaining `next/font/google` call is enough to need the network. `localFont` adjusts its fallback from the file's own metrics, so the Big Shoulders workaround (`adjustFontFallback: false` + `fallback`: Turbopack 16.4 warns unless `fallback` is set) goes away once that family moves.
