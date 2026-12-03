# Admin MFA TOTP (Lot 5) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every `ADMIN` login needs a TOTP (RFC 6238) or a backup code before any `session` cookie exists; unenrolled admins are forced through enrollment.

**Architecture:** Pure crypto in `src/lib/totp.ts`; a signed, short-lived, single-use `mfa_challenge` cookie (`src/lib/auth.ts`) backed by a hash on `User`; DB operations in `src/lib/mfa.ts`; the existing DB guards (`getCurrentSession`, `hidesSite`) refuse an admin without `totpEnabledAt`; new `/mfa/setup` and `/mfa/verify` pages guarded by `requireMfaChallenge`.

**Tech Stack:** Next 16.4 (server actions, `cookies()`), Prisma 7 / Postgres, `node:crypto`, `uqr` (zero-dependency QR matrix), `tsx` assert tests, Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-12-02-admin-mfa-totp-design.md`

## Global Constraints

- TOTP: 20-byte secret, base32 without padding, HMAC-SHA1, 6 digits, 30 s step, window `step-1..step+1`, `timingSafeEqual`.
- Encryption: AES-256-GCM, 12-byte IV, 16-byte tag, AAD = user id, blob `v1.<iv>.<tag>.<ct>` (base64url).
- `MFA_ENCRYPTION_KEY`: base64 decoding to exactly 32 bytes, else throw (every environment, read lazily).
- Challenge: cookie `mfa_challenge`, signed over `"mfa." + body` with the session HMAC key, TTL 300 s (`verify`) / 900 s (`enroll`), DB `mfaChallengeHash` = SHA-256 hex of a 32-byte nonce.
- Attempts: `mfaChecks(uid, ip)` = `[rateKey("mfa:uid-ip", `${uid}|${ip ?? "-"}`), 5, 900]` (always present, like `login:email-ip`) + `mfa:uid` 20 / 900 s + `mfa:uid-day` 50 / 86 400 s, via `allow()`.
- Backup codes: 10 codes, 16 base32 chars shown `XXXX-XXXX-XXXX-XXXX`, stored as SHA-256 hex of the normalised code (uppercase, no `-` / spaces).
- Repo rules: `server-only` on server modules; first statement of every server action is a listed guard; tagged `$queryRaw` only; no `dangerouslySetInnerHTML`; `redirect()` outside `try/catch`; `cookies().set/.delete` only in server actions; French UI, sentence case, `pills.ts` / `AuthShell`.
- No `git commit` without the user's explicit go-ahead: the "Commit" steps below are checkpoints to propose, not to run.
- Never read `.env`; tests take secrets through `--env-file=.env`.

## Review Focus

1. **The clock is off by more than 30 s on the admin's phone.** Expected: rejected with the generic "Code invalide" message (no hint about time). Pinned in Task 1 (`±2` steps rejected).
2. **The admin types the backup code in lowercase, with or without dashes or spaces.** Expected: accepted once. Pinned in Task 1 (`hashBackupCode` normalisation) and Task 4 (consumption).
3. **The admin reloads `/mfa/setup` or logs in again in another tab mid-enrollment.** Expected: the same QR (pending secret reused) and the first tab's code still confirms. Pinned in Task 4.
4. **A `session` cookie from before the deploy (unenrolled admin) or a client promoted to `ADMIN` in DB.** Expected: `/admin/*` and `/editor/*` redirect to `/login`, never 200 or 404. Pinned in Task 5.
5. **The challenge token pasted as the `session` cookie (or the reverse).** Expected: refused on both sides (domain separation). Pinned in Task 3.

---

### Task 1: Pure TOTP / crypto module

**Files:**
- Create: `src/lib/totp.ts`
- Test: `src/lib/totp.test.ts`

**Interfaces:**
- Produces:
  - `base32Encode(buf: Buffer): string`, `base32Decode(s: string): Buffer` (throws on non-alphabet chars)
  - `hotp(key: Buffer, counter: number, digits?: number): string` (default 6)
  - `totpStep(nowMs: number): number`
  - `matchTotp(secretB32: string, code: string, nowMs: number): number | null` (accepted step)
  - `newTotpSecret(): string` (base32 of 20 random bytes)
  - `otpauthUri(secretB32: string, email: string): string` (issuer `Mon Builder`)
  - `mfaKey(env: Record<string, string | undefined>): Buffer`
  - `encryptSecret(plain: string, uid: string, key: Buffer): string`, `decryptSecret(blob: string, uid: string, key: Buffer): string` (throws on tamper / wrong uid / wrong key / bad format)
  - `newBackupCodes(): string[]`, `hashBackupCode(input: string): string`

- [ ] **Step 1: Write the failing tests** (`import "server-only"` is at the top of `totp.ts`, so run with `--conditions=react-server`)

```ts
// RFC 4648 §10
assert.equal(base32Encode(Buffer.from("foobar")), "MZXW6YTBOI");
assert.deepEqual(base32Decode("MZXW6YTBOI"), Buffer.from("foobar"));
assert.throws(() => base32Decode("MZXW6YTB0I")); // '0' not in the alphabet
// RFC 4226 Appendix D (secret "12345678901234567890")
const k = Buffer.from("12345678901234567890");
assert.deepEqual([0, 1, 2, 9].map((c) => hotp(k, c)), ["755224", "287082", "359152", "520489"]);
// RFC 6238 Appendix B, SHA1, 8 digits
for (const [t, code] of [[59, "94287082"], [1111111109, "07081804"], [1111111111, "14050471"], [1234567890, "89005924"], [2000000000, "69279037"], [20000000000, "65353130"]] as const)
  assert.equal(hotp(k, totpStep(t * 1000), 8), code, `t=${t}`);
// window ±1, not ±2; format
const s = base32Encode(k), now = 1111111111_000, step = totpStep(now);
for (const d of [-1, 0, 1]) assert.equal(matchTotp(s, hotp(k, step + d), now), step + d);
for (const d of [-2, 2]) assert.equal(matchTotp(s, hotp(k, step + d), now), null);
for (const bad of ["", "12345", "1234567", "12a456", " 123456"]) assert.equal(matchTotp(s, bad, now), null);
assert.equal(base32Decode(newTotpSecret()).length, 20);
assert.match(otpauthUri(s, "a@b.test"), /^otpauth:\/\/totp\/Mon%20Builder:a%40b\.test\?secret=[A-Z2-7]+&issuer=Mon%20Builder&algorithm=SHA1&digits=6&period=30$/);
// key
const key = randomBytes(32);
assert.throws(() => mfaKey({}), /MFA_ENCRYPTION_KEY/);
assert.throws(() => mfaKey({ MFA_ENCRYPTION_KEY: randomBytes(16).toString("base64") }));
assert.throws(() => mfaKey({ MFA_ENCRYPTION_KEY: "change-me-openssl-rand-base64-32" }));
assert.deepEqual(mfaKey({ MFA_ENCRYPTION_KEY: key.toString("base64") }), key);
// AES-GCM
const blob = encryptSecret(s, "u1", key);
assert.match(blob, /^v1\./);
assert.notEqual(blob, encryptSecret(s, "u1", key), "random IV");
assert.equal(decryptSecret(blob, "u1", key), s);
assert.throws(() => decryptSecret(blob, "u2", key), undefined, "AAD binds the user");
assert.throws(() => decryptSecret(blob, "u1", randomBytes(32)));
const parts = blob.split("."); parts[3] = Buffer.from("x").toString("base64url");
assert.throws(() => decryptSecret(parts.join("."), "u1", key), undefined, "tamper");
assert.throws(() => decryptSecret("garbage", "u1", key));
// backup codes
const codes = newBackupCodes();
assert.equal(codes.length, 10); assert.equal(new Set(codes).size, 10);
for (const c of codes) assert.match(c, /^[A-Z2-7]{4}(-[A-Z2-7]{4}){3}$/);
assert.equal(hashBackupCode(codes[0]), hashBackupCode(codes[0].toLowerCase().replaceAll("-", " ")));
assert.match(hashBackupCode(codes[0]), /^[0-9a-f]{64}$/);
console.log("totp ok");
```

- [ ] **Step 2: Run, expect FAIL** — `npx tsx --conditions=react-server src/lib/totp.test.ts` → module not found.
- [ ] **Step 3: Implement `src/lib/totp.ts`** — `createHmac("sha1")` with RFC 4226 dynamic truncation; `matchTotp` checks `^\d{6}$` first, then compares each of the 3 candidates with `timingSafeEqual` (all three computed, no early exit); `mfaKey` refuses anything whose `Buffer.from(v, "base64")` is not 32 bytes **or** whose re-encoding differs from the trimmed input (rejects placeholder text that happens to decode).
- [ ] **Step 4: Run, expect `totp ok`.**
- [ ] **Step 5: Checkpoint** — `feat(mfa): RFC 6238 TOTP, AES-256-GCM secret storage, backup codes`.

---

### Task 2: Schema, DB lockdown check, env placeholder, test fixture

**Files:**
- Modify: `prisma/schema.prisma` (model `User`), `.env.example`
- Create: `e2e/mfa-fixture.ts`

**Interfaces:**
- Consumes: Task 1 `newTotpSecret`, `encryptSecret`, `mfaKey`.
- Produces: `User` columns `totpSecretEnc String?`, `totpPendingEnc String?`, `totpEnabledAt DateTime?`, `totpLastStep Int?`, `mfaBackupCodes String[] @default([])`, `mfaChallengeHash String?`, `mfaChallengeExpiresAt DateTime?`; `enrolledAdmin(email: string, passwordHash = "x"): { data: Prisma.UserCreateInput; secret: string }` in `e2e/mfa-fixture.ts` (pre-generated `id: randomUUID()`, `role: "ADMIN"`, `mustChangePassword: false`, `passwordHash: "x"`, `totpSecretEnc` encrypted with that id, `totpEnabledAt: new Date()`).

- [ ] **Step 1:** Add the columns, each with a one-line `//` comment (see the spec table). `.env.example`, under Required: a comment (32 random bytes, `openssl rand -base64 32`, distinct from `AUTH_SECRET`, losing it forces `npm run mfa:reset` for every admin) and `MFA_ENCRYPTION_KEY="change-me-openssl-rand-base64-32"`.
- [ ] **Step 2:** Run `npx prisma db push`, then `npx prisma generate` if push did not. Expected: "Your database is now in sync".
- [ ] **Step 3: Lot 2 lockdown check** — `npx prisma db execute --stdin` with:
  `SELECT relrowsecurity FROM pg_class WHERE relname = 'User';` → `t`, and `SELECT count(*) FROM information_schema.column_privileges WHERE table_name = 'User' AND grantee IN ('anon','authenticated');` + the same on `role_table_grants` → `0`. If `db execute` prints no rows, run the same queries through a throwaway `tsx --env-file=.env` script using `prisma.$queryRaw` (delete it after).
- [ ] **Step 4:** Write `e2e/mfa-fixture.ts`. Run `npx tsc --noEmit` → clean.
- [ ] **Step 5: Checkpoint** — `feat(mfa): User MFA columns, key placeholder, enrolled-admin fixture`.

---

### Task 3: Challenge token, `adminNeedsMfa`, proxy

**Files:**
- Modify: `src/lib/auth.ts`, `src/proxy.ts`
- Test: `src/lib/auth.test.ts`

**Interfaces:**
- Produces (in `auth.ts`, still Prisma-free):
  - `MFA_COOKIE = "mfa_challenge"`
  - `type Challenge = { uid: string; sv: number; nonce: string; purpose: "verify" | "enroll"; next: string | null; exp: number }`
  - `encodeChallenge(c: Omit<Challenge, "exp">, now?: number): string`, `decodeChallenge(token: string | undefined, now?: number): Challenge | null`
  - `setChallengeCookie(c: Omit<Challenge, "exp">)`, `clearChallengeCookie()`, `getChallenge(): Promise<Challenge | null>` (cookie only; `await connection()` first, like `getSession`, since expiry reads `Date.now()`)
  - `adminNeedsMfa(u: { role: string; totpEnabledAt: Date | null }): boolean`
- Refactor: `sign(data)` takes the data as is; sessions sign `body`, challenges sign `"mfa." + body`.

- [ ] **Step 1: Failing tests in `auth.test.ts`**

```ts
const ch = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "verify", next: "/admin/clients" }, 0);
assert.equal(decodeChallenge(ch, 299_000)?.purpose, "verify");
assert.equal(decodeChallenge(ch, 301_000), null, "verify TTL 300 s");
const en = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "enroll", next: null }, 0);
assert.ok(decodeChallenge(en, 899_000)); assert.equal(decodeChallenge(en, 901_000), null, "enroll TTL 900 s");
// proxy tokens use the real clock (the proxy decodes with Date.now())
const enNow = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "enroll", next: null });
assert.equal(decodeSession(ch), null, "a challenge is never a session");
assert.equal(decodeChallenge(encodeSession({ uid: "u1", role: "ADMIN", mcp: false, sv: 0 })), null, "a session is never a challenge");
assert.ok(adminNeedsMfa({ role: "ADMIN", totpEnabledAt: null }));
assert.ok(!adminNeedsMfa({ role: "ADMIN", totpEnabledAt: new Date() }) && !adminNeedsMfa({ role: "CLIENT", totpEnabledAt: null }));
// proxy (extend the adminEntry helper with an mfa cookie)
assert.equal(await entry("/mfa/verify"), "/login");
assert.equal(await entry("/mfa/setup", { mfa: enNow }), null /* next() */);
assert.equal(await entry("/mfa/verify", { mfa: "forged.sig" }), "/login");
assert.equal(await entry("/change-password", { mfa: enNow }), null);
assert.equal(await entry("/admin/sites", { mfa: enNow }), "/login?next=%2Fadmin%2Fsites", "a challenge opens nothing else");
```
(`entry(path, { session?, mfa? })` returns the `location` path+search, or `null` when the response has no `location` header; existing `adminEntry` assertions stay.)

- [ ] **Step 2: Run, expect FAIL** — `npx tsx --conditions=react-server src/lib/auth.test.ts`.
- [ ] **Step 3: Implement.** Proxy `gate`: add `/mfa(/|$)` to the paths it handles; `/mfa/*` passes only with a `decodeChallenge`-valid `mfa_challenge`, else `/login`; `/change-password` passes with a valid session **or** challenge. Challenge cookie: httpOnly, `sameSite: "lax"`, `secure` in production, `path: "/"`, `maxAge` = TTL.
- [ ] **Step 4: Run, expect `auth tests passed`.**
- [ ] **Step 5: Checkpoint** — `feat(mfa): signed mfa_challenge token and proxy routing`.

---

### Task 4: MFA data layer, rate checks, reset script

**Files:**
- Create: `src/lib/mfa.ts`, `prisma/mfa-reset.ts`, `src/lib/mfa.test.ts`
- Modify: `src/lib/rate-limit.ts`, `package.json` (script `"mfa:reset": "tsx --conditions=react-server prisma/mfa-reset.ts"`)

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces (`mfa.ts`, `server-only`):
  - `type MfaUser = { id: string; email: string; role: string; sessionVersion: number; mustChangePassword: boolean; totpEnabledAt: Date | null; totpSecretEnc: string | null; totpPendingEnc: string | null }`
  - `issueChallenge(user: MfaUser, purpose: "verify" | "enroll", next: string | null): Promise<void>` (DB hash + expiry; on `enroll` reuses `totpPendingEnc` or writes a new one; sets the cookie)
  - `readChallenge(purpose): Promise<{ user: MfaUser; challenge: Challenge } | null>` (cookie + DB: SHA-256(nonce) equal via `timingSafeEqual`, not expired, `sv` equal, `role === "ADMIN"`, `enroll` ⇔ `totpEnabledAt === null`)
  - `pendingSecret(user: MfaUser): string` (decrypts; throws if none)
  - `acceptTotp(uid: string, secretB32: string, code: string, now?: number): Promise<boolean>`
  - `consumeBackupCode(uid: string, input: string): Promise<boolean>`
  - `consumeChallenge(uid: string, nonce: string): Promise<boolean>`
  - `completeEnrollment(user: MfaUser, nonce: string, step: number): Promise<{ codes: string[]; sessionVersion: number } | null>` (one `$transaction`: conditional challenge consume first, `null` if count 0)
  - `dropChallenge(uid: string): Promise<void>` (DB nulls + cookie clear)
  - `resetMfa(email: string): Promise<boolean>` (false when unknown email)
- `rate-limit.ts`: `mfaChecks(uid: string, ip: string | null): Check[]`.

- [ ] **Step 1: Failing DB test `mfa.test.ts`** (users `tmp-<uuid>@example.test`, deleted in `finally`; call the DB functions that do not touch cookies directly)

```ts
// anti-replay: same code twice in parallel → exactly one success; older step refused
const r = await Promise.all([acceptTotp(a.id, secret, code, now), acceptTotp(a.id, secret, code, now)]);
assert.deepEqual(r.sort(), [false, true]);
assert.equal(await acceptTotp(a.id, secret, hotp(key, step - 1), now), false, "step <= lastStep");
// backup codes: lowercase/no dashes once, then never; parallel → one
assert.equal(await consumeBackupCode(a.id, codes[0].toLowerCase().replaceAll("-", "")), true);
assert.equal(await consumeBackupCode(a.id, codes[0]), false);
assert.deepEqual((await Promise.all([consumeBackupCode(a.id, codes[1]), consumeBackupCode(a.id, codes[1])])).sort(), [false, true]);
// challenge: single use, expiry
assert.equal(await consumeChallenge(a.id, nonce), true); assert.equal(await consumeChallenge(a.id, nonce), false);
// (expired row: set mfaChallengeExpiresAt in the past → false)
// enrollment: completeEnrollment moves pending → active, bumps sv, stores 10 hashes, no plaintext in DB
// pending reuse: two enroll issues keep the same decrypted pendingSecret (Review Focus 3)
// rate (one uid throughout, ip as given):
for (let i = 0; i < 5; i++) assert.ok(await allow(mfaChecks(u, "1.1.1.1")));
assert.equal(await allow(mfaChecks(u, "1.1.1.1")), false, "6th from the same IP");
assert.equal(await allow(mfaChecks(u2, null)), true); // null IP still gets the tight bucket:
for (let i = 0; i < 4; i++) await allow(mfaChecks(u2, null));
assert.equal(await allow(mfaChecks(u2, null)), false, "6th with no IP header");
// per-account ceiling: fresh uid u3, 5 IPs × 4 attempts = 20 allowed, the 21st (6th IP) refused
assert.equal(await allow(mfaChecks(u3, "9.9.9.9")), false, "21st across IPs");
// resetMfa: clears every MFA column, sv+1; unknown email → false
```
Write each commented line as concrete assertions in the same style. Cookie-setting paths (`issueChallenge`) are covered by Task 7's e2e; for the pending-reuse test, call the DB part through an exported `issueChallengeRow(user, purpose)` that `issueChallenge` wraps.

- [ ] **Step 2: Run, expect FAIL** — `npx tsx --conditions=react-server --env-file=.env src/lib/mfa.test.ts`.
- [ ] **Step 3: Implement.** `acceptTotp`: `matchTotp`, then `prisma.user.updateMany({ where: { id, totpEnabledAt: { not: null }, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] }, data: { totpLastStep: step } })`, success iff `count === 1`. `consumeBackupCode`: tagged `$queryRaw` with `array_remove` + `= ANY` (spec). `consumeChallenge`: `updateMany` on `{ id, mfaChallengeHash: sha256(nonce), mfaChallengeExpiresAt: { gt: new Date() } }`. `prisma/mfa-reset.ts`: reads `process.argv[2]`, lowercases, refuses empty, prints `MFA réinitialisé pour <email>` or exits 1 with `Aucun compte`. Uses the app's `prisma` client (`dotenv/config` first).
- [ ] **Step 4: Run, expect `mfa ok`.**
- [ ] **Step 5: Checkpoint** — `feat(mfa): atomic TOTP/backup/challenge consumption, rate checks, mfa:reset`.

---

### Task 5: Guards and fixtures

**Files:**
- Modify: `src/lib/authorization.ts`, `src/lib/site-admin.ts`, `.semgrep/rules.yaml`, `.semgrep/rules.tsx`, `src/lib/catalog.test.ts`, `src/lib/site-admin.test.ts`, `e2e/catalog.e2e.ts`, `e2e/dashboards.e2e.ts`, `e2e/security.e2e.ts:148`

**Interfaces:**
- Consumes: `adminNeedsMfa`, `readChallenge`, `enrolledAdmin`.
- Produces: `requireMfaChallenge(purpose: "verify" | "enroll"): Promise<{ user: MfaUser; challenge: Challenge }>` in `authorization.ts` (`redirect("/login")` when `readChallenge` is null; `enroll` + `mustChangePassword` → `redirect("/change-password")`).

- [ ] **Step 1: Failing tests.** The actions take the guard's result by destructuring (`const { user, challenge } = await requireMfaChallenge("verify");`): `catalog.test.ts` gets a regex entry `/^const \{ user, challenge \} = await requireMfaChallenge\("(verify|enroll)"\);$/` (extend the `guards` loop to accept a `RegExp`), and `.semgrep/rules.tsx` gets an `// ok:` case with that exact destructuring shape plus a `// ruleid:` case calling it after a DB write. In `site-admin.test.ts`: create an unenrolled admin (`role: "ADMIN"`, no TOTP) and a client promoted to `ADMIN` in DB with a `CLIENT` cookie; through `proxy()`, `/editor/<id>` and `/dashboard/sites/<id>/domains` are **not** rewritten to 404 (`hidesSite` returns false so the page redirects); `hidesSite(session, id)` returns `false` for both. Switch the file's existing admin to `enrolledAdmin(...)` and assert it still gets 200 / not hidden. `catalog.test.ts`: add `["src/app/mfa/actions.ts", "await requireMfaChallenge(\"verify\");"]` (the enrollment action lives in its own file `src/app/mfa/setup/actions.ts` with `"await requireMfaChallenge(\"enroll\");"`).
- [ ] **Step 2: Run, expect FAIL** — `npx tsx --conditions=react-server --env-file=.env src/lib/site-admin.test.ts`, `npx tsx src/lib/catalog.test.ts`, `semgrep --test --metrics=off --config .semgrep/rules.yaml .semgrep/rules.tsx`.
- [ ] **Step 3: Implement.** `getCurrentSession` and `hidesSite` select `totpEnabledAt` and return `null` / `false` when `adminNeedsMfa`. Semgrep: add `pattern-not` shapes for `await requireMfaChallenge(...)` and `const $S = await requireMfaChallenge(...)` (semgrep's `$S` matches a destructuring pattern; if `semgrep --test` says otherwise, add an explicit `const { $...X } = await requireMfaChallenge(...)` shape). Switch the admin rows in `catalog.e2e.ts`, `dashboards.e2e.ts` (`create("ADMIN")`) and `security.e2e.ts:148` to `enrolledAdmin` (the security one keeps its real password hash).
- [ ] **Step 4: Run** the three commands of Step 2 → pass; `npx tsx --conditions=react-server src/lib/auth.test.ts` → pass.
- [ ] **Step 5: Checkpoint** — `feat(mfa): admins without TOTP get no session; requireMfaChallenge guard`.

---

### Task 6: Login, password change, MFA screens

**Files:**
- Modify: `src/app/login/actions.ts`, `src/app/change-password/page.tsx`, `package.json` (`uqr`)
- Create: `src/app/mfa/actions.ts` (`verifyMfaAction`), `src/app/mfa/verify/page.tsx`, `src/app/mfa/setup/actions.ts` (`confirmEnrollmentAction`), `src/app/mfa/setup/page.tsx`, `src/app/mfa/setup/EnrollForm.tsx` (`"use client"`), `src/app/mfa/QrCode.tsx`

**Interfaces:**
- Consumes: Tasks 3–5.
- Produces: `verifyMfaAction(formData: FormData): Promise<void>`; `confirmEnrollmentAction(prev: EnrollState, formData: FormData): Promise<EnrollState>` with `type EnrollState = { error?: "code" | "rate"; codes?: string[] }`; `QrCode({ value, label }: { value: string; label: string })` (server component).

- [ ] **Step 1:** `npm install uqr@0.1.3` (MIT, no dependencies). Check `npm ls uqr` shows no transitive packages.
- [ ] **Step 2: `loginAction`** — after the rehash: `ADMIN` → `clearSession()`, `issueChallenge(user, user.totpEnabledAt ? "verify" : "enroll", next)`, then `redirect` to `/mfa/verify`, `/change-password` (enroll + `mustChangePassword`) or `/mfa/setup`. `CLIENT` unchanged. `logoutAction` also calls `clearChallengeCookie()`.
- [ ] **Step 3: `changePasswordAction`** — keeps `getCurrentSession()` first. Without a session: `readChallenge("enroll")` with `mustChangePassword`, else `redirect("/login")`; the rate check (`pwchange:uid`) and the password checks are unchanged; update `passwordHash`, `mustChangePassword: false`, `sessionVersion + 1`; `issueChallenge(updatedUser, "enroll", challenge.next)`; `redirect("/mfa/setup")`. No `setSession` on this path. The page renders for a session, or for `readChallenge("enroll")` whose user has `mustChangePassword` (eyebrow « Première connexion »); any other challenge (e.g. `verify`) → `redirect("/login")`.
- [ ] **Step 4: `verifyMfaAction`** — `await requireMfaChallenge("verify")` first; `allow(mfaChecks(uid, clientIp(headers)))` else `dropChallenge` + `redirect("/login?error=rate")`; code trimmed: `^\d{6}$` → `acceptTotp(uid, decrypt(totpSecretEnc), code)`, otherwise `consumeBackupCode`; failure → `redirect("/mfa/verify?error=code")`; success → `consumeChallenge` (false → `/login`), `setSession({ uid, role: "ADMIN", mcp: user.mustChangePassword, sv: user.sessionVersion })`, `clearChallengeCookie()`, `redirect(user.mustChangePassword ? "/change-password" : safeNext(next) ?? "/admin/sites")`.
- [ ] **Step 5: `confirmEnrollmentAction`** — `await requireMfaChallenge("enroll")` first; same rate check (returns `{ error: "rate" }` after `dropChallenge`); `matchTotp(pendingSecret(user), code)` → `{ error: "code" }`; `completeEnrollment` (null → `redirect("/login")`); `setSession` with the new `sv`; `clearChallengeCookie()`; return `{ codes }`.
- [ ] **Step 6: Screens** (`AuthShell`, `Field`, `FormError`, `submitClass`; pages `export const instant = false` like `/change-password`; `/mfa/verify` keeps `?error=code` → « Code invalide ou déjà utilisé. », `?error=rate` handled on `/login` by the existing message).
  - `/mfa/verify`: eyebrow « Sécurité », title « Vérification en deux étapes », one field « Code à 6 chiffres ou code de secours » (`autoComplete="one-time-code"`, `autoFocus`), submit « Vérifier », logout pill.
  - `/mfa/setup`: title « Activez la vérification en deux étapes », 3 numbered lines (installer une app d'authentification, scanner ou saisir la clé, entrer le code), `QrCode` (`uqr` `encode(value, { border: 4 })` → one `<path d>` of 1×1 squares, `shape-rendering="crispEdges"`, white background, `role="img"` with `aria-label`), the key in `font-mono` groups of 4 with a copy button, `EnrollForm`.
  - `EnrollForm`: `useActionState(confirmEnrollmentAction, {})`; once `codes` exists, the form is replaced by the 10 codes (mono list), « Copier les codes », the warning « Ils ne s'afficheront plus. Chacun ne sert qu'une fois. » and a `pillPrimary` `<a href="/admin/sites">Continuer</a>` (a plain `<a>`: a document navigation reloads the page with the new cookie).
- [ ] **Step 7:** `npx tsc --noEmit`, `npm run lint`, `npx tsx src/lib/boundaries.test.ts` (EnrollForm's graph stops at the actions module), `npx tsx src/lib/catalog.test.ts` → all pass.
- [ ] **Step 8: Playwright MCP check** on `http://localhost:3100` with a throwaway admin created via `tsx`: login → setup (QR visible at 1440 / 375 / 320 px, no sideways scroll, no console error) → codes shown → catalog; logout → login → verify → catalog. Delete the user afterwards.
- [ ] **Step 9: Checkpoint** — `feat(mfa): forced enrollment, verification and backup codes for admins`.

---

### Task 7: E2E security lifecycle

**Files:**
- Modify: `e2e/security.e2e.ts` (new numbered section; cleanup of its `e2e-<run>` users and the loopback `mfa:*` buckets in `finally`)

**Interfaces:**
- Consumes: everything above; `hotp` / `totpStep` / `base32Decode` to compute codes; `enrolledAdmin` for the enrolled case.

- [ ] **Step 1: Write the steps** (each with `step("…")`):
  1. Enrolled admin, real login form: the response sets `mfa_challenge` and **no** `session`; `/admin/sites` → `/login?next=…`; `/mfa/setup` → `/login`.
  2. Wrong code ×5 then a 6th attempt → `/login?error=rate`; the DB challenge is null; a fresh login with a valid code succeeds once the `mfa:uid-ip` bucket is cleared by the test.
  3. Valid code → `session` set, `mfa_challenge` cleared, lands on `/admin/sites`; a new login reusing the same code (same step) → refused.
  4. Backup code accepted once; the same code on the next login → refused.
  5. Unenrolled admin with `mustChangePassword`: login → `/change-password` with only the challenge; `/admin/sites` → `/login`; change the password → `/mfa/setup`; read the key from the page, confirm with `hotp` → 10 codes visible, `session` set; a `session` cookie forged with the old `sv` → `/login`.
  6. A forged `session` cookie for an unenrolled admin (pre-deploy cookie) → `/admin/sites` redirects to `/login`; a challenge token put in the `session` cookie → `/login`.
  7. Client login: no `mfa_challenge`, lands on `/dashboard` (unchanged).
  8. No `mfa_challenge`, TOTP secret, backup code or hash appears in any visible URL (`page.url()` history), nor in the HTML / RSC payload of `/admin/sites`, `/mfa/verify` and `/change-password`; after enrollment `/mfa/setup` redirects to `/login` (no pending secret left). `/change-password` with a `verify` challenge → `/login`.
  9. `EnrollForm` receives no prop carrying the secret: the QR and key are rendered by the server page, the client form only gets the action.
- [ ] **Step 2: Run on dev** — app on :3100, `npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts` → every step prints, exit 0.
- [ ] **Step 3: Run on a production build** — `npm run build`, `npx next start -p 3199`, `E2E_BASE=http://localhost:3199 npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts` → exit 0. Then: no leftover `e2e-%` users, sites or `RateLimit` rows (query through a throwaway `tsx` script).
- [ ] **Step 4: Checkpoint** — `test(mfa): e2e admin MFA lifecycle`.

---

### Task 8: Docs and the full gate

**Files:**
- Modify: `.claude/rules/auth-and-landing.md` (MFA section: flow, challenge, columns, rate table row `mfaChecks`, `mfa:reset` recovery, deploy order `db push` + key before code), `.claude/rules/security-hardening.md` (guard list includes `requireMfaChallenge`; accepted risk: password-only enrollment and per-account lockout up to 15 min; remove "no admin MFA yet"), `.claude/rules/architecture.md` (`User` MFA fields line, proxy `/mfa` handling), `CLAUDE.md` (add `npx tsx --conditions=react-server src/lib/totp.test.ts` and `npx tsx --conditions=react-server --env-file=.env src/lib/mfa.test.ts` to the verification list; follow the `writing-for-agents` skill for this edit).

- [ ] **Step 1:** Edit the four files (short, same style as the surrounding lines).
- [ ] **Step 2: Full gate** — every command in `CLAUDE.md`'s verification list, plus `npm run security` and `npm run build`. Expected: all green, `security:scan` 0 findings (any finding triaged with `file:line` per `security-hardening.md`).
- [ ] **Step 3:** `ponytail:ponytail-review` on the branch diff, then `superpowers:verification-before-completion`.
- [ ] **Step 4:** Report to the user: what to add to `.env` (`MFA_ENCRYPTION_KEY` = `openssl rand -base64 32`, and the same in production before deploying, after `npx prisma db push`), first admin login will ask for enrollment, then `/graphify` and `/clear`. Propose the commit(s); do not run them without the go-ahead.
