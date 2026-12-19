// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts
// Also run it on a production build (dev serves no prerendered shell, so HTTP statuses differ). `next start` sets NODE_ENV=production, where mail.ts refuses the outbox
// (mailProblem), so start it with NODE_ENV=test: `npx next build`, then `NODE_ENV=test MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx next start -p 3199`, then
// `E2E_BASE=http://localhost:3199 MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts`.
// The app must write mail to the same MAIL_OUTBOX file (default .mail-outbox.jsonl, no RESEND_API_KEY needed): codes and reset links are read from it.
// Live security lifecycle in a real browser: signup + e-mail code, trusted device, forgot password, login, cookie flags, open redirects, password change + session revocation,
// tenant isolation (pages + tampered server-action requests), editor lock, hostile URLs, preview tokens, headers.
// Synthetic users/sites are named e2e-<run> and always deleted at the end (finally).
import assert from "node:assert/strict";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { get } from "node:http";
import { chromium, type Page, type Route } from "playwright";
import { decodeChallenge, DEVICE_COOKIE, encodeChallenge, encodeDevice, encodeSession, hashPassword, MFA_COOKIE, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { enrolledAdmin } from "./mfa-fixture";
import { emailCodeKey, emailSendChecks, mediaChecks, mfaChecks, rateKey } from "../src/lib/rate-limit";
import { base32Decode, hashBackupCode, hotp, newBackupCodes, totpStep } from "../src/lib/totp";
import { cloneSite, issuePreviewToken, revokePreviewToken } from "../src/lib/site-admin";
import { saveProposalPage } from "../src/lib/proposals";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const emailA = `e2e-${run}-a@example.test`;
const emailB = `e2e-${run}-b@example.test`;
const emailC = `e2e-${run}-c@example.test`;
const emailAdmin = `e2e-${run}-admin@example.test`;
const badEmail = `e2e-${run}-not-an-email`;
const PW_A = `e2e-${run}-pass-A1`;
const PW_A2 = `e2e-${run}-pass-A2-new`;
const PW_A3 = `e2e-${run}-pass-A3-reset`;
const PW_B = `e2e-${run}-pass-B1`;
const unknownEmail = `e2e-${run}-nobody@example.test`;
const mfaUsers: { id: string; email: string }[] = [];
const LOOPBACK = [null, "::1", "127.0.0.1", "::ffff:127.0.0.1"];
const step = (s: string) => console.log(`  ✓ ${s}`);
// The app under test must run with the same MAIL_OUTBOX (JSON lines) and no RESEND_API_KEY.
const OUTBOX = process.env.MAIL_OUTBOX ?? join(process.cwd(), ".mail-outbox.jsonl");
const names = async (c: { cookies(): Promise<{ name: string }[]> }) => (await c.cookies()).map((k) => k.name);
const nonces: string[] = []; // e-mail challenges this run sent codes to (emailcode:nonce buckets)
const decoyUids: string[] = []; // decoy challenges of signups with a taken address (mfa:* and emailsend:* buckets)

/** Latest outbox message to `to` matching `re`, once more than `before` messages went to `to` (polled: the reset mail is sent after the response). */
async function mailMatch(to: string, re: RegExp, before = 0) {
  for (let i = 0; i < 50; i++) {
    const lines = existsSync(OUTBOX) ? readFileSync(OUTBOX, "utf8").trim().split("\n").filter(Boolean) : [];
    const mine = lines.map((l) => JSON.parse(l) as { to: string; text: string }).filter((x) => x.to === to);
    const m = mine.length > before ? mine.at(-1)?.text.match(re) : null;
    if (m) return m[1];
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.fail(`no mail to ${to} matching ${re} in ${OUTBOX}`);
}
const codesRead = new Map<string, number>(); // mails to each address when its last code was read
const mailsTo = (to: string) => (existsSync(OUTBOX) ? readFileSync(OUTBOX, "utf8").split("\n").filter((l) => l.includes(`"to":${JSON.stringify(to)}`)).length : 0);

/** On /mfa/email: types the code just mailed to `to`, leaves « remember » as the page sets it unless told otherwise, waits for the answer. */
async function emailCode(page: Page, to: string, remember = true) {
  assert.equal(new URL(page.url()).pathname, "/mfa/email", `${to} is asked for the e-mail code`);
  const challenge = decodeChallenge((await page.context().cookies()).find((c) => c.name === MFA_COOKIE)?.value);
  assert.equal(challenge?.purpose, "email", "e-mail challenge cookie");
  nonces.push(challenge.nonce);
  // The code mail is sent in after(): wait for one newer than the last code read for `to`.
  await page.getByLabel("Code à 6 chiffres").fill(await mailMatch(to, /code de connexion\s*:\s*(\d{6})/, codesRead.get(to) ?? 0));
  codesRead.set(to, mailsTo(to));
  if (!remember) await page.getByLabel("Se souvenir de cet appareil pendant 30 jours").uncheck();
  await page.getByRole("button", { name: "Vérifier" }).click();
  await page.waitForURL((u) => u.pathname !== "/mfa/email" || u.search.includes("error"), { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
}

async function submit(page: Page, fields: Record<string, string>, button: string) {
  // Bypass the browser's own checks (type=email, minLength) so the server-side validation is what's tested.
  await page.evaluate(() => document.querySelectorAll("form").forEach((f) => (f.noValidate = true)));
  for (const [name, value] of Object.entries(fields)) await page.locator(`[name="${name}"]`).first().fill(value);
  const before = page.url();
  await page.getByRole("button", { name: button }).click();
  await page.waitForURL((u) => u.href !== before, { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
}

/** Signup refused in the page (no redirect): returns the alert's text. */
async function signupRefused(page: Page, fields: Record<string, string>) {
  await page.evaluate(() => document.querySelectorAll("form").forEach((f) => (f.noValidate = true)));
  for (const [name, value] of Object.entries(fields)) await page.locator(`[name="${name}"]`).first().fill(value);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  const alert = page.locator("form [role=alert]"); // not Next's route announcer, also role=alert
  await alert.waitFor({ timeout: 15_000 });
  return (await alert.textContent()) ?? "";
}
/** Forge a hidden `next` field, as an attacker-crafted form would (the page itself already drops a bad one). */
const forgeNext = (page: Page, next: string) =>
  page.evaluate((n) => {
    const form = document.querySelector("form")!;
    form.querySelector('input[name="next"]')?.remove();
    form.insertAdjacentHTML("afterbegin", `<input type="hidden" name="next">`);
    (form.querySelector('input[name="next"]') as HTMLInputElement).value = n;
  }, next);

type Args = [string, string, { content: { type: string; props: Record<string, unknown> }[]; root: { props: Record<string, unknown> } }];

/** Click Publier in the editor, optionally rewriting the server-action body ([siteId, slug, data]) in flight. */
async function publish(page: Page, tamper?: (args: Args) => void) {
  const isAction = (r: { method(): string; headers(): Record<string, string> }) => r.method() === "POST" && !!r.headers()["next-action"];
  const handler = async (route: Route) => {
    const req = route.request();
    if (!isAction(req) || !tamper) return route.continue();
    const args = JSON.parse(req.postData()!) as Args;
    tamper(args);
    await route.continue({ postData: JSON.stringify(args) });
  };
  await page.route("**/editor/**", handler);
  const done = page.waitForResponse((r) => isAction(r.request()));
  await page.getByRole("button", { name: "Publier" }).first().click({ force: true });
  await done;
  const status = page.getByRole("status").filter({ hasText: /Page publiée|pas été publiée/ });
  await status.waitFor({ timeout: 15_000 });
  await page.unroute("**/editor/**", handler);
  return (await status.textContent()) ?? "";
}

// Server-action ids by exported name, from the build being tested (next dev: .next/dev, next start: .next). An attacker reads them in the page.
const MANIFEST = join(process.cwd(), ".next", process.env.E2E_BASE ? "server" : "dev/server", "server-reference-manifest.json");
function actionId(name: string) {
  const m = JSON.parse(readFileSync(MANIFEST, "utf8")).node as Record<string, { exportedName?: string }>;
  const id = Object.keys(m).find((k) => m[k].exportedName === name);
  assert.ok(id, `${name} in ${MANIFEST}`);
  return id;
}

/** Calls a server action directly from `pg`'s session with forged arguments (React's reply encoding: JSON, or FormData as "$K1"). */
const forge = (pg: Page, path: string, name: string, args: unknown[], form?: Record<string, string>) =>
  pg.evaluate(
    async ({ url, id, args, form }) => {
      const headers: Record<string, string> = { "Next-Action": id, Accept: "text/x-component" };
      let body: BodyInit = JSON.stringify(args);
      if (form) {
        // React 19 reply encoding, in its order: the FormData's fields as "_<part>_<field>" first, then the root "0" (the server decodes as it streams).
        const fd = new FormData();
        for (const [k, v] of Object.entries(form)) fd.append(`_1_${k}`, v);
        fd.append("0", JSON.stringify(args));
        body = fd;
      } else headers["Content-Type"] = "text/plain;charset=UTF-8";
      return (await fetch(url, { method: "POST", headers, body })).status;
    },
    { url: `${BASE}${path}`, id: actionId(name), args, form },
  );

const pageJson = (siteId: string) =>
  prisma.page.findMany({ where: { siteId }, orderBy: { slug: "asc" }, select: { slug: true, puckData: true, published: true } }).then((p) => JSON.stringify(p));

/** Password hash as stored before the scrypt upgrade (Node defaults, no parameters in the string). */
const legacyHash = (pw: string) => {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 64).toString("hex")}`;
};

/** GET / on the app server as a client custom domain (fetch can't set Host). */
const publicHome = (host: string) =>
  new Promise<{ status: number; html: string }>((resolve, reject) => {
    get(`${BASE}/`, { headers: { host } }, (res) => {
      let html = "";
      res.setEncoding("utf8").on("data", (c: string) => (html += c)).on("end", () => resolve({ status: res.statusCode!, html: html.toLowerCase() }));
    }).on("error", reject);
  });

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { isTemplate: true }, select: { id: true } });
  const templateBefore = await pageJson(template.id);
  const browser = await chromium.launch();
  let completed = false;
  try {
    // ---- 1. Registration, validation, cookie flags, open redirects ----
    const ctxA = await browser.newContext();
    const a = await ctxA.newPage();
    await a.goto(`${BASE}/login?mode=signup`);
    assert.equal(await signupRefused(a, { email: badEmail, password: PW_A }), "Adresse e-mail invalide.", "invalid email refused server-side");
    await a.goto(`${BASE}/login?mode=signup`);
    assert.match(await signupRefused(a, { email: emailA, password: "short" }), /au moins 10 caractères/, "weak password refused server-side");
    const profileA = { firstName: "Alice", lastName: "Test", restaurantName: `e2e-${run} resto` };
    await a.goto(`${BASE}/login?mode=signup`);
    assert.equal(await signupRefused(a, { email: emailA, password: PW_A, confirm: `${PW_A}x`, ...profileA }), "Les mots de passe ne correspondent pas.", "mismatched confirmation refused server-side");
    assert.equal(new URL(a.url()).pathname, "/login", "refusal stays on the form");
    assert.equal(await a.locator('[name="firstName"]').inputValue(), "Alice", "typed profile kept");
    assert.equal(await a.locator('[name="email"]').inputValue(), emailA, "typed e-mail kept");
    assert.equal(await a.locator('[name="password"]').inputValue(), "", "password never sent back");
    await a.goto(`${BASE}/login?mode=signup`);
    assert.equal(await signupRefused(a, { email: emailB, password: PW_A, confirm: PW_A, ...profileA, vatNumber: "BE2123456789" }), "Numéro BCE invalide (BE suivi de 10 chiffres).", "the profile message names the field");
    assert.equal(await a.locator('[name="vatNumber"]').inputValue(), "BE2123456789", "typed BCE kept");
    assert.equal(await prisma.user.count({ where: { email: { in: [emailA, emailB] } } }), 0, "no account created");
    step("signup rejects invalid email, weak password, a mismatched confirmation and a bad BCE in the page, naming the field and keeping the typed values (never the passwords)");

    await a.goto(`${BASE}/login?mode=signup&next=//example.com`);
    assert.equal(await a.locator('input[name="next"]').count(), 0, "page drops a protocol-relative next");
    await forgeNext(a, "//example.com");
    await submit(a, { email: emailA, password: PW_A, confirm: PW_A, ...profileA }, "Créer mon compte");
    assert.equal(new URL(a.url()).pathname, "/mfa/email", "signup asks for the e-mail code");
    assert.ok(!(await names(ctxA)).includes(SESSION_COOKIE), "no session before the code");
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { email: emailA } })).emailVerifiedAt, null, "address not verified yet");
    await emailCode(a, emailA);
    assert.equal(new URL(a.url()).origin, BASE, "forged next=//example.com stays on the app");
    assert.equal(new URL(a.url()).pathname, "/dashboard");
    assert.ok((await prisma.user.findUniqueOrThrow({ where: { email: emailA } })).emailVerifiedAt, "the code verifies the address");
    const device = (await ctxA.cookies()).find((c) => c.name === DEVICE_COOKIE);
    assert.ok(device && device.httpOnly && device.sameSite === "Lax" && device.expires > Date.now() / 1000 + 29 * 86400, "device cookie HttpOnly + SameSite=Lax, 30 days");
    step("full signup leads to /mfa/email with no session; the mailed code opens it and sets the device cookie");
    const cookie = (await ctxA.cookies()).find((c) => c.name === "session");
    assert.ok(cookie, "session cookie set");
    assert.equal(cookie.httpOnly, true, "HttpOnly");
    assert.equal(cookie.sameSite, "Lax", "SameSite=Lax");
    assert.equal(cookie.path, "/");
    assert.ok(cookie.expires > Date.now() / 1000 + 6 * 86400, "explicit Max-Age (7 days)");
    assert.ok(!(await a.evaluate(() => document.cookie)).includes("session="), "not readable from JS");
    step("signup works, cookie HttpOnly + SameSite=Lax + Path=/ + Max-Age (Secure is production-only), next=//example.com ignored");

    const userA = await prisma.user.findUniqueOrThrow({ where: { email: emailA } });
    assert.equal(userA.role, "CLIENT", "public signup is never ADMIN");
    const userB = await prisma.user.create({ data: { email: emailB, passwordHash: legacyHash(PW_B), role: "CLIENT", mustChangePassword: false } });
    const siteA = await cloneSite(template.id, `e2e-${run}-A`, { kind: "existing", userId: userA.id });
    const siteB = await cloneSite(template.id, `e2e-${run}-B`, { kind: "existing", userId: userB.id });
    assert.ok(siteA.ok && siteB.ok);

    // Taken address: same answer as a new one (decoy challenge), the owner is warned, their account unchanged.
    // Earlier signups used up signup:ip (5 / h) and signup:email for A (3 / h).
    await prisma.rateLimit.deleteMany({ where: { key: { in: [rateKey("signup:email", emailA), ...LOOPBACK.flatMap((ip) => (ip ? [rateKey("signup:ip", ip)] : []))] } } });
    const signupProbe = async (email: string) => {
      const ctx = await browser.newContext();
      const pg = await ctx.newPage();
      await pg.goto(`${BASE}/login?mode=signup`);
      const answer = pg.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/login");
      await submit(pg, { email, password: PW_B, confirm: PW_B, ...profileA }, "Créer mon compte");
      const r = await answer;
      const setCookies = (await r.headersArray()).filter((h) => h.name.toLowerCase() === "set-cookie").map((h) => h.value.split("=")[0]).sort();
      const shape = { status: r.status(), redirect: r.headers()["x-action-redirect"], setCookies, url: pg.url(), cookies: (await names(ctx)).sort(), html: await pg.locator("main:visible").innerHTML() /* Next keeps the previous page hidden */ };
      return { ctx, pg, shape };
    };
    const ownerBefore = await prisma.user.findUniqueOrThrow({ where: { id: userA.id } });
    const mailsBefore = mailsTo(emailA);
    const newAddr = await signupProbe(emailC);
    const takenAddr = await signupProbe(emailA);
    assert.equal(new URL(takenAddr.pg.url()).pathname, "/mfa/email", "a taken address also lands on /mfa/email");
    assert.ok(takenAddr.shape.cookies.includes(MFA_COOKIE) && !takenAddr.shape.cookies.includes(SESSION_COOKIE), "challenge cookie, no session");
    assert.deepEqual(takenAddr.shape, newAddr.shape, "same response, cookies and /mfa/email HTML for a new and a taken address");
    assert.ok(!takenAddr.shape.html.includes(emailA) && !newAddr.shape.html.includes(emailC), "the page names no address");
    /** « Renvoyer un code »: the action's answer (status, redirect, set-cookie names). */
    const resendProbe = async (pg: Page) => {
      const answer = pg.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/mfa/email");
      await pg.getByRole("button", { name: "Renvoyer un code" }).click();
      const r = await answer;
      await pg.waitForURL((u) => u.search.includes("sent=1"), { timeout: 15_000 });
      const setCookies = (await r.headersArray()).filter((h) => h.name.toLowerCase() === "set-cookie").map((h) => h.value.split(";")[0].split("=")[0]).sort();
      return { status: r.status(), redirect: r.headers()["x-action-redirect"], setCookies };
    };
    const decoyFirst = decodeChallenge((await takenAddr.ctx.cookies()).find((c) => c.name === MFA_COOKIE)?.value);
    assert.ok(decoyFirst);
    nonces.push(decoyFirst.nonce);
    assert.deepEqual(await resendProbe(takenAddr.pg), await resendProbe(newAddr.pg), "same resend answer (incl. a fresh challenge cookie) for a new and a taken address");
    await newAddr.ctx.close();
    const decoy = decodeChallenge((await takenAddr.ctx.cookies()).find((c) => c.name === MFA_COOKIE)?.value);
    assert.ok(decoy && decoy.purpose === "email" && decoy.uid !== userA.id, "decoy challenge for another uid");
    assert.ok(decoy.uid === decoyFirst.uid && decoy.nonce !== decoyFirst.nonce, "resend renews the decoy: same uid, new nonce");
    decoyUids.push(decoy.uid);
    nonces.push(decoy.nonce);
    await takenAddr.pg.getByLabel("Code à 6 chiffres").fill("123456");
    await takenAddr.pg.getByRole("button", { name: "Vérifier" }).click();
    await takenAddr.pg.waitForURL((u) => u.search.includes("error"), { timeout: 15_000 });
    assert.equal(new URL(takenAddr.pg.url()).search, "?error=code", "any code refused");
    await takenAddr.pg.getByRole("button", { name: "Renvoyer un code" }).click();
    await takenAddr.pg.waitForURL((u) => u.search.includes("sent=1"), { timeout: 15_000 });
    assert.ok(!(await names(takenAddr.ctx)).includes(SESSION_COOKIE), "still no session");
    await mailMatch(emailA, /(Quelqu’un a tenté de créer un compte avec votre adresse)/, mailsBefore);
    await new Promise((r) => setTimeout(r, 500)); // a stray after() send would land by now
    assert.equal(mailsTo(emailA), mailsBefore + 1, "the owner gets the warning only (no code, nothing on resend)");
    const ownerAfter = await prisma.user.findUniqueOrThrow({ where: { id: userA.id } });
    const snap = (u: typeof ownerAfter) => JSON.stringify([u.passwordHash, u.sessionVersion, u.mfaChallengeHash, u.emailCodeHash, u.emailVerifiedAt, u.firstName, u.lastName]);
    assert.equal(snap(ownerAfter), snap(ownerBefore), "owner's account unchanged");
    await takenAddr.ctx.close();
    const ctxO = await browser.newContext();
    const o = await ctxO.newPage();
    await o.goto(`${BASE}/login`);
    await submit(o, { email: emailA, password: PW_A }, "Se connecter");
    await emailCode(o, emailA);
    assert.equal(new URL(o.url()).pathname, "/dashboard", "the owner still logs in normally");
    await ctxO.close();
    step("signup with a taken address answers like a new one (same redirect, cookies, /mfa/email HTML and resend answer), refuses every code, warns the owner, changes nothing");

    const ctxB = await browser.newContext();
    const b = await ctxB.newPage();
    for (const evil of ["//example.com", "/\\example.com", "https://example.com", "javascript:alert(1)", "/\t/example.com"]) {
      await ctxB.clearCookies();
      await b.goto(`${BASE}/login`);
      await forgeNext(b, evil);
      await submit(b, { email: emailB, password: PW_B }, "Se connecter");
      assert.equal(new URL(b.url()).origin, BASE, `login next=${JSON.stringify(evil)} stays on the app`);
    }
    await emailCode(b, emailB); // the challenge carries the last forged next
    assert.equal(new URL(b.url()).origin, BASE, "after the code, still on the app");
    step("login ignores forged external next values");
    assert.match((await prisma.user.findUniqueOrThrow({ where: { id: userB.id } })).passwordHash, /^scrypt\$14\$8\$5\$/, "legacy hash upgraded at login");
    step("a pre-upgrade scrypt hash (p=1) still logs in and is rehashed with the current parameters");

    // ---- 2. Tenant isolation: pages ----
    // Real HTTP status: on a production build the prerendered shell used to answer 200 before the page's notFound().
    const sitePages = (id: string) => [`/editor/${id}`, ...["domains", "messages", "apercu"].map((p) => `/dashboard/sites/${id}/${p}`)];
    const encodedA = `%${siteA.siteId.charCodeAt(0).toString(16)}${siteA.siteId.slice(1)}`;
    const marker404 = `e2e-${run}-A`;
    for (const path of [...sitePages(siteA.siteId), `/editor/${encodedA}`, ...sitePages(template.id), ...sitePages(`missing-${run}`)]) {
      const res = await b.goto(`${BASE}${path}`);
      assert.equal(res?.status(), 404, `B gets 404 on ${path}`);
      assert.ok(!(await b.content()).includes(marker404), `nothing of A's site on ${path}`);
    }
    for (const path of sitePages(siteA.siteId)) assert.equal((await a.goto(`${BASE}${path}`))?.status(), 200, `owner gets 200 on ${path}`);
    // Role and session version are read from the DB, so this admin needs a row; its cookie is signed here.
    const admin = await prisma.user.create({ data: enrolledAdmin(emailAdmin, await hashPassword(PW_B)).data });
    const cookieAdmin = `${SESSION_COOKIE}=${encodeSession({ uid: admin.id, role: "ADMIN", mcp: false, sv: admin.sessionVersion })}`;
    for (const path of [...sitePages(siteA.siteId), `/editor/${template.id}`]) {
      const res = await fetch(`${BASE}${path}`, { headers: { cookie: cookieAdmin }, redirect: "manual" });
      assert.equal(res.status, 200, `admin gets 200 on ${path}`);
      assert.ok(!(await res.text()).includes("NEXT_HTTP_ERROR_FALLBACK;404"), `admin gets the page itself on ${path}`);
    }
    step("owner and admin get 200 on the same pages");
    await b.goto(`${BASE}/admin/sites`);
    assert.equal(new URL(b.url()).pathname, "/dashboard", "client redirected away from /admin");
    const scrape = await b.request.post(`${BASE}/api/admin/scrape`, { data: { mode: "urls", urls: ["example.com"] } });
    assert.equal(scrape.status(), 401, "client refused on admin API");
    assert.ok(!(await b.content()).includes(`e2e-${run}-A`), "B's dashboard does not list A's site");
    step("B gets 404 on A's editor/domains/messages/apercu, on a template's and on a missing site's; /admin and /api/admin refuse a client");

    // ---- 3. Tenant isolation + editor lock: tampered server-action requests ----
    await b.goto(`${BASE}/editor/${siteB.siteId}`);
    await b.getByRole("button", { name: "Publier" }).first().waitFor({ timeout: 120_000 });
    const aBefore = await pageJson(siteA.siteId);
    assert.match(await publish(b, (args) => (args[0] = siteA.siteId)), /pas été publiée/, "B cannot save into A's site");
    assert.match(await publish(b, (args) => (args[0] = template.id)), /pas été publiée/, "B cannot save into a template");
    assert.equal(await pageJson(siteA.siteId), aBefore, "A's pages untouched");
    step("B's save requests retargeted at A's site or a template are refused, nothing written");

    await a.goto(`${BASE}/editor/${siteA.siteId}`);
    await a.getByRole("button", { name: "Publier" }).first().waitFor({ timeout: 120_000 });
    assert.match(await publish(a), /Page publiée/, "owner can publish");
    assert.match(await publish(a, (args) => args[2].content.reverse()), /pas été publiée/, "reordering refused");
    assert.match(await publish(a, (args) => args[2].content.pop()), /pas été publiée/, "deleting a section refused");
    assert.match(await publish(a, (args) => args[2].content.push({ ...args[2].content[0], props: { ...args[2].content[0].props, id: "x" } })), /pas été publiée/, "inserting refused");
    for (const evil of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "data:text/html,<script>alert(1)</script>"]) {
      assert.match(await publish(a, (args) => (args[2].content[0].props.e2eLink = evil)), /pas été publiée/, `${evil} refused`);
    }
    // Inline (contentEditable) edit in the canvas, with a <script> payload: saved as plain text, never executed.
    const canvas = a.frameLocator("#preview-frame");
    const inline = canvas.locator("[data-puck-overlay-portal][contenteditable]").first();
    await a.getByRole("button", { name: "texte", exact: true }).click();
    await inline.hover({ force: true }); // Puck turns contentEditable on while hovered/focused
    await inline.and(canvas.locator('[contenteditable="plaintext-only"]')).waitFor();
    const script = `<script>window.__xss=2</script>e2e-inline-${run}`;
    await inline.fill(script);
    assert.match(await publish(a), /Page publiée/, "inline edit publishes");
    // Case-insensitive: Puck reads innerText, so text shown in CSS uppercase is stored uppercased.
    assert.ok((await pageJson(siteA.siteId)).toLowerCase().includes(`e2e-inline-${run}`), "inline edit stored");
    const marker = `<img src=x onerror="window.__xss=1">e2e-${run}`;
    assert.match(await publish(a, (args) => (args[2].root.props.title = marker)), /Page publiée/, "HTML in text is stored as text");
    const stored = await pageJson(siteA.siteId);
    assert.ok(!/javascript:|data:text/i.test(stored), "no hostile URL stored");
    step("owner publishes and edits inline; reorder/delete/insert and javascript:/data: URLs refused server-side");

    // ---- 3b. Proposals: an admin's save on a client site never reaches Page; only the owner decides ----
    {
      const ctxAdmin = await browser.newContext();
      await ctxAdmin.addCookies([{ name: SESSION_COOKIE, value: cookieAdmin.slice(SESSION_COOKIE.length + 1), url: BASE }]);
      const ad = await ctxAdmin.newPage();
      await ad.goto(`${BASE}/editor/${siteA.siteId}`);
      await ad.getByRole("button", { name: "Proposer" }).waitFor({ timeout: 120_000 });
      const aLive = await pageJson(siteA.siteId);
      // Whatever the browser sends, the server picks the mode: a client-owned site only gets a proposal.
      const propose = async (tamper?: (args: Args) => void) => {
        const isAction = (r: { method(): string; headers(): Record<string, string> }) => r.method() === "POST" && !!r.headers()["next-action"];
        const handler = async (route: Route) => {
          const req = route.request();
          if (!isAction(req) || !tamper) return route.continue();
          const args = JSON.parse(req.postData()!) as Args;
          tamper(args);
          await route.continue({ postData: JSON.stringify(args) });
        };
        await ad.route("**/editor/**", handler);
        const done = ad.waitForResponse((r) => isAction(r.request()));
        await ad.getByRole("button", { name: "Proposer" }).click({ force: true });
        await done;
        const status = ad.getByRole("status").filter({ hasText: /Proposition enregistrée|pas été enregistrée/ });
        await status.waitFor({ timeout: 15_000 });
        await ad.unroute("**/editor/**", handler);
        return (await status.textContent()) ?? "";
      };
      assert.match(await propose((args) => (args[2].root.props.title = `admin ${run}`)), /Proposition enregistrée/);
      assert.equal(await pageJson(siteA.siteId), aLive, "admin save on a client site: Page rows untouched");
      assert.equal((await prisma.siteProposal.findUniqueOrThrow({ where: { siteId: siteA.siteId } })).status, "PENDING");
      assert.match(await propose((args) => (args[2].content[0].props.e2eLink = "javascript:alert(1)")), /pas été enregistrée/, "javascript: refused in a proposal");
      assert.match(await propose((args) => args[2].content.reverse()), /pas été enregistrée/, "reorder refused in a proposal");
      assert.ok(!JSON.stringify((await prisma.siteProposal.findUniqueOrThrow({ where: { siteId: siteA.siteId } })).pages).includes("javascript:"), "nothing hostile stored");
      await ctxAdmin.close();

      // B: 404 on A's proposal pages, and its own decision requests retargeted at A change nothing.
      for (const path of [`/dashboard/sites/${siteA.siteId}/proposition`, `/dashboard/sites/${siteA.siteId}/apercu?version=proposition`]) {
        assert.equal((await b.goto(`${BASE}${path}`))?.status(), 404, `B gets 404 on ${path}`);
      }
      const bHome = JSON.parse(await pageJson(siteB.siteId)).find((r: { slug: string }) => r.slug === "/").puckData;
      await saveProposalPage(siteB.siteId, "/", bHome, admin.id);
      for (const button of ["Refuser", "Accepter et publier"]) {
        await b.goto(`${BASE}/dashboard/sites/${siteB.siteId}/proposition`);
        await b.getByRole("button", { name: button }).click();
        const retarget = (route: Route) => {
          const req = route.request();
          if (req.method() !== "POST" || !req.headers()["next-action"]) return route.continue();
          const args = JSON.parse(req.postData()!) as string[];
          args[0] = siteA.siteId;
          return route.continue({ postData: JSON.stringify(args) });
        };
        await b.route("**/dashboard/**", retarget);
        const done = b.waitForResponse((r) => r.request().method() === "POST" && !!r.request().headers()["next-action"]);
        await b.getByRole("dialog").getByRole("button", { name: button }).click();
        await done;
        await b.unroute("**/dashboard/**", retarget);
        assert.equal((await prisma.siteProposal.findUniqueOrThrow({ where: { siteId: siteA.siteId } })).status, "PENDING", `B's ${button} retargeted at A: A's proposal still pending`);
        assert.equal(await pageJson(siteA.siteId), aLive, `B's ${button} retargeted at A: A's pages untouched`);
      }
      assert.equal((await prisma.siteProposal.findUniqueOrThrow({ where: { siteId: siteB.siteId } })).status, "PENDING", "B's own proposal untouched by the retargeted calls");

      // The profile action only ever writes the session's own row, whatever the form carries.
      await b.goto(`${BASE}/dashboard/profil`);
      await b.evaluate((target) => {
        const form = document.querySelector("form")!;
        form.insertAdjacentHTML("afterbegin", `<input type="hidden" name="userId" value="${target}">`);
      }, userA.id);
      await b.locator('[name="firstName"]').fill("Bruno");
      await b.locator('[name="lastName"]').fill("Test");
      await b.locator('[name="restaurantName"]').fill(`e2e-${run} B`);
      await b.getByRole("button", { name: "Enregistrer" }).click();
      await b.getByText("Profil mis à jour.").waitFor();
      assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: userA.id } })).firstName, profileA.firstName, "A's name untouched");
      assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: userB.id } })).firstName, "Bruno");
      step("admin saves on a client site become proposals (Page untouched, hostile payloads refused); B gets 404 on A's proposal and its retargeted decisions change nothing; profile writes only its own row");
    }

    // ---- 4. Preview tokens: live render, then real 404s ----
    const { previewToken } = await issuePreviewToken(siteA.siteId);
    const ok = await a.request.get(`${BASE}/preview/${previewToken}`);
    assert.equal(ok.status(), 200, "valid token renders");
    const html = await ok.text();
    assert.ok(!html.includes("contenteditable"), "read-only (no inline-edit markup)");
    assert.ok(!html.includes(marker) && html.includes("&lt;img src=x"), "stored HTML is escaped in the rendered title");
    const anon = await browser.newContext();
    const pa = await anon.newPage();
    await pa.goto(`${BASE}/preview/${previewToken}`);
    assert.equal(await pa.evaluate(() => (window as { __xss?: number }).__xss), undefined, "no script execution from stored HTML");
    const low = html.toLowerCase();
    assert.ok(!low.includes(script) && low.includes(`&lt;script&gt;window.__xss=2&lt;/script&gt;e2e-inline-${run}`), "inline <script> rendered as inert text");
    await anon.close();
    assert.equal((await a.request.get(`${BASE}/preview/${"x".repeat(43)}`)).status(), 404, "junk token 404");
    assert.equal((await a.request.get(`${BASE}/preview/${previewToken}/nope`)).status(), 404, "unknown page 404");
    await prisma.site.update({ where: { id: siteA.siteId }, data: { previewExpiresAt: new Date(Date.now() - 1000) } });
    assert.equal((await a.request.get(`${BASE}/preview/${previewToken}`)).status(), 404, "expired token 404");
    const fresh = await issuePreviewToken(siteA.siteId);
    assert.equal((await a.request.get(`${BASE}/preview/${previewToken}`)).status(), 404, "regenerated: old token 404");
    await revokePreviewToken(siteA.siteId);
    assert.equal((await a.request.get(`${BASE}/preview/${fresh.previewToken}`)).status(), 404, "revoked token 404");
    step("preview renders read-only with a live token; junk/unknown page/expired/regenerated/revoked are HTTP 404");

    // Public pages are cached per domain ("use cache", cacheLife max): claiming, removing or moving a domain must refresh them.
    const domain = `e2e-${run}.example.test`;
    const aText = `e2e-inline-${run}`;
    // Status alone can't tell: production sends the prerendered 200 shell before notFound() (as on /preview), so check content.
    assert.ok(!(await publicHome(domain)).html.includes(aText), "unclaimed domain (cached as missing)");
    const addDomain = async (pg: Page, siteId: string) => {
      await pg.goto(`${BASE}/dashboard/sites/${siteId}/domains`);
      await pg.locator('[name="domain"]').fill(domain);
      await pg.getByRole("button", { name: "Ajouter le domaine" }).click();
      await pg.getByRole("button", { name: `Retirer ${domain}` }).waitFor();
      assert.ok(!(await publicHome(domain)).html.includes(aText), "an unverified claim serves nothing");
      // No real DNS here: the TXT proof is stubbed in the DB, « Vérifier » then refreshes the cached page.
      await prisma.customDomain.update({ where: { domain }, data: { verified: true } });
      await pg.getByRole("button", { name: `Vérifier ${domain}` }).click();
      await pg.getByText("Vérifié", { exact: true }).waitFor();
    };
    await addDomain(a, siteA.siteId);
    const claimed = await publicHome(domain);
    assert.ok(claimed.status === 200 && claimed.html.includes(aText), "claimed domain serves A's page, not the cached 404");
    await a.getByRole("button", { name: `Retirer ${domain}` }).click();
    await a.getByRole("button", { name: `Retirer ${domain}` }).waitFor({ state: "detached" });
    assert.ok(!(await publicHome(domain)).html.includes(aText), "removed domain stops serving A's cached page");
    await addDomain(b, siteB.siteId);
    const moved = await publicHome(domain);
    assert.ok(moved.status === 200 && !moved.html.includes(aText), "domain moved to B serves B's site, never A's cached page");
    step("unverified claims serve nothing; verified claim, removal and move to another site refresh the cached public page");

    // ---- 4b. Forged server-action calls and uploads: every site-scoped action and route, B against A ----
    {
      const domainsB = `/dashboard/sites/${siteB.siteId}/domains`;
      const editorB = `/editor/${siteB.siteId}`;
      const dA = await prisma.customDomain.create({ data: { domain: `e2e-${run}-a.example.test`, siteId: siteA.siteId } });
      const aDomains = () => prisma.customDomain.findMany({ where: { siteId: siteA.siteId }, orderBy: { domain: "asc" } }).then((r) => JSON.stringify(r));
      await b.goto(`${BASE}${domainsB}`);
      // Controls on B's own site: the forged calls do work, so the refusals below come from the guards.
      const ctl = `e2e-${run}-b2.example.test`;
      await forge(b, domainsB, "addDomainAction", [siteB.siteId, "$K1"], { domain: ctl });
      const ctlRow = await prisma.customDomain.findUnique({ where: { domain: ctl } });
      assert.equal(ctlRow?.siteId, siteB.siteId, "control: forged addDomainAction works on B's own site");
      const before = await aDomains();
      const stray = `e2e-${run}-x.example.test`;
      await forge(b, domainsB, "addDomainAction", [siteA.siteId, "$K1"], { domain: stray });
      // A's domain id replayed with A's siteId (guard) and with B's own siteId (composed where { id, siteId }).
      for (const site of [siteA.siteId, siteB.siteId]) {
        await forge(b, domainsB, "verifyDomainAction", [site, dA.id]);
        await forge(b, domainsB, "removeDomainAction", [site, dA.id]);
      }
      assert.equal(await aDomains(), before, "A's domains untouched: nothing added, verified or removed");
      assert.equal(await prisma.customDomain.count({ where: { domain: stray } }), 0, "no domain added to A");
      await forge(b, domainsB, "removeDomainAction", [siteB.siteId, ctlRow!.id]);
      assert.equal(await prisma.customDomain.count({ where: { domain: ctl } }), 0, "control: forged removeDomainAction works on B's own domain");

      // Editor actions: A's home differs from its delivered version, so a restore that got through would change it.
      const home = await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: siteA.siteId, slug: "/" } }, select: { puckData: true, delivered: true } });
      assert.notEqual(JSON.stringify(home.delivered), JSON.stringify(home.puckData), "precondition: A's home is restorable");
      const aPages = await pageJson(siteA.siteId);
      const proposal = JSON.stringify(await prisma.siteProposal.findUnique({ where: { siteId: siteA.siteId } }));
      await b.goto(`${BASE}${editorB}`);
      await forge(b, editorB, "restoreDeliveredAction", [siteA.siteId, "/"]);
      await forge(b, editorB, "discardProposalAction", [siteA.siteId]);
      await forge(b, editorB, "savePageAction", [siteA.siteId, "/", JSON.parse(aPages)[0].puckData]);
      assert.equal(await pageJson(siteA.siteId), aPages, "A's pages untouched by forged restore/save");
      assert.equal(JSON.stringify(await prisma.siteProposal.findUnique({ where: { siteId: siteA.siteId } })), proposal, "A's proposal untouched by a forged discard");

      // POST /api/media: siteId comes from the form, so it is checked against the session (404, nothing stored).
      const png = { name: "x.png", mimeType: "image/png", buffer: Buffer.from([0x89, ...Buffer.from("PNG\r\n\x1a\n"), 0]) };
      const upload = (siteId: string) => b.request.post(`${BASE}/api/media`, { headers: { origin: BASE }, multipart: { siteId, file: png } });
      const aMedia = await prisma.media.count({ where: { siteId: siteA.siteId } });
      for (const siteId of [siteA.siteId, template.id]) assert.equal((await upload(siteId)).status(), 404, "B can't upload to another site");
      assert.equal(await prisma.media.count({ where: { siteId: siteA.siteId } }), aMedia, "nothing stored for A");
      const own = await upload(siteB.siteId);
      assert.equal(own.status(), 201, "control: B uploads to its own site");
      const { url } = (await own.json()) as { url: string };
      const served = await b.request.get(`${BASE}${url}`);
      assert.equal(served.headers()["content-security-policy"], "default-src 'none'; sandbox", "uploaded media served sandboxed");
      assert.equal(served.headers()["x-content-type-options"], "nosniff");
      assert.match(served.headers()["strict-transport-security"] ?? "", /max-age=/);
      await prisma.media.deleteMany({ where: { siteId: siteB.siteId } }); // Media.siteId is SetNull: the site cleanup would orphan it
      await prisma.rateLimit.deleteMany({ where: { key: { in: mediaChecks(userB.id, siteB.siteId).map(([k]) => k) } } });
      step("forged calls to add/verify/remove domain, restore, discard and save, and uploads, from B to A's site: refused, nothing written (controls on B's own site pass)");
    }

    // ---- 5. Password change revokes other sessions ----
    const oldCookie = (await ctxA.cookies()).find((c) => c.name === "session")!;
    const other = await browser.newContext();
    await other.addCookies([oldCookie]); // e.g. a second device, or a stolen cookie
    const stale = await other.newPage(); // editor already open on the other device when the password changes
    await stale.goto(`${BASE}/editor/${siteA.siteId}`);
    await stale.getByRole("button", { name: "Publier" }).first().waitFor({ timeout: 120_000 });
    await a.goto(`${BASE}/change-password`);
    await submit(a, { current: PW_A, password: PW_A2, confirm: PW_A2 }, "Enregistrer");
    assert.equal(new URL(a.url()).pathname, "/dashboard", "password changed, this tab stays signed in");
    const op = await other.newPage();
    await op.goto(`${BASE}/dashboard`);
    await op.waitForURL(/\/login/, { timeout: 15_000 }); // sessionVersion bump; a production build redirects from the streamed page, not by HTTP
    const aBeforeStale = await pageJson(siteA.siteId);
    await stale.getByRole("button", { name: "Publier" }).first().click({ force: true });
    await stale.waitForURL(/\/login/, { timeout: 15_000 }); // requireUser() redirects the stale action to /login
    assert.equal(await pageJson(siteA.siteId), aBeforeStale, "nothing written by the stale session");
    await other.close();
    await ctxA.clearCookies();
    await a.goto(`${BASE}/login`);
    await submit(a, { email: emailA, password: PW_A }, "Se connecter");
    assert.match(a.url(), /error=1/, "old password refused");
    await submit(a, { email: emailA, password: PW_A2 }, "Se connecter");
    await emailCode(a, emailA);
    assert.equal(new URL(a.url()).pathname, "/dashboard", "new password works");
    step("password change kills the old cookie (pages and saves); old password refused; new one logs in");

    // ---- 5b. Trusted device, then forgot password ----
    await ctxA.clearCookies({ name: SESSION_COOKIE }); // logged out, device still remembered
    await a.goto(`${BASE}/login`);
    await submit(a, { email: emailA, password: PW_A2 }, "Se connecter");
    assert.equal(new URL(a.url()).pathname, "/dashboard", "trusted device: no code asked");
    assert.ok(!(await names(ctxA)).includes(MFA_COOKIE), "no challenge on a trusted device");
    const fresh5 = await browser.newContext();
    const n5 = await fresh5.newPage();
    await n5.goto(`${BASE}/login`);
    await submit(n5, { email: emailA, password: PW_A2 }, "Se connecter");
    assert.equal(new URL(n5.url()).pathname, "/mfa/email", "another browser is asked for the code");
    assert.ok(!(await names(fresh5)).includes(SESSION_COOKIE));
    step("a trusted device logs in without a code; a browser without the device cookie gets /mfa/email");

    const forgot = async (email: string) => {
      await n5.goto(`${BASE}/forgot-password`);
      await submit(n5, { email }, "Envoyer le lien");
      return { url: n5.url(), text: await n5.locator("body").innerText() };
    };
    const mailsA = mailsTo(emailA);
    const [nobody, known] = [await forgot(unknownEmail), await forgot(emailA)];
    assert.deepEqual(nobody, known, "same page for an unknown and a known address");
    assert.match(known.text, /Si un compte existe pour cette adresse/);
    const resetToken = await mailMatch(emailA, /\/reset-password\?token=([\w-]+)/, mailsA); // waits for the after() send
    assert.ok(mailsTo(emailA) > mailsA, "the known address got the reset mail");
    assert.equal(mailsTo(unknownEmail), 0, "nothing sent to an unknown address");
    const resetWith = async (pw: string) => {
      await n5.goto(`${BASE}/reset-password?token=${resetToken}`);
      await submit(n5, { password: pw, confirm: pw }, "Enregistrer le mot de passe");
      return n5.url();
    };
    assert.match(await resetWith(PW_A3), /\/login\?reset=1$/, "reset link works");
    assert.match(await resetWith(`${PW_A3}-again`), /\/reset-password\?error=invalid$/, "second use refused");
    await fresh5.close();
    await a.goto(`${BASE}/dashboard`);
    await a.waitForURL(/\/login/, { timeout: 15_000 }); // sessionVersion bumped by the reset
    await submit(a, { email: emailA, password: PW_A3 }, "Se connecter");
    assert.equal(new URL(a.url()).pathname, "/mfa/email", "the old device cookie no longer skips the code");
    await emailCode(a, emailA);
    assert.equal(new URL(a.url()).pathname, "/dashboard");
    step("forgot password: same page for an unknown address; the link works once (then error=invalid); the old session goes to /login and the device cookie no longer skips the code");

    // ---- 6. Response headers ----
    const res = await a.request.get(`${BASE}/login`);
    const h = res.headers();
    for (const k of ["content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"]) {
      assert.ok(h[k], `${k} present`);
    }
    assert.match(h["content-security-policy"], /frame-ancestors 'self'/);
    assert.equal(h["x-content-type-options"], "nosniff");
    step("security headers present on live responses");

    // ---- 7. Admin MFA lifecycle ----
    const PW_M = `e2e-${run}-mfa-Pass-1`;
    const PW_M2 = `e2e-${run}-mfa-Pass-2-new`;
    const mfaMail = (n: string) => `e2e-${run}-mfa-${n}@example.test`;
    const track = <T extends { id: string; email: string }>(u: T) => (mfaUsers.push({ id: u.id, email: u.email }), u);
    const resetMfaBuckets = (id: string) =>
      prisma.rateLimit.deleteMany({ where: { key: { in: LOOPBACK.flatMap((ip) => mfaChecks(id, ip).map(([k]) => k)) } } });
    const urls: string[] = [];
    const tokens: string[] = [];
    // The suite does ~25 loopback logins; the login:ip bucket is 30 / 15 min.
    await prisma.rateLimit.deleteMany({ where: { key: { in: LOOPBACK.flatMap((ip) => (ip ? [rateKey("login:ip", ip)] : [])) } } });
    const mfaCtx = async () => {
      const c = await browser.newContext();
      const pg = await c.newPage();
      pg.on("framenavigated", (f) => f === pg.mainFrame() && urls.push(f.url()));
      return { c, pg };
    };
    const mfaLogin = async (pg: Page, email: string, pw: string) => {
      await pg.goto(`${BASE}/login`);
      await pg.getByLabel("Adresse e-mail").fill(email);
      await pg.getByLabel("Mot de passe").fill(pw);
      await pg.getByRole("button", { name: "Se connecter" }).click();
      await pg.waitForURL((u) => u.pathname !== "/login" || u.search.includes("error"), { timeout: 15_000 });
      await pg.waitForLoadState("networkidle");
      tokens.push(...(await pg.context().cookies()).filter((k) => k.name === MFA_COOKIE).map((k) => k.value));
    };
    /** Production redirects some streamed pages client-side after the 200 shell, so wait for the URL. */
    const onPath = async (pg: Page, path: string, msg: string) => {
      await pg.waitForURL((u) => u.pathname === path, { timeout: 15_000 }).catch(() => {});
      assert.equal(new URL(pg.url()).pathname, path, msg);
    };
    /** Submit a code on /mfa/verify and wait for the answer (a refusal stays on /mfa/verify?error=code). */
    const sendCode = async (pg: Page, code: string) => {
      if (!pg.url().includes("/mfa/verify") || pg.url().includes("error=")) await pg.goto(`${BASE}/mfa/verify`);
      await pg.getByLabel("Code à 6 chiffres ou code de secours").fill(code);
      await pg.getByRole("button", { name: "Vérifier" }).click();
      await pg.waitForURL((u) => u.pathname !== "/mfa/verify" || u.search.includes("error"), { timeout: 15_000 });
      await pg.waitForLoadState("networkidle");
    };
    /** A code from a step with >= 3 s left, so it can't expire between computing and checking it. */
    const totpNow = async (key: string) => {
      const left = 30000 - (Date.now() % 30000);
      if (left < 3000) await new Promise((r) => setTimeout(r, left + 200));
      return hotp(base32Decode(key), totpStep(Date.now()));
    };
    const noLeak = (text: string, secrets: string[], where: string) => {
      for (const sec of secrets) assert.ok(!text.includes(sec), `${where} leaks a secret`);
      assert.ok(!/\b[A-Z2-7]{4}-[A-Z2-7]{4}-[A-Z2-7]{4}-[A-Z2-7]{4}\b/.test(text), `${where} shows a backup code`);
      assert.ok(!/[0-9a-f]{64}/.test(text), `${where} shows a 64-hex hash`);
    };

    const backups = newBackupCodes();
    const enrolled = enrolledAdmin(mfaMail("enrolled"), await hashPassword(PW_M));
    enrolled.data.mfaBackupCodes = backups.map(hashBackupCode);
    const E = track(await prisma.user.create({ data: enrolled.data }));
    const E_SECRET = enrolled.secret;

    // 1. Password alone gives a challenge, never a session.
    const e1 = await mfaCtx();
    await mfaLogin(e1.pg, E.email, PW_M);
    assert.equal(new URL(e1.pg.url()).pathname, "/mfa/verify");
    const ck = await names(e1.c);
    assert.ok(ck.includes(MFA_COOKIE) && !ck.includes(SESSION_COOKIE), "challenge cookie only");
    await e1.pg.goto(`${BASE}/admin/sites`);
    assert.match(e1.pg.url(), /\/login\?next=/, "/admin/sites needs a session");
    await e1.pg.goto(`${BASE}/mfa/setup`);
    await onPath(e1.pg, "/login", "/mfa/setup refused for an enrolled admin");
    step("admin password step sets mfa_challenge and no session; /admin/sites and /mfa/setup send to /login");

    // 2. Wrong codes: 5 refused, the 6th trips the rate limit and drops the challenge.
    await resetMfaBuckets(E.id);
    await mfaLogin(e1.pg, E.email, PW_M);
    for (let i = 0; i < 5; i++) {
      await sendCode(e1.pg, "000000");
      assert.match(e1.pg.url(), /\/mfa\/verify\?error=code/, `wrong code ${i + 1} refused`);
    }
    await sendCode(e1.pg, "000000");
    assert.match(e1.pg.url(), /\/login\?error=rate/, "6th attempt throttled");
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: E.id } })).mfaChallengeHash, null, "challenge dropped");
    assert.ok(!(await names(e1.c)).includes(MFA_COOKIE), "challenge cookie cleared");
    await resetMfaBuckets(E.id);
    await prisma.rateLimit.deleteMany({ where: { key: { in: LOOPBACK.map((ip) => rateKey("login:email-ip", `${E.email}|${ip ?? "-"}`)) } } });
    step("5 wrong codes refused, the 6th goes to /login?error=rate and the DB challenge is null");

    // 3. Valid code, then the same code again in a new login (replay).
    await mfaLogin(e1.pg, E.email, PW_M);
    const code = await totpNow(E_SECRET);
    await sendCode(e1.pg, code);
    assert.equal(new URL(e1.pg.url()).pathname, "/admin/sites");
    const ck3 = await names(e1.c);
    assert.ok(ck3.includes(SESSION_COOKIE) && !ck3.includes(MFA_COOKIE), "session set, challenge cleared");
    noLeak(await (await e1.pg.request.get(`${BASE}/admin/sites`)).text(), [E_SECRET, ...backups], "/admin/sites");
    const e2 = await mfaCtx();
    await mfaLogin(e2.pg, E.email, PW_M);
    await sendCode(e2.pg, code);
    assert.match(e2.pg.url(), /\/mfa\/verify\?error=code/, "same code, same step: refused");
    assert.ok(!(await names(e2.c)).includes(SESSION_COOKIE), "no session after a replay");
    step("valid code opens /admin/sites (session set, challenge cleared); replaying it in a new login is refused");

    // 4. Backup code: once.
    await resetMfaBuckets(E.id);
    await sendCode(e2.pg, backups[0].toLowerCase());
    assert.equal(new URL(e2.pg.url()).pathname, "/admin/sites", "backup code accepted");
    const e3 = await mfaCtx();
    await mfaLogin(e3.pg, E.email, PW_M);
    await sendCode(e3.pg, backups[0]);
    assert.match(e3.pg.url(), /\/mfa\/verify\?error=code/, "backup code is single-use");
    const dbE = await prisma.user.findUniqueOrThrow({ where: { id: E.id } });
    assert.equal(dbE.mfaBackupCodes.length, 9);
    const hashes = [...dbE.mfaBackupCodes, ...(dbE.mfaChallengeHash ? [dbE.mfaChallengeHash] : [])];
    noLeak(await (await e3.pg.request.get(`${BASE}/mfa/verify`)).text(), [E_SECRET, ...backups, ...hashes], "/mfa/verify");
    await e3.pg.goto(`${BASE}/change-password`);
    await onPath(e3.pg, "/login", "/change-password refuses a verify challenge");
    step("a backup code works once, then is refused");

    // 5. Unenrolled admin with a temporary password: challenge -> change password -> enroll.
    const U = track(await prisma.user.create({ data: { email: mfaMail("fresh"), passwordHash: await hashPassword(PW_M), role: "ADMIN", mustChangePassword: true } }));
    const u1 = await mfaCtx();
    await mfaLogin(u1.pg, U.email, PW_M);
    assert.equal(new URL(u1.pg.url()).pathname, "/change-password");
    const ck5 = await names(u1.c);
    assert.ok(ck5.includes(MFA_COOKIE) && !ck5.includes(SESSION_COOKIE), "challenge only");
    const uHash = (await prisma.user.findUniqueOrThrow({ where: { id: U.id } })).passwordHash;
    noLeak(await (await u1.pg.request.get(`${BASE}/change-password`)).text(), [E_SECRET, ...backups, ...hashes, PW_M, uHash, ...uHash.split("$").filter((x) => x.length > 8)], "/change-password");
    await u1.pg.goto(`${BASE}/admin/sites`);
    await onPath(u1.pg, "/login", "challenge is not a session");
    await mfaLogin(u1.pg, U.email, PW_M);
    const oldSv = (await prisma.user.findUniqueOrThrow({ where: { id: U.id } })).sessionVersion;
    await u1.pg.getByLabel("Mot de passe actuel").fill(PW_M);
    await u1.pg.getByLabel("Nouveau mot de passe (10 caractères minimum)").fill(PW_M2);
    await u1.pg.getByLabel("Confirmer le nouveau mot de passe").fill(PW_M2);
    await u1.pg.getByRole("button", { name: "Enregistrer" }).click();
    await u1.pg.waitForURL(/\/mfa\/setup$/, { timeout: 15_000 });
    const key = ((await u1.pg.locator("#mfa-key").textContent()) ?? "").replace(/\s/g, "");
    assert.match(key, /^[A-Z2-7]{32}$/, "setup key shown");
    await u1.pg.getByLabel("Code à 6 chiffres").fill(await totpNow(key));
    await u1.pg.getByRole("button", { name: "Activer" }).click();
    await u1.pg.getByText("Vos codes de secours").waitFor({ timeout: 15_000 });
    const shown = (await u1.pg.locator("li.font-mono, ul.font-mono li").allTextContents()).map((c) => c.trim());
    assert.equal(shown.length, 10, "10 backup codes");
    assert.ok(shown.every((c) => /^[A-Z2-7]{4}(-[A-Z2-7]{4}){3}$/.test(c)));
    const ck5b = await names(u1.c);
    assert.ok(ck5b.includes(SESSION_COOKIE) && !ck5b.includes(MFA_COOKIE), "session after enrollment");
    const forged = await mfaCtx();
    await forged.c.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: U.id, role: "ADMIN", mcp: true, sv: oldSv }), url: BASE }]);
    await forged.pg.goto(`${BASE}/admin/sites`);
    await onPath(forged.pg, "/login", "cookie with the pre-change sv is dead");
    await u1.pg.goto(`${BASE}/mfa/setup`);
    await onPath(u1.pg, "/login", "no pending secret left after enrollment");
    assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: U.id } })).mfaChallengeHash, null);
    step("unenrolled admin: change-password with the challenge only -> /mfa/setup -> 10 codes + session; stale-sv cookie and /mfa/setup afterwards -> /login");

    // 5b. Enrollment is throttled too: 5 wrong codes refused on /mfa/setup, the 6th drops the challenge.
    const W = track(await prisma.user.create({ data: { email: mfaMail("enroll-rate"), passwordHash: await hashPassword(PW_M), role: "ADMIN", mustChangePassword: false } }));
    const w1 = await mfaCtx();
    await mfaLogin(w1.pg, W.email, PW_M);
    await onPath(w1.pg, "/mfa/setup", "unenrolled admin goes to /mfa/setup");
    const enrollTry = async () => {
      await w1.pg.getByLabel("Code à 6 chiffres").fill("000000");
      await Promise.all([
        w1.pg.waitForResponse((r) => r.request().method() === "POST", { timeout: 15_000 }),
        w1.pg.getByRole("button", { name: "Activer" }).click(),
      ]);
    };
    for (let i = 0; i < 5; i++) {
      await enrollTry();
      await w1.pg.getByText("Code invalide").waitFor({ timeout: 15_000 });
      assert.equal(new URL(w1.pg.url()).pathname, "/mfa/setup", `wrong enrollment code ${i + 1} refused`);
    }
    await enrollTry();
    await w1.pg.waitForURL(/\/login\?error=rate/, { timeout: 15_000 });
    const wRow = await prisma.user.findUniqueOrThrow({ where: { id: W.id } });
    assert.equal(wRow.mfaChallengeHash, null, "enroll challenge dropped");
    assert.equal(wRow.totpEnabledAt, null, "nothing enrolled");
    assert.ok(!(await names(w1.c)).includes(MFA_COOKIE), "challenge cookie cleared");
    await resetMfaBuckets(W.id);
    await prisma.rateLimit.deleteMany({ where: { key: { in: LOOPBACK.map((ip) => rateKey("login:email-ip", `${W.email}|${ip ?? "-"}`)) } } });
    step("enrollment: 5 wrong codes refused on /mfa/setup, the 6th goes to /login?error=rate, challenge dropped, nothing enrolled");

    // 6. Forged session cookies.
    const V = track(await prisma.user.create({ data: { email: mfaMail("legacy"), passwordHash: await hashPassword(PW_M), role: "ADMIN", mustChangePassword: false } }));
    const f1 = await mfaCtx();
    await f1.c.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: V.id, role: "ADMIN", mcp: false, sv: V.sessionVersion }), url: BASE }]);
    await f1.pg.goto(`${BASE}/admin/sites`);
    await onPath(f1.pg, "/login", "pre-deploy admin cookie without MFA refused");
    const f2 = await mfaCtx();
    const token = encodeChallenge({ uid: E.id, sv: E.sessionVersion, nonce: "x", purpose: "verify", next: null });
    await f2.c.addCookies([{ name: SESSION_COOKIE, value: token, url: BASE }]);
    await f2.pg.goto(`${BASE}/admin/sites`);
    await onPath(f2.pg, "/login", "a challenge token is not a session");
    step("forged session for an unenrolled admin and a challenge token used as session both end on /login");

    // 7. Clients never see TOTP: the e-mail code, then the session.
    const C = track(await prisma.user.create({ data: { email: mfaMail("client"), passwordHash: await hashPassword(PW_M), role: "CLIENT", mustChangePassword: false } }));
    const c1 = await mfaCtx();
    await mfaLogin(c1.pg, C.email, PW_M);
    await emailCode(c1.pg, C.email, false);
    assert.equal(new URL(c1.pg.url()).pathname, "/dashboard");
    const ck7 = await names(c1.c);
    assert.ok(ck7.includes(SESSION_COOKIE) && !ck7.includes(MFA_COOKIE) && !ck7.includes(DEVICE_COOKIE), "session, challenge cleared, no device cookie when unticked");
    step("client login: e-mail code (never TOTP), then session on /dashboard; « remember » unticked sets no device cookie");

    // 7b. An admin's password reset still ends on the TOTP step.
    const r7 = await mfaCtx();
    const mailsE = mailsTo(E.email);
    await r7.pg.goto(`${BASE}/forgot-password`);
    await submit(r7.pg, { email: E.email }, "Envoyer le lien");
    await r7.pg.goto(`${BASE}/reset-password?token=${await mailMatch(E.email, /\/reset-password\?token=([\w-]+)/, mailsE)}`);
    await submit(r7.pg, { password: PW_M2, confirm: PW_M2 }, "Enregistrer le mot de passe");
    assert.match(r7.pg.url(), /\/login\?reset=1$/);
    // A valid device cookie for this admin (current sv, the app's attributes) must not skip TOTP.
    const svE = (await prisma.user.findUniqueOrThrow({ where: { id: E.id } })).sessionVersion;
    await r7.c.addCookies([{ name: DEVICE_COOKIE, value: encodeDevice({ uid: E.id, sv: svE }), url: BASE, httpOnly: true, sameSite: "Lax", expires: Math.floor(Date.now() / 1000) + 30 * 86400 }]);
    await mfaLogin(r7.pg, E.email, PW_M2);
    assert.equal(new URL(r7.pg.url()).pathname, "/mfa/verify", "admin goes to TOTP after a reset, even with a valid device cookie");
    assert.ok(!(await names(r7.c)).includes(SESSION_COOKIE), "no session from the reset nor the device cookie");
    step("an admin who reset the password, holding a valid device cookie, lands on /mfa/verify, no session");

    // 8. Nothing sensitive in any visited URL (the HTML / RSC checks ran above).
    const secrets = [E_SECRET, key, ...backups, ...shown, ...hashes, ...tokens];
    for (const u of urls) {
      for (const sec of secrets) assert.ok(!u.includes(sec), `URL leaks a secret: ${u}`);
      assert.ok(!u.includes(MFA_COOKIE) && !/[0-9a-f]{64}/.test(u), `URL carries a token: ${u}`);
    }
    step(`no secret, backup code, hash or challenge in ${urls.length} visited URLs, nor in the HTML/RSC of /admin/sites, /mfa/verify and /change-password`);

    // 9. The client form gets no secret prop.
    assert.ok(readFileSync(join(__dirname, "../src/app/mfa/setup/page.tsx"), "utf8").includes("<EnrollForm />"), "EnrollForm takes no props");
    step("EnrollForm is rendered without props (key and QR come from the server page)");

    assert.equal(await pageJson(template.id), templateBefore, "template pages untouched by the whole run");
    step("template untouched");
    completed = true;
  } finally {
    await browser.close();
    const users = await prisma.user.findMany({ where: { OR: [{ email: { in: [emailA, emailB, emailC, emailAdmin] } }, { email: { startsWith: `e2e-${run}-mfa-` } }] }, select: { id: true } });
    await prisma.site.deleteMany({ where: { name: { startsWith: `e2e-${run}-` } } }); // pages/domains/messages cascade
    await prisma.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } });
    const ips = ["-", "::1", "127.0.0.1", "::ffff:127.0.0.1"];
    const keys = [emailA, emailB, emailC, badEmail, unknownEmail].flatMap((e) => [rateKey("signup:email", e), rateKey("login:email", e), rateKey("reset:email", e), ...ips.map((ip) => rateKey("login:email-ip", `${e}|${ip}`))]);
    // The local signup:ip (5/h) and login:ip (30/15 min) buckets would otherwise block the next run; only loopback addresses are reset.
    keys.push(...users.map((u) => rateKey("pwchange:uid", u.id)), ...ips.slice(1).flatMap((ip) => [rateKey("signup:ip", ip), rateKey("login:ip", ip), rateKey("reset:ip", ip), rateKey("resetsubmit:ip", ip)]));
    // Clients now pass the e-mail code: its attempt buckets (mfaChecks), resend and per-challenge buckets.
    keys.push(...users.flatMap((u) => [...LOOPBACK.flatMap((ip) => mfaChecks(u.id, ip).map(([k]) => k)), ...emailSendChecks(u.id).map(([k]) => k)]), ...nonces.map(emailCodeKey));
    // Decoy challenges (taken-address signup): their uid matches no user, so their buckets are listed from the cookie.
    const decoyKeys = decoyUids.flatMap((uid) => [...LOOPBACK.flatMap((ip) => mfaChecks(uid, ip).map(([k]) => k)), ...emailSendChecks(uid).map(([k]) => k)]);
    keys.push(...decoyKeys);
    const decoyRows = await prisma.rateLimit.count({ where: { key: { in: decoyKeys } } });
    keys.push(
      ...mfaUsers.flatMap((u) => [
        ...LOOPBACK.flatMap((ip) => mfaChecks(u.id, ip).map(([k]) => k)),
        rateKey("pwchange:uid", u.id),
        rateKey("login:email", u.email),
        rateKey("reset:email", u.email),
        ...LOOPBACK.map((ip) => rateKey("login:email-ip", `${u.email}|${ip ?? "-"}`)),
      ]),
    );
    // This run's reset, resend and per-challenge buckets: a full run must have written some (else "gone" proves nothing).
    const flowKeys = keys.filter((k) => /^(reset|resetsubmit|emailsend|emailcode):/.test(k));
    const flowRows = await prisma.rateLimit.count({ where: { key: { in: flowKeys } } });
    await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } });
    assert.equal(await prisma.user.count({ where: { email: { startsWith: `e2e-${run}-` } } }), 0, "cleanup: users");
    assert.equal(await prisma.site.count({ where: { name: { startsWith: `e2e-${run}-` } } }), 0, "cleanup: sites");
    if (completed) assert.ok(flowRows > 0, "cleanup: reset/emailsend/emailcode buckets existed before deletion");
    if (completed) assert.ok(decoyRows > 0, "cleanup: decoy mfa/emailsend buckets existed before deletion");
    assert.equal(await prisma.rateLimit.count({ where: { key: { in: keys } } }), 0, "cleanup: rate-limit rows (incl. reset:*, resetsubmit:*, emailsend:*, emailcode:*)");
    console.log("  ✓ cleanup: synthetic users, sites and their rate-limit rows deleted");
  }
}

// CJS output (no top-level await), so the test body runs inside main().
main()
  .then(() => console.log("security e2e ok"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
