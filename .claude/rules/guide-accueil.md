---
paths:
  - "src/lib/trial.ts"
  - "src/app/dashboard/guide-actions.ts"
  - "src/app/dashboard/actions.ts"
  - "src/app/dashboard/TrialCard.tsx"
  - "src/app/editor/[siteId]/useGuide.ts"
  - "src/app/editor/[siteId]/styles.ts"
  - "src/components/admin/StyleGrants.tsx"
  - "src/lib/style-*.ts"
  - "src/lib/featured-styles.ts"
  - "src/lib/guide.ts"
  - "src/app/essai/**"
  - "src/app/admin/styles/**"
  - "src/components/app/Guide*"
  - "src/components/app/TrialPicker.tsx"
  - "e2e/guide.e2e.ts"
---

# Guide d'accueil (project C, 2026-12-19)

Spec: `docs/superpowers/specs/2026-12-19-guide-accueil-design.md`. UI pointers (trial card, editor banner): `dashboards.md`; save gate: `editor-permissions.md`.

## Trial site
- `Site.isTrial`: a client with no real site gets one clone of a featured demo (`ensureTrial` on `/dashboard`, `replaceTrial` from `/essai?modele=<clé>`), both through `trialFor` (`src/lib/trial.ts`): one transaction under a `FOR UPDATE` lock on the `User` row, null when the user owns a real site, a failed clone rolls back so the old trial survives. Models outside `FEATURED_DEMO_IDS` fall back to the first one.
- `trialOf(siteId)` is the guard: media upload, domains, shareable previews, proposals and `assignableOwner` refuse a trial; nothing is ever published on a domain. `setOrderStatus` deletes the client's trials in the same transaction as `DELIVERED` (`orders.md`).

## Allowed styles (clients only; admins see everything)
- `allowedStyles(siteId, uid)` (`src/lib/style-access.ts`, server-only) = `FEATURED_STYLE_KEYS` (styles of the five public demos, `featured-styles.ts`) + `DEFAULT_STYLE_KEYS` (every block's default, its first option; `default-style-keys.json`, regenerated with `UPDATE_DEFAULTS=1` by `styles.test.ts`: the editor always offers it and writes it explicitly) + the keys already in the site's stored or delivered pages + `StyleGrant` rows (`userId` null = all clients; admin UI `/admin/styles`, `actions.ts`). Key = `type.prop.value` over `variant` / `layout` / `tone` and the root `theme` / `motion` (`src/lib/style-keys.ts`, pure, imported by the editor bundle).
- Two gates, same set: the editor hides the rest (`restrictStyles` in `src/app/editor/[siteId]/styles.ts`; a block's default style is always kept, and the server accepts it through `DEFAULT_STYLE_KEYS`) and `savePage` rejects a save carrying a forbidden key (`firstForbidden`, « Ce style n'est pas disponible. »), so a hand-made request fails too.
- Known limit: the editor JS bundle still contains the code of every style (one Puck config); the gate hides and refuses, it does not keep the code from the browser.

## Public demos and hosts
- Only the five featured demos are public (`/demo/<site>`); `/demos` is gone. `*.localhost` hosts are refused in production (`isValidHost` / `servesDomain` in `src/lib/hosts.ts`, also `/_sites` and `submitContact`); the seeded template domains stay for dev and e2e: design audits (`style-measures`, `similarity`, the anti-slop skill) load hidden demos at `http://<key>.localhost:3100/<path>`, never `/demo/<key>`.

## Guide
- `User.guideStep` (null = never started, 0..9 = current, `GUIDE_DONE` 10 = finished or left). Steps, copy and bubble placement are pure (`src/lib/guide.ts`, `guide.test.ts`); `guide-actions` persist the step (`clampStep`). `GuideBubble` + `useGuide` draw it on the dashboard and in the editor; Escape leaves it everywhere; a style applied fires `guideApplied()` (`GUIDE_APPLIED`).
- Live: `npx tsx --conditions=react-server --env-file=.env e2e/guide.e2e.ts` (app on :3100).

## Checks
- `trial.test.ts` (in `verify:db`), `style-keys.test.ts`, `featured-styles.test.ts`, `guide.test.ts`, `boundaries.test.ts` (the editor bundle never imports `@/lib/demo` nor server-only modules).
- `e2e/responsive.e2e.ts` public-page section needs the Next dev indicator off in `next dev` (its badge covers the page); turn it off temporarily, never commit it.
