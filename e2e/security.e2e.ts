// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/security.e2e.ts
// Also run it on a production build (dev serves no prerendered shell, so HTTP statuses differ): `npx next build && npx next start -p 3199`, then E2E_BASE=http://localhost:3199.
// Live security lifecycle in a real browser: signup/login, cookie flags, open redirects, password change + session revocation,
// tenant isolation (pages + tampered server-action requests), editor lock, hostile URLs, preview tokens, headers.
// Synthetic users/sites are named e2e-<run> and always deleted at the end (finally).
import assert from "node:assert/strict";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { get } from "node:http";
import { chromium, type Page, type Route } from "playwright";
import { encodeSession, hashPassword, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { rateKey } from "../src/lib/rate-limit";
import { cloneSite, issuePreviewToken, revokePreviewToken } from "../src/lib/site-admin";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const emailA = `e2e-${run}-a@example.test`;
const emailB = `e2e-${run}-b@example.test`;
const emailAdmin = `e2e-${run}-admin@example.test`;
const badEmail = `e2e-${run}-not-an-email`;
const PW_A = `e2e-${run}-pass-A1`;
const PW_A2 = `e2e-${run}-pass-A2-new`;
const PW_B = `e2e-${run}-pass-B1`;
const step = (s: string) => console.log(`  ✓ ${s}`);

async function submit(page: Page, fields: Record<string, string>, button: string) {
  // Bypass the browser's own checks (type=email, minLength) so the server-side validation is what's tested.
  await page.evaluate(() => document.querySelectorAll("form").forEach((f) => (f.noValidate = true)));
  for (const [name, value] of Object.entries(fields)) await page.locator(`[name="${name}"]`).first().fill(value);
  const before = page.url();
  await page.getByRole("button", { name: button }).click();
  await page.waitForURL((u) => u.href !== before, { timeout: 15_000 });
  await page.waitForLoadState("networkidle");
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
  try {
    // ---- 1. Registration, validation, cookie flags, open redirects ----
    const ctxA = await browser.newContext();
    const a = await ctxA.newPage();
    await a.goto(`${BASE}/login?mode=signup`);
    await submit(a, { email: badEmail, password: PW_A }, "Créer mon compte");
    assert.match(a.url(), /error=invalid/, "invalid email refused server-side");
    await a.goto(`${BASE}/login?mode=signup`);
    await submit(a, { email: emailA, password: "short" }, "Créer mon compte");
    assert.match(a.url(), /error=length/, "weak password refused server-side");
    step("signup rejects invalid email and weak password");

    await a.goto(`${BASE}/login?mode=signup&next=//example.com`);
    assert.equal(await a.locator('input[name="next"]').count(), 0, "page drops a protocol-relative next");
    await forgeNext(a, "//example.com");
    await submit(a, { email: emailA, password: PW_A }, "Créer mon compte");
    assert.equal(new URL(a.url()).origin, BASE, "forged next=//example.com stays on the app");
    assert.equal(new URL(a.url()).pathname, "/dashboard");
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

    const ctxB = await browser.newContext();
    const b = await ctxB.newPage();
    for (const evil of ["//example.com", "/\\example.com", "https://example.com", "javascript:alert(1)", "/\t/example.com"]) {
      await ctxB.clearCookies();
      await b.goto(`${BASE}/login`);
      await forgeNext(b, evil);
      await submit(b, { email: emailB, password: PW_B }, "Se connecter");
      assert.equal(new URL(b.url()).origin, BASE, `login next=${JSON.stringify(evil)} stays on the app`);
    }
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
    const admin = await prisma.user.create({ data: { email: emailAdmin, passwordHash: await hashPassword(PW_B), role: "ADMIN", mustChangePassword: false } });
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
    step("domain claim, removal and move to another site refresh the cached public page");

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
    assert.equal(new URL(a.url()).pathname, "/dashboard", "new password works");
    step("password change kills the old cookie (pages and saves); old password refused; new one logs in");

    // ---- 6. Response headers ----
    const res = await a.request.get(`${BASE}/login`);
    const h = res.headers();
    for (const k of ["content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"]) {
      assert.ok(h[k], `${k} present`);
    }
    assert.match(h["content-security-policy"], /frame-ancestors 'self'/);
    assert.equal(h["x-content-type-options"], "nosniff");
    step("security headers present on live responses");

    assert.equal(await pageJson(template.id), templateBefore, "template pages untouched by the whole run");
    step("template untouched");
  } finally {
    await browser.close();
    const users = await prisma.user.findMany({ where: { email: { in: [emailA, emailB, emailAdmin] } }, select: { id: true } });
    await prisma.site.deleteMany({ where: { name: { startsWith: `e2e-${run}-` } } }); // pages/domains/messages cascade
    await prisma.user.deleteMany({ where: { id: { in: users.map((u) => u.id) } } });
    const ips = ["-", "::1", "127.0.0.1", "::ffff:127.0.0.1"];
    const keys = [emailA, emailB, badEmail].flatMap((e) => [rateKey("signup:email", e), rateKey("login:email", e), ...ips.map((ip) => rateKey("login:email-ip", `${e}|${ip}`))]);
    // The local signup:ip (5/h) and login:ip (30/15 min) buckets would otherwise block the next run; only loopback addresses are reset.
    keys.push(...ips.slice(1).flatMap((ip) => [rateKey("signup:ip", ip), rateKey("login:ip", ip)]));
    await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } });
    assert.equal(await prisma.user.count({ where: { email: { startsWith: `e2e-${run}-` } } }), 0, "cleanup: users");
    assert.equal(await prisma.site.count({ where: { name: { startsWith: `e2e-${run}-` } } }), 0, "cleanup: sites");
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
