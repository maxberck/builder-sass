// Run: start the app with the fake Storage and the outbox (never the real Storage, never a real e-mail; values set in the shell, empty
// included, beat the env file, an unset one is filled from it):
//   RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx next dev -p 3100
// then: RESEND_API_KEY= SUPABASE_URL=http://localhost:54399 SUPABASE_SECRET_KEY=fake MAIL_OUTBOX=$PWD/.mail-outbox.jsonl npx tsx --conditions=react-server --env-file=.env e2e/order.e2e.ts
// (this test starts the fake Storage on :54399 itself and refuses to run with a Resend key or another SUPABASE_URL)
// Order journey (project B): landing « commander » → login → signup + e-mail code → form with the model; field error keeps the typed
// values; 2 uploads survive a reload; « Retirer » aborts an upload in flight; send → confirmation, admin mail, dashboard; another
// client sees nothing and can't submit the first one's file; admin sees the order, downloads a file, « Marquer livrée » disabled
// without a site; cron route auth. Plus the entry points at 4 sizes. Synthetic users and rate-limit rows are deleted (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser, type Page, type Route } from "playwright";
import { decodeChallenge, encodeSession, MFA_COOKIE, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { emailCodeKey, emailSendChecks, mfaChecks, orderSubmitChecks, orderUploadChecks, rateKey } from "../src/lib/rate-limit";
import { FEATURED_DEMO_IDS } from "../src/lib/demo";
import { RESTAURANTS } from "../prisma/restaurants";
import { startFakeStorage } from "./fake-storage";
import { enrolledAdmin } from "./mfa-fixture";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const FAKE_PORT = 54399;
const FAKE = `http://localhost:${FAKE_PORT}`;
const run = randomUUID().slice(0, 8);
const emailA = `e2e-${run}-a@example.test`;
const emailB = `e2e-${run}-b@example.test`;
const emailAdmin = `e2e-${run}-admin@example.test`;
const PW_A = `e2e-${run}-pass-A1`;
const RESTO = `e2e-${run} resto`;
const LOOPBACK = [null, "::1", "127.0.0.1", "::ffff:127.0.0.1"];
const OUTBOX = process.env.MAIL_OUTBOX ?? join(process.cwd(), ".mail-outbox.jsonl");
const SIZES = [[390, 844], [844, 390], [768, 1024], [1440, 900]] as const;
const step = (s: string) => console.log(`  ✓ ${s}`);
const nonces: string[] = [];
const PHOTO = "photo-salle-comptoir-soir-IMG_20261218_204512.jpg"; // long, unbroken: must not widen a phone screen

type Mail = { to: string; subject?: string; text: string };
const mails = (to: string): Mail[] =>
  (existsSync(OUTBOX) ? readFileSync(OUTBOX, "utf8").trim().split("\n").filter(Boolean) : []).map((l) => JSON.parse(l) as Mail).filter((m) => m.to === to);
async function waitMail(to: string, pred: (m: Mail) => boolean): Promise<Mail> {
  for (let i = 0; i < 75; i++) {
    const m = mails(to).find(pred);
    if (m) return m;
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.fail(`no matching mail to ${to} in ${OUTBOX}`);
}

/** Objects the fake Storage holds under a prefix (server endpoint, fake apikey). */
async function fakeList(prefix: string): Promise<string[]> {
  const res = await fetch(`${FAKE}/storage/v1/object/list/commandes`, { method: "POST", headers: { apikey: "fake", "Content-Type": "application/json" }, body: JSON.stringify({ prefix }) });
  return ((await res.json()) as { name: string }[]).map((o) => o.name);
}

const sessionCookie = (u: { id: string; role: string; sessionVersion: number }) =>
  [{ name: SESSION_COOKIE, value: encodeSession({ uid: u.id, role: u.role as "ADMIN" | "CLIENT", mcp: false, sv: u.sessionVersion }), url: BASE }];

async function newPage(browser: Browser, w = 390, h = 844) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => sessionStorage.setItem("socle-intro", "1")); // skip the landing intro
  return ctx.newPage();
}

/** Is the element the topmost thing at its centre (nothing laid over it)? */
const onTop = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && !!hit && (hit === el || el.contains(hit));
  });

async function entryPoints(browser: Browser) {
  const featured = RESTAURANTS.find((r) => r.id === FEATURED_DEMO_IDS[1])!;
  const other = RESTAURANTS.find((r) => !(FEATURED_DEMO_IDS as readonly string[]).includes(r.id))!;
  const key = (r: typeof featured) => r.domain.replace(/\.localhost$/, "");
  for (const [w, h] of SIZES) {
    const page = await newPage(browser, w, h);
    await page.goto(`${BASE}/#exemples`);
    await page.waitForLoadState("networkidle");
    // « commander » hit area ≥ 44 px tall (its ::after), the card layout untouched.
    const order = page.getByRole("link", { name: /^Commander le modèle/ }).last();
    await order.focus();
    await page.waitForTimeout(300); // focus jumps the pinned stage to the scene's place
    const hit = await order.evaluate((el) => {
      const r = el.getBoundingClientRect();
      // Inline arrow: tsx would wrap a named one in __name(), undefined in the page.
      return [-21, 21].every((dy) => { const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2 + dy); return !!e && (e === el || el.contains(e)); });
    });
    assert.ok(hit, `${w}×${h}: « commander » answers 21 px above and below its centre (≥ 44 px target)`);
    // « Autre style »: next in tab order after the last card's « commander », on screen and not covered.
    await page.keyboard.press("Tab");
    await page.waitForTimeout(300);
    const focused = await page.evaluate(() => document.activeElement?.textContent ?? "");
    assert.match(focused, /Aucun ne vous ressemble/, `${w}×${h}: Tab reaches « Autre style »`);
    assert.ok(await onTop(page, 'a[href="/commander"]'), `${w}×${h}: « Autre style » visible and not covered`);
    // Floating button: on a featured demo, never over a site link or button (top of the page and bottom); absent elsewhere.
    for (const y of ["top", "bottom"] as const) {
      await page.goto(`${BASE}/demo/${key(featured)}`);
      await page.waitForLoadState("networkidle");
      if (y === "bottom") {
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(400);
      }
      const btn = page.locator('[data-order-dock] a[href^="/commander"]');
      assert.equal(await btn.getAttribute("href"), `/commander?modele=${key(featured)}`, "button points at the model");
      // On a phone it waits (hidden) until the hero's buttons scroll up; elsewhere, and at the page's end, it is shown.
      const shown = await btn.isVisible();
      assert.equal(shown, y === "bottom" || w >= 640, `${w}×${h} ${y}: floating button ${shown ? "shown" : "hidden"}`);
      const covered = await btn.evaluate((b) => {
        const r = b.getBoundingClientRect();
        if (getComputedStyle(b).visibility === "hidden") return [];
        return [...document.querySelectorAll("a, button, input, select, textarea")]
          .filter((e) => e !== b && !b.contains(e))
          .map((e) => ({ e, q: e.getBoundingClientRect() }))
          .filter(({ q }) => q.width > 0 && q.height > 0 && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)
          .map(({ e }) => (e.textContent ?? e.tagName).trim().slice(0, 40));
      });
      assert.deepEqual(covered, [], `${w}×${h} ${y}: the floating button covers no site control`);
    }
    if (w >= 640) {
      // Keyboard focus shows on the dark Kuro page: outline and ring change from the resting state (WCAG 2.4.7).
      await page.evaluate(() => scrollTo(0, 0));
      const btn = page.locator('[data-order-dock] a[href^="/commander"]');
      const look = () => btn.evaluate((b) => { const c = getComputedStyle(b); return `${c.outlineStyle} ${c.outlineColor} ${c.outlineWidth} | ${c.boxShadow}`; });
      const rest = await look();
      await btn.focus();
      await page.waitForTimeout(400); // the pill's 200 ms transition
      assert.ok(await btn.evaluate((b) => b.matches(":focus-visible")), "focus-visible on the floating button");
      const focused = await look();
      assert.notEqual(focused, rest, `${w}×${h}: focused button looks different (${rest} → ${focused})`);
      assert.match(focused, /^solid rgb\(255, 255, 255\)/, "white outline on focus");
    }
    assert.equal((await page.goto(`${BASE}/demo/${key(other)}`))?.status(), 404, "anonymous: a non-featured demo is a 404");
    assert.equal((await page.goto(`${BASE}/demo/${key(featured)}`))?.status(), 200, "anonymous: a featured demo is public");
    await page.goto(`${BASE}/demo/${key(other)}`);
    await page.waitForLoadState("networkidle");
    assert.equal(await page.getByRole("link", { name: "Commander ce modèle" }).count(), 0, "no button on a non-featured demo");
    assert.equal(await page.locator("[data-order-dock]").count(), 0);
    await page.context().close();
  }
  step("entry points at 390×844, 844×390, 768×1024, 1440×900: « commander » target ≥ 44 px, « Autre style » reachable by Tab and uncovered, floating button on a featured demo only and over no site control");
}

async function main() {
  // Never a real e-mail nor the real Storage: the test loads the same env file as the app (an empty RESEND_API_KEY beats it).
  assert.ok(!process.env.RESEND_API_KEY?.trim(), "RESEND_API_KEY must be empty: run with RESEND_API_KEY= (mail goes to the outbox)");
  assert.equal(process.env.SUPABASE_URL && new URL(process.env.SUPABASE_URL).origin, FAKE, `SUPABASE_URL must be the fake Storage (${FAKE})`);
  const fake = await startFakeStorage(FAKE_PORT);
  const browser = await chromium.launch();
  const admin = await prisma.user.create({ data: enrolledAdmin(emailAdmin).data });
  let uidA = "";
  let uidB = "";
  try {
    // Shared dev DB: the cron call below must not mark a real order purged (its files live in the real Storage).
    const due = await prisma.order.count({ where: { status: { in: ["DELIVERED", "CANCELLED"] }, filesPurgedAt: null, statusAt: { lt: new Date(Date.now() - 30 * 86_400_000) } } });
    assert.equal(due, 0, "no real order is due for purge (the cron call would mark it purged)");

    await entryPoints(browser);

    // ---- 1. Landing → « commander » → login → signup → form with the model ----
    const a = await newPage(browser);
    await a.goto(`${BASE}/`);
    await a.waitForLoadState("networkidle");
    const first = a.getByRole("link", { name: /^Commander le modèle/ }).first();
    const href = (await first.getAttribute("href"))!;
    const modelKey = new URL(href, BASE).searchParams.get("modele")!;
    const model = RESTAURANTS.find((r) => r.domain.replace(/\.localhost$/, "") === modelKey)!;
    assert.ok((FEATURED_DEMO_IDS as readonly string[]).includes(model.id), "first card is a featured demo");
    await first.click();
    await a.waitForURL((u) => u.pathname === "/login");
    assert.equal(new URL(a.url()).searchParams.get("next"), href, "login keeps next=/commander?modele=…");
    assert.equal(new URL(a.url()).searchParams.get("mode"), "signup", "a new restaurateur lands on the sign-up tab");
    for (const [n, v] of Object.entries({ email: emailA, password: PW_A, confirm: PW_A, firstName: "Alice", lastName: "Test", restaurantName: RESTO }))
      await a.locator(`[name="${n}"]`).first().fill(v);
    await a.getByRole("button", { name: "Créer mon compte" }).click();
    await a.waitForURL((u) => u.pathname === "/mfa/email", { timeout: 15_000 });
    const challenge = decodeChallenge((await a.context().cookies()).find((c) => c.name === MFA_COOKIE)?.value);
    if (challenge) nonces.push(challenge.nonce);
    const code = (await waitMail(emailA, (m) => /code de connexion\s*:\s*\d{6}/.test(m.text))).text.match(/code de connexion\s*:\s*(\d{6})/)![1];
    await a.getByLabel("Code à 6 chiffres").fill(code);
    await a.getByRole("button", { name: "Vérifier" }).click();
    await a.waitForURL((u) => u.pathname === "/commander", { timeout: 15_000 });
    await a.waitForLoadState("networkidle");
    assert.equal(new URL(a.url()).searchParams.get("modele"), modelKey, "back on the form of the chosen model");
    uidA = (await prisma.user.findUniqueOrThrow({ where: { email: emailA } })).id;
    assert.equal(await a.getByRole("region", { name: "Modèle choisi" }).getByText(model.name, { exact: true }).count(), 1, "model name shown");
    {
      const hidden = RESTAURANTS.find((r) => !(FEATURED_DEMO_IDS as readonly string[]).includes(r.id))!;
      assert.equal((await a.goto(`${BASE}/demo/${hidden.domain.replace(/\.localhost$/, "")}`))?.status(), 404, "a CLIENT session: a non-featured demo is a 404");
      await a.goBack();
      await a.waitForLoadState("networkidle");
    }
    step(`landing « commander » (${model.name}) → /login?mode=signup&next → signup + e-mail code → /commander?modele=${modelKey}`);

    // ---- 2. Send without cuisine: error at the field, typed values kept ----
    await a.locator('[name="clientele"]').fill("Familles le week-end");
    await a.locator('[name="notes"]').fill("Terrasse l'été");
    await a.evaluate(() => document.querySelectorAll("form").forEach((f) => (f.noValidate = true)));
    await a.getByRole("button", { name: "Envoyer ma commande" }).click();
    const err = a.locator("#cuisine-erreur");
    await err.waitFor({ timeout: 15_000 });
    assert.equal(await err.textContent(), "Type de cuisine : champ requis.");
    assert.equal(await a.locator("#cuisine").getAttribute("aria-invalid"), "true");
    assert.match((await a.locator("#cuisine").getAttribute("aria-describedby"))!, /cuisine-erreur/);
    assert.equal(await a.locator('[name="clientele"]').inputValue(), "Familles le week-end", "typed value kept");
    assert.equal(await a.locator('[name="notes"]').inputValue(), "Terrasse l'été", "typed value kept");
    assert.equal(await prisma.order.count({ where: { userId: uidA } }), 0, "nothing recorded");
    step("send without cuisine → « Type de cuisine : champ requis. » at the field (aria-invalid, described), typed values kept");

    // ---- 3. Two files, « Retirer » during an upload, reload keeps fields and files ----
    await a.locator('[name="cuisine"]').fill("Ramen et izakaya");
    const input = a.locator('input[type="file"]');
    await input.setInputFiles([
      { name: PHOTO, mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]) },
      { name: "carte.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%e2e\n") },
    ]);
    const list = a.getByRole("list", { name: "Fichiers joints" });
    await list.getByText(/· envoyé$/).nth(1).waitFor({ timeout: 15_000 });
    assert.equal(await list.getByRole("listitem").count(), 2);
    assert.ok(await a.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "a long file name doesn't widen the page at 390 px");
    // Hold the next PUT to Storage, then « Retirer » while it is in flight.
    let held: Route | null = null;
    const arrived = new Promise<void>((resolve) =>
      void a.route(`${FAKE}/**`, (route) => {
        if (route.request().method() !== "PUT") return route.continue();
        held = route;
        resolve();
      }),
    );
    const failed = a.waitForEvent("requestfailed", (r) => r.method() === "PUT" && r.url().startsWith(FAKE));
    await input.setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]) });
    await arrived;
    const submit = a.getByRole("button", { name: "Envoyer ma commande" });
    assert.ok(await submit.isDisabled(), "send disabled during an upload");
    await a.getByRole("button", { name: "Retirer logo.png" }).click();
    await failed; // the XHR was aborted
    await (held as Route | null)?.continue().catch(() => {}); // already aborted: nothing reaches the fake
    await a.unroute(`${FAKE}/**`);
    assert.equal(await list.getByRole("listitem").count(), 2, "logo removed from the list");
    assert.ok(await submit.isEnabled(), "send usable again");
    const stored = await fakeList(`${uidA}/`);
    assert.equal(stored.length, 1, "one form folder in Storage");
    const objs = await fakeList(`${uidA}/${stored[0]}/`);
    assert.equal(objs.filter((n) => n.endsWith(".png")).length, 0, "the aborted file never landed");
    assert.equal(objs.length, 2);
    step("2 files uploaded (JPG, PDF); « Retirer » during a held upload aborts the PUT, nothing lands, send usable again");

    await a.reload();
    await a.waitForLoadState("networkidle");
    assert.equal(await a.locator('[name="cuisine"]').inputValue(), "Ramen et izakaya", "field kept across reload");
    assert.equal(await a.locator('[name="clientele"]').inputValue(), "Familles le week-end");
    await list.getByText(/· envoyé$/).nth(1).waitFor({ timeout: 10_000 });
    assert.deepEqual((await list.locator("li p.truncate").allTextContents()).sort(), ["carte.pdf", PHOTO], "files kept across reload");
    step("reload: fields and both files still there (same uploadId)");

    // ---- 4. Send → confirmation, admin mail, dashboard ----
    await a.getByRole("button", { name: "Envoyer ma commande" }).click();
    await a.waitForURL((u) => u.searchParams.get("envoye") === "1", { timeout: 15_000 });
    await a.getByRole("heading", { name: "Commande envoyée." }).waitFor();
    const order = await prisma.order.findFirstOrThrow({ where: { userId: uidA } });
    assert.equal(order.demoId, model.id, "stored model id");
    assert.equal((order.files as unknown[]).length, 2, "2 files recorded");
    assert.equal(await a.evaluate((k) => sessionStorage.getItem(k), `commande:${uidA}`), null, "draft cleared");
    const mail = await waitMail(emailAdmin, (m) => m.subject === `Nouvelle commande — ${RESTO}`);
    assert.match(mail.text, new RegExp(`/admin/clients/${uidA}`), "mail links the client page");
    await a.goto(`${BASE}/dashboard`);
    await a.getByRole("heading", { name: "Commande reçue" }).waitFor();
    step("send → « Commande envoyée. », order stored (model, 2 files), draft cleared, admin mail « Nouvelle commande — … », /dashboard « Commande reçue »");

    // ---- 5. Another client: sees nothing, can't submit A's file ----
    const B = await prisma.user.create({ data: { email: emailB, passwordHash: "x", role: "CLIENT", mustChangePassword: false, restaurantName: `e2e-${run} B` } });
    uidB = B.id;
    const b = await newPage(browser);
    await b.context().addCookies(sessionCookie(B));
    await b.goto(`${BASE}/dashboard`);
    await b.waitForLoadState("networkidle");
    assert.equal(await b.getByText("Commande reçue").count(), 0, "B's dashboard shows no order");
    await b.goto(`${BASE}/commander`);
    await b.waitForLoadState("networkidle");
    assert.equal(await b.getByRole("button", { name: "Envoyer ma commande" }).count(), 1, "B gets an empty form, not A's order");
    for (const [n, v] of Object.entries({ cuisine: "Pizza", clientele: "Tous", styleWish: "Sobre" })) await b.locator(`[name="${n}"]`).fill(v);
    const aPath = (order.files as { path: string; name: string }[])[0].path;
    await b.locator('input[name="files"]').evaluate((el, p) => ((el as HTMLInputElement).value = JSON.stringify([{ path: p, name: "vol.jpg" }])), aPath);
    await b.getByRole("button", { name: "Envoyer ma commande" }).click();
    const fe = b.locator("#files-erreur");
    await fe.waitFor({ timeout: 15_000 });
    assert.equal(await fe.textContent(), "Fichier invalide.");
    assert.equal(await prisma.order.count({ where: { userId: uidB } }), 0, "B has no order");
    step("client B: no order on /dashboard nor /commander; submitOrderAction with A's file path → « Fichier invalide. », nothing stored");

    // ---- 6. Admin: section, download, statuses ----
    const ad = await newPage(browser, 1440, 900);
    await ad.context().addCookies(sessionCookie(admin));
    await ad.goto(`${BASE}/admin/clients/${uidA}`);
    await ad.waitForLoadState("networkidle");
    const section = ad.getByRole("region", { name: "Commande" });
    await section.getByText("Ramen et izakaya").waitFor();
    assert.equal(await section.getByText(model.name).count(), 1, "model shown");
    const dl = ad.waitForResponse((r) => r.url().startsWith(FAKE) && r.request().method() === "GET");
    await section.getByRole("button", { name: `Télécharger ${PHOTO}` }).click();
    const res = await dl;
    assert.equal(res.status(), 200, "download 200");
    assert.match((await res.headerValue("content-disposition")) ?? "", /^attachment;/, "forced download");
    assert.match((await res.headerValue("content-disposition")) ?? "", /photo-salle-comptoir/, "original name");
    await section.getByRole("button", { name: "Passer en préparation" }).click();
    const deliver = section.getByRole("button", { name: "Marquer livrée" });
    await deliver.waitFor({ timeout: 15_000 });
    assert.ok(await deliver.isDisabled(), "« Marquer livrée » disabled without a site");
    await section.getByText("Attribuez d'abord un site à ce client").waitFor();
    await a.goto(`${BASE}/dashboard`);
    await a.getByRole("heading", { name: "Votre site est en préparation" }).waitFor();
    step("admin fiche: order section, download 200 + content-disposition attachment from Storage, « Passer en préparation » → « Marquer livrée » disabled (no site); client dashboard follows");

    // ---- 7. Cron route ----
    const cron = (auth?: string) => fetch(`${BASE}/api/cron/purge-commandes`, { headers: auth ? { authorization: auth } : {} });
    assert.equal((await cron()).status, 401, "no auth → 401");
    assert.equal((await cron("Bearer wrong-secret")).status, 401, "wrong secret → 401");
    for (let i = 0; i < 2; i++) {
      const r = await cron(`Bearer ${process.env.CRON_SECRET}`);
      assert.equal(r.status, 200, `right secret → 200 (call ${i + 1})`);
      const body = (await r.json()) as { ok: boolean; orders: number; orphans: number };
      assert.deepEqual(body, { ok: true, orders: 0, orphans: 0 }, "nothing due: the fresh order's files stay");
    }
    assert.equal((await fakeList(`${uidA}/${stored[0]}/`)).length, 2, "the order's files are still in Storage");
    step("cron: 401 without / with a wrong Bearer, 200 { ok: true, orders: 0, orphans: 0 } twice with CRON_SECRET (not cached)");
  } finally {
    // A close that throws must not skip the cleanup (an enrolled e2e ADMIN left behind would get real order mails).
    await browser.close().catch(() => {});
    await fake.close().catch(() => {});
    const users = [uidA, uidB, admin.id].filter(Boolean);
    await prisma.user.deleteMany({ where: { id: { in: users } } }); // orders cascade
    const keys = [
      rateKey("signup:email", emailA), rateKey("login:email", emailA),
      ...LOOPBACK.flatMap((ip) => (ip ? [rateKey("signup:ip", ip)] : [])),
      ...users.flatMap((u) => [...LOOPBACK.flatMap((ip) => mfaChecks(u, ip).map(([k]) => k)), ...emailSendChecks(u).map(([k]) => k), ...orderUploadChecks(u).map(([k]) => k), ...orderSubmitChecks(u).map(([k]) => k)]),
      ...nonces.map(emailCodeKey),
    ];
    await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } });
    assert.equal(await prisma.user.count({ where: { email: { startsWith: `e2e-${run}-` } } }), 0, "cleanup: users");
    assert.equal(await prisma.order.count({ where: { userId: { in: users } } }), 0, "cleanup: orders");
    assert.equal(await prisma.rateLimit.count({ where: { key: { in: keys } } }), 0, "cleanup: rate-limit rows");
    console.log("  ✓ cleanup: synthetic users, orders and rate-limit rows deleted, fake Storage stopped");
  }
}

main()
  .then(() => console.log("order e2e ok"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
