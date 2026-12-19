---
paths:
  - "src/lib/{auth,authorization,totp,mfa,rate-limit,accounts,people,mail,password-reset}*"
  - "src/proxy.ts"
  - "src/app/{login,mfa,change-password,forgot-password,reset-password,admin/clients,dashboard/profil}/**"
  - "prisma/seed*.ts"
---

# Authentication & Admin Bootstrap Rules

Landing page design rules: `.claude/rules/landing.md` (loads with `src/app/page.tsx` and `src/components/landing/`).

## Bootstrap Admin Account
- Initial admin user (created/ensured via seed or first-run bootstrap):
  - Email: `BOOTSTRAP_ADMIN_EMAIL` (trimmed, lowercased). On an existing database keep the current admin's address: another one creates a second admin, and a client's address is refused by both seeds.
  - Initial password: `BOOTSTRAP_ADMIN_PASSWORD` (hashed with async `crypto.scrypt`, N=2^14 r=8 p=5 (OWASP option at 16 MiB per hash; N=2^17 would cost 128 MiB per concurrent login) + per-user random salt, stored as `scrypt$14$8$5$<salt>$<hash>`, never in plain text. Legacy `scrypt$<salt>$<hash>` rows (p=1) still verify and `loginAction` rehashes them on the next successful login (`needsRehash`). A stored hash shorter than 32 bytes never matches.)
  - Flag: `mustChangePassword: true` on initial creation; re-seeding never resets an existing account's password.
  - No credential in code: `prisma/seed.ts` (both vars) and `prisma/seed-restaurants.ts` (email only) read them through `prisma/seed-guard.ts`, which throws before any write when one is missing, and refuses the `.env.example` placeholder password. Guards tested in `restaurants.test.ts`; `boundaries.test.ts` fails on an email, password literal or literal fallback in those files.
- Forced password change flow:
  - When a user with `mustChangePassword === true` logs in, redirect them to `/change-password` and block access to `/admin`, `/dashboard`, and `/editor` until they set a new password (updating `passwordHash` and setting `mustChangePassword: false`).

## Session & Route Protection
- Use an HTTP-only, `SameSite=Lax`, signed session cookie, 7 days, `Secure` in production. `AUTH_SECRET` has a dev-only fallback (`shortcut:` comment); production refuses a missing, < 32-char or placeholder secret (`authSecretProblem`).
- Protect `/admin`, `/dashboard`, and `/editor` (plus their mutations/server actions). Keep `/_sites/[domain]` public for rendered client sites.
- `/login` (sign in + sign up) and logout via the `logoutAction` server action (`src/app/login/actions.ts`).
- `src/lib/auth.ts` holds Prisma-free helpers only (crypto, cookie encode/decode, validation) because `src/proxy.ts` imports it. The proxy's redirects are a fast cookie-only check, and its DB-backed 404 on site routes (`hidesSite`, `architecture.md`) only fixes the HTTP status; the real gate is server-side.
- DB-backed guards in `src/lib/authorization.ts`: `getCurrentSession()` (cookie + `User.sessionVersion` match, `role` / `mustChangePassword` re-read from the DB, deduped per request with React `cache`), `requireUser()` (redirects to `/login`, or `/change-password` while `mustChangePassword`), `requireAdmin()` (CLIENT -> `/dashboard`), `requireSiteAccess()` (see `architecture.md`). Pages, server actions and `/api` routes must use these, never `getSession()` directly.

## Server/Client Boundary
- `src/lib/{auth,authorization,prisma,rate-limit,contact-messages,site-admin,media-store,mail,password-reset}.ts` and `src/app/editor/[siteId]/pages.ts` start with `import "server-only"`: `next build` fails if a client component imports them. Scripts that import them run with `tsx --conditions=react-server` (the `server-only` package throws under the default condition): `auth.test.ts`, `rate-limit.test.ts`, `contact-messages.test.ts`, `site-admin.test.ts`, `media-store.test.ts`, `pages.test.ts`, `prisma/seed.ts` (via `prisma.config.ts`).
- `src/lib/boundaries.test.ts` walks the import graph from every `"use client"` file (stops at `"use server"` action modules) and fails on a server-only module, `@prisma/*` / generated client, `next/headers`, `node:*`, or any `process.env` other than `NEXT_PUBLIC_*` / `NODE_ENV`. It also checks the `.gitignore` secret patterns and that no secret file is tracked.
- Only `NEXT_PUBLIC_APP_DOMAIN` is public; `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `DNS_A_RECORD_IP`, `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_OUTBOX`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET` are server-only. `src/lib/order-storage.ts` (server-only, Supabase Storage via REST, `apikey` header, origin of `SUPABASE_URL` only) is also in the `tsx --conditions=react-server` list (`scripts/storage-check.ts`); `next.config.ts` can't import it, so it repeats the origin rule for the CSP `connect-src`.

## Security Headers & E2E Suite
- `next.config.ts` sends CSP (no `'unsafe-eval'` / `ws:` in production), HSTS (`max-age=63072000`, no `includeSubDomains`: client domains' other subdomains may lack TLS), `nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`. Asserted by `npx tsx src/lib/security-headers.test.ts`.
- Live security lifecycle (app running on :3100 with `MAIL_OUTBOX` set and no `RESEND_API_KEY`; the e2e reads the same file, env `MAIL_OUTBOX`, default `.mail-outbox.jsonl`): `npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts` (Chromium via the `playwright` dep). Covers signup validation (refusals shown in the page, naming the field, typed values kept, passwords never), signup → `/mfa/email` without session → mailed code → session + `device` cookie flags, trusted-device login without code (another browser gets one), forgot password (same page for an unknown address, link single use, old session and `device` cookie revoked, admin back on `/mfa/verify`), cookie flags, forged `next`, client 404s on other tenants/templates/missing sites (owner and admin 200), tampered server-action requests (retargeted siteId, reorder/insert/delete, `javascript:`/`data:`), an inline canvas edit with a `<script>` payload (stored and rendered as inert text), preview 404s, password-change revocation (a stale editor tab's save is redirected to `/login`, nothing written), headers. Deletes its `e2e-<run>` users, sites and rate-limit rows (including `reset:*`, `emailsend:*` and its challenges' `emailcode:*`, plus the loopback `signup:ip` / `login:ip` / `reset:ip` / `resetsubmit:ip` buckets, so back-to-back runs aren't throttled). After an auth, proxy or routing change, also run it on a production build, where HTTP statuses differ from dev. `next start` sets `NODE_ENV=production`, where `mailProblem` refuses the outbox (never weaken it), so: `npx next build`, then `NODE_ENV=test MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx next start -p 3199`, then `E2E_BASE=http://localhost:3199 MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts` (no `RESEND_API_KEY` needed; with `E2E_BASE` the action ids come from `.next/server`).
- `npm run seed:restaurants` refuses `NODE_ENV=production` (it overwrites every demo page) unless run with `-- --confirm-production` (`prisma/seed-guard.ts`, tested in `restaurants.test.ts`).
- `catalog.test.ts` statically checks the first line of every action: `await requireAdmin();` (admin/scraper; clients may bind it to `const session =`), `await requireSiteAccess(siteId);` (editor/domains/proposition; editor and proposition may bind it to `const access =`), `const session = await requireUser();` (profile). Binding with a plain identifier keeps semgrep's `server-action-guard-first` matching (`const $S = await …`).

## Admin MFA (TOTP)
- Every `ADMIN` needs TOTP: `getCurrentSession()` returns `null` for an admin without `totpEnabledAt`, so no session exists before enrollment. `loginAction` clears any `session` cookie and, after the password check, sets `mfa_challenge` (signed over `"mfa." + body` with the session key, TTL 300 s `verify` / 900 s `enroll`; DB `mfaChallengeHash` = SHA-256 of a 32-byte nonce) and redirects to `/mfa/verify` or `/mfa/setup`. Only the challenge passes the proxy's `/mfa` gate; actions start with `requireMfaChallenge(...)`.
- `/mfa/verify` accepts a TOTP code or a backup code (10 codes, `XXXX-XXXX-XXXX-XXXX`, stored as SHA-256 of the normalised code, each single use). TOTP: 20-byte secret, SHA-1, 6 digits, 30 s, window ±1, `totpLastStep` refuses replays. Success issues the session.
- `/mfa/setup`: every `issueChallenge("enroll")` writes a fresh `totpPendingEnc` with the nonce, so a password holder can't keep the secret the admin later scans (a concurrent login makes the admin rescan). The QR is drawn server-side (`uqr`), the secret is never in a client bundle. Confirming sets `totpEnabledAt`, issues the session and shows the codes once; the re-render renders no secret.
- Secrets are AES-256-GCM (`v1.<iv>.<tag>.<ct>`, AAD = user id) under `MFA_ENCRYPTION_KEY` (base64, exactly 32 bytes, read lazily, required in every environment; `.env.example` holds an undecodable placeholder). Tests that touch MFA or create admins need it in the environment: `mfa.test.ts`, `site-admin.test.ts` and the `security` / `catalog` / `dashboards` e2e (`e2e/mfa-fixture.ts` `enrolledAdmin()` enrolls a real admin, no bypass). Missing or invalid key: `loginAction` logs it and sends admins to `/login?error=config` (`mfaKeyProblem`).
- Attempts go through `mfaChecks` (table below); over the limit on verify clears the challenge, on enroll redirects to `/login?error=rate`.
- Recovery (lost device and codes, or a 2nd factor locked by `mfa:uid-day`): `npm run mfa:reset -- <email>` with DB access (admins only) clears the MFA columns and the `mfa:uid` / `mfa:uid-day` buckets and bumps `sessionVersion`; the next login re-enrolls. After a lockout, also change the password: it is compromised.
- Deploy order: `npx prisma db push`, set `MFA_ENCRYPTION_KEY` (`openssl rand -base64 32`), then deploy: without the key no admin signs in. Existing admin cookies die at deploy; each admin enrolls at the next login.

## Client E-mail Code (`/mfa/email`) and Trusted Device
- Clients (never admins: TOTP above) prove the address with a 6-digit code (`crypto.randomInt`), stored as SHA-256 of `nonce:code` in `User.emailCodeHash`; challenge `purpose: "email"`, TTL 600 s (`startEmailChallenge` / `acceptEmailCode` in `src/lib/mfa.ts`). Signup and every client login without a valid `device` cookie get it; no session before the code.
- `/mfa/email` (`verifyEmailCodeAction`, `resendEmailCodeAction`): success spends code and challenge in one update, sets `emailVerifiedAt` if empty, issues the session and, if « Se souvenir de cet appareil » (checked by default) is on, the `device` cookie. « Renvoyer un code » issues a new challenge (`emailsend:uid`). Mails go out in `after()`.
- Dead challenge: `requireMfaChallenge("email")` passes any signed, unexpired `email` cookie and returns `user: null` when `checkChallenge` refuses it (a signup decoy, or a real challenge superseded by a newer login in another tab: accepted trade-off, it no longer bounces to `/login`). The page renders identically (it never shows the address: « …à votre adresse e-mail »); verify runs the same `mfaChecks` and `acceptEmailCode` on the cookie's `uid` (a decoy touches only its own buckets) and always ends on `?error=code` (or the same `/login?error=rate`, clearing only the cookie); resend counts `emailsend:<cookie uid>` and answers `?sent=1` / `?error=rate` without mail or DB write, but renews the cookie like a live resend (`startDecoyChallenge(next, { uid, sv })`: same uid and sv, new nonce, fresh 600 s; its `updateMany` adds `mfaChallengeHash: "-"`, which matches no row, so a superseded challenge's real owner is never written). A missing or invalid cookie still goes to `/login`. In the superseded-tab case, the right code can spend the challenge and set `emailVerifiedAt` without opening a session: harmless, the code was mailed to that account's address.
- `device` cookie (`DEVICE_COOKIE`, `src/lib/auth.ts`): `{ uid, sv, exp }` signed over `"device." + body` with the session key, 30 days, `HttpOnly`, `SameSite=Lax`, `Secure` in production. `loginAction` skips the code only when its `uid` and `sv` match the user: any `sessionVersion` bump (password change or reset, e-mail or role change) voids it. `logoutAction` leaves it (remembered ≠ signed in).

## Forgot Password (`/forgot-password`, `/reset-password`)
- Public; the proxy redirects a live session away from both. Login form links to it.
- `forgotPasswordAction`: `resetChecks` first, then always `redirect("/forgot-password?sent=1")` (« Si un compte existe… »); lookup, token write and mail run in `after()`, so neither answer nor delay reveals an account. Unknown address: nothing written, nothing sent.
- Token: 32 random bytes base64url in `/reset-password?token=…` (base URL from `NEXT_PUBLIC_APP_DOMAIN`, never `Host`), stored as SHA-256 in `resetTokenHash`, `resetExpiresAt` +30 min; a new request overwrites the previous link (`src/lib/password-reset.ts`).
- `resetPasswordAction` (`ResetForm` keeps the token in a hidden field, never in a redirect URL): `resetSubmitChecks`, password ×2 (min 10), then one `updateMany` on `resetTokenHash = h AND resetExpiresAt > now` that clears the token, sets the hash, `mustChangePassword: false`, bumps `sessionVersion`, sets `emailVerifiedAt`. `count === 0` → `/reset-password?error=invalid`; success → `/login?reset=1`, no session (the e-mail code or the admin TOTP still follows). Every password change also clears a pending token (`passwordChange`), and so does an admin e-mail change (`updateUser`). A client's successful reset also deletes its `mfa:uid` / `mfa:uid-day` buckets (a password holder may have burnt them); never an admin's (TOTP brute-force ceiling).

## Mail (`src/lib/mail.ts`)
- `sendMail` posts to Resend with `fetch` (`RESEND_API_KEY`, sender `MAIL_FROM`, 8 s timeout); logs never carry the address (domain only). Outside production without a key it appends JSON lines `{ to, subject, text }` to `MAIL_OUTBOX`, else logs to the console. In production a missing key or sender is a config error (`mailProblem`): nothing is sent.
- Deploy order: `npx prisma db push`, `db-lockdown.ts` + `--check`, verify the sending domain in Resend (SPF/DKIM at the registrar), set `RESEND_API_KEY` and `MAIL_FROM`, then deploy. Existing clients get a code at their next login.

## Session Revocation
- The cookie payload carries `sv` = `User.sessionVersion` at issue time. `getCurrentSession()` rejects any cookie whose `sv` differs (also rejects deleted users and legacy cookies without `sv`).
- `changePasswordAction` increments `sessionVersion` and re-issues the current tab's cookie: every other session for that user dies immediately. A password reset increments it too (no cookie issued). To revoke a user's access, increment their `sessionVersion`; it also voids their `device` cookies.
- `logoutAction` only clears the local cookie (it does not sign out other devices).

## Redirect & Enumeration Hardening
- `safeNext()` accepts only same-origin relative paths: must start with `/`, no ASCII control characters or backslashes (browsers strip tab/CR/LF, so `/\t/evil.com` would become `//evil.com`), and must resolve to the same origin.
- `loginAction` runs scrypt against `dummyHash()` (one per process, current parameters) for unknown emails so response time doesn't reveal which accounts exist. Legacy rows answer faster until rehashed (`shortcut:` in `auth.ts`).

## Rate Limiting (`src/lib/rate-limit.ts`, `RateLimit` model)
- Fixed-window counter, one atomic Postgres `INSERT ... ON CONFLICT DO UPDATE ... RETURNING` (no read-then-write race). Keys are `<scope>:<sha256(value)>`: raw emails and IPs are never stored.
- `allow(checks)` counts every check (no short-circuit). Limits are checked before any scrypt work.
- The tight login bucket is per (email, IP) so an attacker cannot lock a known account (e.g. the seeded admin) out for its owner; the loose per-email ceiling still caps distributed password spraying.
| Action | Keys and limits |
|--------|-----------------|
| `loginAction` (`loginChecks`) | `login:email-ip` 10 / 15 min, `login:email` 100 / 15 min, `login:ip` 30 / 15 min |
| `signupAction` (`signupChecks`) | `signup:email` 3 / 1 h, `signup:ip` 5 / 1 h |
| `changePasswordAction` (`rateKey` inline) | `pwchange:uid` 5 / 15 min |
| `/mfa` verify, enroll and e-mail code (`mfaChecks`) | `mfa:uid-ip` 5 / 15 min (key `uid\|ip` or `-`), `mfa:uid` 20 / 15 min, `mfa:uid-day` 50 / 24 h; per uid, so `mfa:uid-ip` also caps e-mail code tries across resends |
| e-mail code, per challenge (`emailCodeKey` in `acceptEmailCode`) | `emailcode:nonce` 5 / 10 min |
| Code e-mails: « Renvoyer un code » and every client login that sends one (`emailSendChecks`; over the limit login redirects `?error=rate`) | `emailsend:uid` 5 / 1 h |
| `forgotPasswordAction` (`resetChecks`, before any lookup) | `reset:email` 3 / 1 h, `reset:ip` 10 / 1 h (over the limit: same answer, nothing sent) |
| `resetPasswordAction` (`resetSubmitChecks`) | `resetsubmit:ip` 10 / 15 min |
| `POST /api/contact` (`contactChecks`) | see `demo-and-contact.md` |
| `POST /api/media` (`mediaChecks`, `storeMedia` in `media-store.ts`, after the site check, before reading the file; a `mustChangePassword` session gets 401, 2026-12-16) | `media:uid` 30 / 1 h, `media:site-day` 200 / 24 h |
| contact notification e-mails (`notifyChecks`) | `notify:site-day` 50 / 24 h (`demo-and-contact.md`) |
- Throttled auth actions redirect with `?error=rate` (contact answers 429) and show the generic French message: "Trop de tentatives. Réessayez dans quelques minutes."
- `clientIp()` takes the last `x-forwarded-for` hop (then `x-real-ip`), 2026-12-16: the one the edge proxy appended (nginx, Cloudflare) or wrote alone (Vercel); earlier hops are the client's. Next only sets the header when absent (`??=`), so `next start` without a proxy trusts the client. Email/uid keys still hold if the IP is spoofed. `null` when neither header exists: IP-only buckets are skipped (never one shared global bucket). Tested in `rate-limit.test.ts`.
- Deploy order: run `npx prisma db push` (no migrations folder) before deploying code that reads `sessionVersion` / `RateLimit`, otherwise every protected page and login returns 500.
- Expired rows are reused on the next hit but never swept (`shortcut:` comment in code).

## Account Creation Paths
Self-signup and clones create `role: "CLIENT"`; an `ADMIN` comes from the seed or from an admin on `/admin/clients` (create or promote: no session until TOTP enrollment at the next login, `adminNeedsMfa`).
| Path | Who | Password | `mustChangePassword` |
|------|-----|----------|----------------------|
| `/login?mode=signup` (`signupAction`, profile via `parseProfile`: first/last name and restaurant required) | Public visitor | Chosen by user, typed twice, min 10 chars; a refusal comes back in the page (`SignupForm`, `useActionState`) with `parseProfile`'s message and the typed values, never the passwords | `false`; `emailVerifiedAt: null`, no session: e-mail challenge → `/mfa/email`, then `/dashboard` (or safe `next`) |
| `/admin/clients` (`createUserAction` → `createUser`, role CLIENT or ADMIN, names) | Admin | Temporary, min 10 chars | `true`; forced change on first login (a client passes the e-mail code first; an admin enrolls TOTP after) |
| `/admin/sites` (`cloneSiteForClientAction`, owner « new ») | Admin | Temporary, min 10 chars | `true`; same transaction as the clone |
- Account edits (`/admin/clients/[userId]`, `updateUser` in `src/lib/accounts.ts`): a role or e-mail change bumps `sessionVersion`; an admin e-mail change resets `emailVerifiedAt`; a demotion to CLIENT clears the MFA columns and is refused for oneself, for the last enrolled admin and for an owner of templates (`canDemote`). Clients edit only their own profile, never the e-mail (`/dashboard/profil`, `profileAction` writes `session.uid`).
- Email is trimmed, lowercased and regex-checked. The admin forms say « Un compte existe déjà avec cette adresse » on a duplicate (`P2002`). Public signup never reveals one (decided 2026-12-19): after the same checks, a taken address gets the same `clearSession` + `email` challenge cookie + redirect to `/mfa/email` as a new one, through `startDecoyChallenge` (`src/lib/mfa.ts`: random `uid` that matches no user, `sv: 0`, an `updateMany` matching no row to keep the timing close); the existing row is never written. After the response, `warnSignupAttemptLater` mails the owner « Quelqu’un a tenté de créer un compte avec votre adresse… » (only link: `appUrl("/login")`; errors logged without the address). The new-address code mail also goes out in `after()` (`startEmailChallenge`), so neither path waits on Resend. Tested in `mfa.test.ts` and the security e2e (same action response, cookie names and `/mfa/email` HTML for both).
- `/change-password` requires the current password and a new one of min 10 chars, different from the current one.
- Signup, login, the e-mail code and password reset are rate limited (see Rate Limiting). Minimum password length is `MIN_PASSWORD = 10` everywhere (`credentialsError`, `passwordError` in `auth.ts`).
