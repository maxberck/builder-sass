# Authentication, Admin Bootstrap & Anti-AI-Slop Landing Rules

## Bootstrap Admin Account
- Initial admin user (created/ensured via seed or first-run bootstrap):
  - Email: `maxence@ipn.be`
  - Initial password: `password` (hashed with `scrypt` / `crypto.scryptSync` + per-user random salt, never stored in plain text)
  - Flag: `mustChangePassword: true` on initial creation.
- Forced password change flow:
  - When a user with `mustChangePassword === true` logs in, redirect them to `/change-password` and block access to `/admin`, `/dashboard`, and `/editor` until they set a new password (updating `passwordHash` and setting `mustChangePassword: false`).

## Session & Route Protection
- Use an HTTP-only, `SameSite=Lax`, signed session cookie (`AUTH_SECRET` from env with a safe dev fallback only if needed, clearly marked with `shortcut:`).
- Protect `/admin`, `/dashboard`, and `/editor` (plus their mutations/server actions). Keep `/_sites/[domain]` public for rendered client sites.
- `/login` (sign in + sign up) and logout via the `logoutAction` server action (`src/app/login/actions.ts`).
- `src/lib/auth.ts` holds Prisma-free helpers only (crypto, cookie encode/decode, validation) because `src/proxy.ts` imports it. The proxy redirect is a fast cookie-only check; the real gate is server-side.
- DB-backed guards in `src/lib/authorization.ts`: `getCurrentSession()` (cookie + `User.sessionVersion` match, `role` / `mustChangePassword` re-read from the DB, deduped per request with React `cache`), `requireUser()` (redirects to `/login`, or `/change-password` while `mustChangePassword`), `requireAdmin()` (CLIENT -> `/dashboard`), `requireSiteAccess()` (see `architecture.md`). Pages, server actions and `/api` routes must use these, never `getSession()` directly.

## Session Revocation
- The cookie payload carries `sv` = `User.sessionVersion` at issue time. `getCurrentSession()` rejects any cookie whose `sv` differs (also rejects deleted users and legacy cookies without `sv`).
- `changePasswordAction` increments `sessionVersion` and re-issues the current tab's cookie: every other session for that user dies immediately. To revoke a user's access, increment their `sessionVersion`.
- `logoutAction` only clears the local cookie (it does not sign out other devices).

## Redirect & Enumeration Hardening
- `safeNext()` accepts only same-origin relative paths: must start with `/`, no ASCII control characters or backslashes (browsers strip tab/CR/LF, so `/\t/evil.com` would become `//evil.com`), and must resolve to the same origin.
- `loginAction` runs scrypt against `DUMMY_HASH` for unknown emails so response time doesn't reveal which accounts exist.

## Rate Limiting (`src/lib/rate-limit.ts`, `RateLimit` model)
- Fixed-window counter, one atomic Postgres `INSERT ... ON CONFLICT DO UPDATE ... RETURNING` (no read-then-write race). Keys are `<scope>:<sha256(value)>`: raw emails and IPs are never stored.
- `allow(checks)` counts every check (no short-circuit). Limits are checked before any scrypt work.
- The tight login bucket is per (email, IP) so an attacker cannot lock a known account (e.g. the seeded admin) out for its owner; the loose per-email ceiling still caps distributed password spraying.
| Action | Keys and limits |
|--------|-----------------|
| `loginAction` (`loginChecks`) | `login:email-ip` 10 / 15 min, `login:email` 100 / 15 min, `login:ip` 30 / 15 min |
| `signupAction` (`signupChecks`) | `signup:email` 3 / 1 h, `signup:ip` 5 / 1 h |
| `changePasswordAction` | `pwchange:uid` 5 / 15 min |
- Throttled requests redirect with `?error=rate` and show the generic French message: "Trop de tentatives. Réessayez dans quelques minutes."
- `clientIp()` trusts the first `x-forwarded-for` hop (then `x-real-ip`): only sound behind a proxy that overwrites these headers (Vercel, a reverse proxy). Email/uid keys still hold if the IP is spoofed. It returns `null` when neither header exists, and IP-only buckets are then skipped (never one shared global bucket).
- Deploy order: run `npx prisma db push` (no migrations folder) before deploying code that reads `sessionVersion` / `RateLimit`, otherwise every protected page and login returns 500.
- Expired rows are reused on the next hit but never swept (`shortcut:` comment in code).

## Account Creation Paths
Both create `role: "CLIENT"`; `ADMIN` is only ever created by the seed.
| Path | Who | Password | `mustChangePassword` |
|------|-----|----------|----------------------|
| `/login?mode=signup` (`signupAction`) | Public visitor | Chosen by user, min 8 chars | `false`; session issued, redirect to `/dashboard` (or safe `next`) |
| `/admin/clients` (`createClientAction`) | Admin | Temporary, min 8 chars | `true`; forced change on first login |
- Email is trimmed, lowercased and regex-checked. Duplicates (unique constraint `P2002`) return a generic "cannot create an account with this address" message.
- `/change-password` requires the current password and a new one of min 10 chars, different from the current one.
- Signup and login are rate limited (see Rate Limiting). No email verification yet.

## Anti-AI-Slop Landing Page (`src/app/page.tsx`)
- Design like a serious European B2B SaaS product, NOT generic AI templates:
  - Avoid cliché neon/purple-to-pink gradients, floating glassmorphism blobs, 3D robot/abstract renders, and empty filler metrics.
  - Use restrained editorial typography, clear visual hierarchy, high-contrast surfaces, and concrete domain copy (custom domains without subdomains, controlled Puck drag-and-drop editing, reusable imported blocks, B2B lead prospecting).
  - Leverage `design:design-system`, `design:ux-copy`, and `design:accessibility-review` skills before finalizing.

## Visual Direction Reference (`https://kovalseo.com/`)
- Inspect `https://kovalseo.com/` with Playwright MCP to capture its layout rhythm, section cadence, typography scale, palette, spacing, and card/CTA patterns.
- Reinterpret that aesthetic into a clean, distinctive SaaS homepage in `src/app/page.tsx` (do NOT copy KovalSEO trademarks, logos, or verbatim copy):
  - Adapt all copy, features, pricing/offerings, and social proof placeholders to our website-builder SaaS (independent custom domains without subdomains, controlled client drag-and-drop editor, reusable block library, B2B prospecting).
  - Mark any temporary business info (company name, metrics, testimonials, contact details) clearly in a single config object at the top of `src/app/page.tsx` (e.g., `LANDING_CONTENT`) so the user can swap in real data later in 2 minutes.
- Run `design:design-system`, `design:ux-copy`, `design:design-critique`, and `design:accessibility-review` to eliminate any AI-slop patterns and verify contrast/responsiveness.

## Landing Motion (`src/components/landing/motion.tsx`)
- Accent color: `--accent-cobalt: #002eff` in `src/app/globals.css` (use the token, not the hex).
- `Reveal` / `RevealItem` (scroll-in), `StickyHeader`, `Raster` (fixed dot raster behind the page with a mouse-following lens, fine pointers only), `ScrollRail` (section progress rail with cobalt hairline), `ArrivingFooter`.
- `PixelDisplayText`: display text drawn on a DPR-aware canvas as a pixel grid; pixels near the pointer are pushed away and tinted cobalt. Glyphs are sampled from a hidden DOM copy (CSS controls layout); an `sr-only` heading carries the text, and the plain copy shows on touch, with reduced motion, and before JS. `decorative` drops the heading.
