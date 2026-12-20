---
paths:
  - "src/components/app/**"
  - "src/components/ui/**"
  - "src/app/dashboard/**"
  - "src/app/admin/**"
  - "src/app/login/**"
  - "src/app/mfa/**"
  - "src/app/change-password/**"
  - "next.config.ts"
  - "e2e/dashboards.e2e.ts"
---

# Dashboards

Split from `architecture.md` (routing, models, site access stay there).

## Dashboards (`src/components/app/`, 2026-11-30)
- Landing views come from `homePath(role)` (`src/lib/auth.ts`): admins land on the catalog (`/admin/sites`), clients on `/dashboard`. Used after login, after a password change and by the logo. `/admin` has no page: the proxy answers it (a real 307, after its cookie gates; tested in `auth.test.ts`). `/dashboard` sends an admin to the catalog from the page, never from the proxy: the cookie's role can be stale and `requireAdmin()` sends a demoted admin back to `/dashboard` (loop).
- `AppShell` is the frame of every dashboard page (logo, container, cobalt h1 + mono tail, per-role dock, site links). `Dock.tsx` (framer-motion springs, no growth with reduced motion or touch) is a column on the left from `md`, a labelled bottom bar below, and the editor's bottom dock. It is not a guard: each page calls `requireUser` / `requireAdmin` / `requireSiteAccess` and passes `session.role`.
- Visual system (2026-12-01, admin and client alike, editor bar and auth pages included): `src/components/ui/pills.ts`, not the landing's square `wipe` controls. Grey canvas (`bg-muted`; `AppShell` and `AuthShell` darken `--muted-foreground` so secondary text keeps 4.5:1 on it), white bento `card`s (28 px radius, soft shadow, `cardTitle`), full-radius controls (`pillPrimary` / `pillOutline` / `pillSecondary` / `pillAccent` (« Publier ») / `pillLink` / `pillFilter`), `segments` + `segmentState` for one choice out of a few (`aria-current="page"` or `aria-pressed`), `microPill` / `Badge` for read-only tags and statuses (a cobalt dot = active or verified). Sans everywhere, sentence case; mono only for DNS values; h1 in foreground with a grey tail. Cobalt: current dock item, status dots, Publier, « Appliquer » and the selection frame. `components/ui/*` (button, badge, input 12 px radius, table = a card) carry the look; tables stack below `md`, nothing scrolls sideways.
- Live check (app on :3100): `npx tsx --conditions=react-server --env-file=.env e2e/dashboards.e2e.ts` (every admin, client and auth page at 1440 / 375 / 320 px: no console error, no sideways scroll, full-radius controls, site images and who may see them; `SHOTS=<folder>` for screenshots).
- Site images (2026-12-01): a card shows the site itself, not a photo from it. `SitePreview` (`src/components/app/`; catalog and client cards) fetches `/dashboard/sites/[siteId]/apercu` (home page as stored, `requireSiteAccess`, never cached) when the card nears the screen, drops its scripts and draws it at 1280 px, scaled to its box, in a `sandbox="allow-same-origin"` `srcDoc` frame: no script, pointer or focus. Same exposure as the shareable previews, minus scripts. No home page, no access or a failed fetch: « Aperçu indisponible ». Don't point an `<iframe src>` at a page instead: each blocked script logs a console error, and the dev tools badge shows in every card.
- Hydration warnings naming classes that are no longer in the source = stale dev chunks, not an SSR branch: Turbopack dev chunk names are stable, and Back / a restored tab skipped revalidation, so old JS ran against a fresh document. `next.config.ts` sends `Cache-Control: no-store` on `/_next/static/chunks/*` in dev only (`security-headers.test.ts` checks production); Next prints a one-line warning about it at startup. A tab opened before that change needs one hard reload.
- Trial site (project C, 2026-12-19): a client with no real site gets `ensureTrial` on `/dashboard` (a failed clone only shows a notice) and sees `TrialCard` (« Site d'essai — rien n'est mis en ligne », « Ouvrir l'éditeur », `TrialPicker`), no domains or messages link. `/essai?modele=<clé>` (a page, not a route handler: the login's `next` is a client-side navigation) calls `replaceTrial` then `/dashboard`; « Essayer ce modèle » sits beside « Commander ce modèle » (`OrderButton`). In the editor (`trial` prop from `requireSiteAccess`, the five models computed by the page: the editor bundle never imports `@/lib/demo`, `boundaries.test.ts`), the bar says « Site d’essai — rien n’est mis en ligne » with « Essayer un autre modèle », the dock drops domaines / messages, and a photo click shows « Dans votre vrai site, cliquez sur une photo pour la remplacer » instead of the upload panel. `replaceTrialAction` (`dashboard/actions.ts`) is CLIENT-only. Live: with the worktree, Turbopack needs `turbopack.root` set to the parent repo (temporary, never commit) because the Tailwind loader exists only there.
- Admin styles (project C, 2026-12-19): the admin dock has « styles » (`/admin/styles`, `requireAdmin`): unlock a style for all clients or one (`StyleGrant`), see `guide-accueil.md`. The guide bubble (`GuideBubble`) shows on `/dashboard` and in the editor.
