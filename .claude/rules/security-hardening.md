---
paths:
- "src/app/**/actions.ts"
- "src/app/api/**"
- "src/proxy.ts"
- "src/lib/**"
- "next.config.ts"
- ".semgrep/**"
- ".gitleaks.toml"
- "trivy.yaml"
---

# Security Hardening & Scanners (2026-12-02 audit)

## Before calling a change done
- Server action (`"use server"` file): first statement `await requireAdmin()` / `requireSiteAccess(siteId)` / `requireUser()` / `getCurrentSession()` / `requireMfaChallenge(...)` (`/mfa` actions). Semgrep `server-action-guard-first` and `catalog.test.ts` fail otherwise; only `src/app/login/actions.ts`, `src/app/forgot-password/actions.ts` and `src/app/reset-password/actions.ts` are public (rate limit first).
- Route handler (`/api`, skipped by the proxy matcher): checks the session and role itself (`getCurrentSession()`), never the proxy.
- Proxy rewrite: only `isValidHost()` hosts reach `/_sites/<host>` (`architecture.md`). Anything the proxy decides is a status fix, never the guard.
- `"use cache"`: no cookie, session or secret inside, nor in a `cacheTag`. Every write that changes what a cached key serves calls `updateTag` (publish: `savePageAction`; domains: `refreshDomain`).
- Server-side `fetch` of a computed URL: only through `fetchHtml` (`src/lib/scraper.ts`: public IPs only, every redirect hop). Semgrep `server-fetch-dynamic-url` warns.
- SQL: tagged `$queryRaw` only (`*Unsafe` fails semgrep). Raw HTML: never (`dangerouslySetInnerHTML` fails semgrep).
- Passwords: `hashPassword` / `verifyPassword` / `needsRehash` in `src/lib/auth.ts` only (`auth-and-landing.md`).
- Site-scoped write (`Page`, `CustomDomain`, `ContactMessage`, `Media`, `SiteProposal`): the `where` names the site (`{ id, siteId }` with `updateMany`/`deleteMany`, `siteId_slug`, `siteId`), never `{ id }` alone (semgrep `site-child-write-by-id`, 2026-12-16). A `siteId` read from a body (`POST /api/media`) is checked with `canAccessSite`, never trusted.
- New site-scoped action or route: add it to the forged-call step of `e2e/security.e2e.ts` (B replays A's ids through the action id read from `server-reference-manifest.json`, with a control on B's own site so a refusal proves the guard) and assert nothing was written (2026-12-16).
- Links and images in page JSON: allow-list by prop key (`unsafeUrl`, `editor-permissions.md`), on save and on render (`safeUrls`). A future JSON-LD or `<script>` needs a serializer that escapes `<` (`\u003c`); `dangerouslySetInnerHTML` stays banned, so it goes through review.
- Database: app, seeds and scripts connect with verified TLS whatever the URL says (`pgConfig`, `src/lib/db-tls.ts`; 2026-12-16 measured: without `sslmode`, pg talked to the Supabase pooler in clear). A new `PrismaPg` must use `pgConfig`. `scripts/db-tls-check.ts` proves it (exit 1 if a connection without the CA is accepted).

## Scanners (`npm run security`, CI `.github/workflows/security.yml`)
- `security:secrets`: `gitleaks git` with `.gitleaks.toml` (default rules + allowlists for `.next/`, `graphify-out/`, `node_modules/` and the `change-me` placeholders of `.env.example`). Pre-commit hook `.githooks/pre-commit` (`core.hooksPath`, set by `npm install`) scans staged changes and refuses the commit when gitleaks is missing. `gitleaks dir .` also flags the local `.env` (real secret, gitignored): expected, never allowlist it.
- `security:scan`: `semgrep --test` on `.semgrep/rules.yaml` against the annotated fixture `.semgrep/rules.tsx`, then the project rules + `p/nextjs`, `p/react`, `p/owasp-top-ten` with `--error`, then `scripts/nosemgrep-check.mjs`. Never `--config auto`: it needs metrics, which send project data to Semgrep.
- `security:deps`: `trivy fs --config trivy.yaml` (HIGH/CRITICAL fail) with `.trivyignore.yaml`, then `npm audit --omit=dev --audit-level=critical` (npm audit has no exception list).
- Never run `npm audit fix --force`: its fixes for effect and uuid are downgrades (prisma 6, puck 0.13).

## Triage and exceptions (anti false positives)
- Every finding is triaged true or false positive with `file:line` and the fact that decides it, in the PR or the commit message.
- A false positive is silenced at the narrowest scope: `// nosemgrep: <rule-id> -- <reason>` on the line (bare `nosemgrep`, which silences every rule, fails `security:scan`); a trivy exception needs a `statement` and an `expired_at` at most 6 months out; a gitleaks allowlist needs `condition = "AND"` (path + regex) or a generated path. Never allowlist application code (`src/`, `prisma/`, `e2e/`): fix it, or rotate the secret and add its fingerprint to `.gitleaksignore`.
- A new semgrep rule ships with `ruleid:` and `ok:` cases in `.semgrep/rules.tsx` and must report 0 findings on the codebase, or each finding fixed.

## Claude Code guardrails
- `.claude/settings.json`: `permissions.deny` on `Read`/`Edit` of `.env`, `.env.local`, `.env.*.local`, `.env.production`. `.env.example` stays readable.
- `.claude/hooks/guard-bash.sh` (PreToolUse Bash): blocks shell reads of real env files (`--env-file=.env` stays allowed: the test commands need it) and `git push --force`, `reset --hard`, `clean -f`, `checkout/restore .`, `branch -D`, `--no-verify`. To check it, pipe a payload: `jq -n --arg c 'cat .env' '{tool_input:{command:$c}}' | .claude/hooks/guard-bash.sh`.

## Accepted risks (not fixed, see the audit)
- CSP `'unsafe-inline'` scripts (`next.config.ts`), admin enrollment on the password alone (whoever holds an unenrolled admin's password enrolls their own device; ends at enrollment), a password holder can block the admin's 2nd factor for up to 24 h (`mfa:uid-day`; `npm run mfa:reset -- <email>` restores access, and the password must then be changed: it is compromised), DNS rebinding window in `fetchHtml`. Production public pages answer `200` (prerendered shell) before `notFound()` for unknown domains or pages: a status issue, not a leak.
- No per-tenant Postgres RLS: the app connects as `postgres` (BYPASSRLS), so isolation is `requireSiteAccess` + the composed `where` (semgrep) + the forged-call e2e. Decision pending (2026-12-16): dedicated role without BYPASSRLS + `set_config('app.site_id', ..., true)` per transaction.
- `clientIp` takes the last `x-forwarded-for` hop (2026-12-16): right behind exactly one proxy that appends or overwrites it (Vercel, nginx, Cloudflare to Node). `next start` exposed directly lets a client pick its IP buckets (email/uid/site buckets still hold); hosting decision pending.
- Prisma CLI (`db push`, `migrate`, schema engine on `DIRECT_URL`) encrypts without checking the certificate on macOS: `sslaccept=strict` is refused there (pooler leaf valid 5 years, no EKU: Security.framework rules, 2026-12-17). Supabase accepts clear connections until "Enforce SSL" is on (dashboard).
- HSTS without `preload` / `includeSubDomains` (one header for the app and client domains): adding them for the app domain only needs a `has: host` rule in `next.config.ts` and every app subdomain on TLS; decision pending.
- No CAPTCHA on public forms (honeypot + buckets only); Turnstile proposed, not added (2026-12-16).
