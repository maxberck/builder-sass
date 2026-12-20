// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/dashboards.e2e.ts
// Every dashboard page (admin, client, login) in a real browser: no console error (so no hydration mismatch), no sideways
// scroll, full-radius controls, site images. Synthetic users and site are deleted at the end (finally). SHOTS=<folder> saves screenshots.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type BrowserContextOptions } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { enrolledAdmin } from "./mfa-fixture";
import { cloneSite } from "../src/lib/site-admin";
import { saveProposalPage } from "../src/lib/proposals";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const MARK = `Comptoir ${run}`;
type Role = "ADMIN" | "CLIENT";

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { isTemplate: true }, select: { id: true } });
  const create = (role: Role) => prisma.user.create({ data: role === "ADMIN" ? enrolledAdmin(`e2e-${run}-admin@example.test`).data : { email: `e2e-${run}-client@example.test`, passwordHash: "x", role, mustChangePassword: false } });
  const users = { ADMIN: await create("ADMIN"), CLIENT: await create("CLIENT") };
  const trialUser = await prisma.user.create({ data: { email: `e2e-${run}-trial@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  const browser = await chromium.launch();
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: users.CLIENT.id });
    assert.ok(clone.ok);
    const id = clone.siteId;
    await prisma.customDomain.create({ data: { siteId: id, domain: `www.e2e-${run}.example` } });
    await prisma.contactMessage.create({ data: { siteId: id, senderName: "Léa", senderEmail: "lea@example.test", message: "Bonjour,\nune table pour quatre ?", sourcePath: "/contact" } });
    // The client's own text on the home page, so its image can be told apart.
    const home = await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: id, slug: "/" } } });
    const data = home.puckData as { content: { type: string; props: Record<string, unknown> }[] };
    data.content.find((b) => b.type === "Navbar")!.props.brand = MARK;
    await prisma.page.update({ where: { id: home.id }, data: { puckData: data as object } });
    // A pending proposal, so the comparison page has something to show (stored as the admin's own edit of the home page).
    await saveProposalPage(id, "/", JSON.parse(JSON.stringify(data)), users.ADMIN.id);
    await prisma.order.create({ data: { userId: users.CLIENT.id, cuisine: "Belge", clientele: "Familles", siteId: id } });
    const site = [`/dashboard/sites/${id}/domains`, `/dashboard/sites/${id}/messages`, `/dashboard/sites/${id}/proposition`];
    const PAGES: [Role | null, string[]][] = [
      ["ADMIN", ["/admin/sites", "/admin/clients", `/admin/clients/${users.CLIENT.id}`, "/admin/scraper", ...site]],
      ["CLIENT", ["/dashboard", ...site, "/dashboard/profil", "/change-password"]],
      [null, ["/login", "/login?mode=signup"]],
    ];
    const VIEWS: [string, BrowserContextOptions][] = [
      ["desktop", { viewport: { width: 1440, height: 900 } }],
      ["phone", { viewport: { width: 375, height: 800 }, reducedMotion: "reduce" }],
      ["narrow", { viewport: { width: 320, height: 700 } }],
    ];
    for (const [view, options] of VIEWS) {
      for (const [role, paths] of PAGES) {
        const ctx = await browser.newContext(options);
        if (role) await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: users[role].id, role, mcp: false, sv: users[role].sessionVersion }), url: BASE }]);
        for (const path of paths) {
          const p = await ctx.newPage();
          const errors: string[] = [];
          p.on("pageerror", (e) => errors.push(e.message));
          p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
          await p.goto(`${BASE}${path}`, { timeout: 120_000 });
          await p.locator("h1").waitFor();
          await p.waitForLoadState("networkidle");
          await p.waitForTimeout(300);
          const what = `${view} ${role ?? "visitor"} ${path.replace(id, "<id>")}`;
          if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${what.replace(/[^a-z]+/gi, "-")}.png`, fullPage: !path.endsWith("/admin/sites") && path !== "/admin/clients" });
          assert.deepEqual(errors, [], `${what}: no page or console error`);
          assert.equal(new URL(p.url()).pathname, path.split("?")[0], `${what}: not redirected`);
          assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${what}: no horizontal scroll`);
          // Site images: the client's card, and the first one of the catalog, show the site's own home page.
          if (path === "/dashboard" || path === "/admin/sites") {
            const image = p.locator("[data-site-preview]").first();
            await image.scrollIntoViewIfNeeded();
            await p.waitForFunction(() => document.querySelector("[data-site-preview]")!.getAttribute("data-site-preview") === "ready", null, { timeout: 60_000 });
            const site = image.frameLocator("iframe").locator(".site-theme");
            assert.ok((await site.innerText()).length > 100, `${what}: the image shows the site`);
            if (role === "CLIENT") assert.ok((await site.textContent())?.includes(MARK), `${what}: …as it is now, the client's own text`);
            assert.equal(await image.frameLocator("iframe").locator("script").count(), 0, `${what}: …without its scripts`);
            const [box, frame] = [(await image.boundingBox())!, (await image.locator("iframe").boundingBox())!];
            assert.ok(box.height > 100 && Math.abs(frame.width - box.width) < 3 && frame.height >= box.height - 3, `${what}: …fills its box`);
          }
          // Received orders (the shared database may hold real ones too): counted for an admin, never shown to a client.
          const badge = p.getByRole("link", { name: /^clients, \d+ commandes? reçues?$/ });
          if (role === "ADMIN") {
            const n = await prisma.order.count({ where: { status: "RECEIVED" } });
            assert.equal(await badge.getAttribute("aria-label"), `clients, ${n} commande${n > 1 ? "s reçues" : " reçue"}`, `${what}: order badge`);
            assert.equal(await badge.locator("[data-badge]").innerText(), String(n), `${what}: badge number`);
          } else assert.equal(await p.locator("[data-badge]").count(), 0, `${what}: no badge`);
          if (path === "/admin/clients") assert.match(await p.locator("tbody tr").first().innerText(), /Commande reçue/, `${what}: received orders first`);
          if (path === `/admin/clients/${users.CLIENT.id}`)
            assert.equal(await p.getByRole("link", { name: "Ouvrir le site" }).getAttribute("href"), `/editor/${id}`, `${what}: link to the order's site`);
          const square = await p.locator("main").locator("button:not(:is(h2, h4) button), [class*='h-9']:is(a, select), [data-slot=badge]").evaluateAll((els) =>
            els.filter((e) => e.getClientRects().length && parseFloat(getComputedStyle(e).borderTopLeftRadius) < e.getBoundingClientRect().height / 2 - 1).map((e) => e.outerHTML.slice(0, 120)));
          assert.deepEqual(square, [], `${what}: full-radius controls`);
          await p.close();
        }
        await ctx.close();
      }
      console.log(`  ✓ ${view}: every page clean, site images shown`);
    }
    // A client with no site: the dashboard makes a trial site and shows its card (no domains, no messages), at three widths.
    for (const [view, options] of VIEWS) {
      const ctx = await browser.newContext(options);
      await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: trialUser.id, role: "CLIENT", mcp: false, sv: trialUser.sessionVersion }), url: BASE }]);
      const p = await ctx.newPage();
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(`${BASE}/dashboard`, { timeout: 120_000 });
      await p.getByRole("heading", { name: /Site d.essai/ }).waitFor();
      assert.equal(await p.getByRole("link", { name: /Domaines|Messages/ }).count(), 0, `${view} trial: no domains or messages link`);
      await p.getByRole("button", { name: "Essayer un autre modèle" }).click();
      await p.getByRole("button", { name: /braise/i }).click();
      await p.getByText("Vos modifications d'essai seront perdues").waitFor();
      await p.getByRole("button", { name: "Remplacer mon essai" }).click();
      await p.waitForURL(/\/dashboard$/);
      await p.getByRole("heading", { name: /Site d.essai/ }).waitFor();
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${view} trial: no horizontal scroll`);
      assert.deepEqual(errors, [], `${view} trial: no page error`);
      await ctx.close();
    }
    assert.equal(await prisma.site.count({ where: { ownerId: trialUser.id, isTrial: true } }), 1, "one trial site, replaced not added");
    console.log("  ✓ trial card: picker replaces the trial");
    // A site's image is its owner's and the admins': another client's site, a visitor and an empty site give none.
    {
      const ctx = await browser.newContext();
      const image = async (siteId: string) => (await ctx.request.get(`${BASE}/dashboard/sites/${siteId}/apercu`)).text();
      assert.ok(!(await image(id)).includes(MARK), "visitor: no image");
      await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: users.CLIENT.id, role: "CLIENT", mcp: false, sv: users.CLIENT.sessionVersion }), url: BASE }]);
      assert.match(await image(id), new RegExp(MARK), "its client: the image");
      assert.ok(!(await image(template.id)).includes("data-motion="), "a client: no image of a site they do not own");
      await prisma.page.deleteMany({ where: { siteId: id, slug: "/" } });
      const p = await ctx.newPage();
      await p.goto(`${BASE}/dashboard`);
      await p.getByText("Aperçu indisponible").waitFor({ timeout: 60_000 });
      console.log("  ✓ site images: owner only, a plain notice without a home page");
    }
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } }); // pages, domain and message cascade
    await prisma.site.deleteMany({ where: { ownerId: trialUser.id } });
    await prisma.user.deleteMany({ where: { id: { in: [users.ADMIN.id, users.CLIENT.id, trialUser.id] } } });
    await prisma.$disconnect();
  }
  console.log("dashboards e2e ok");
}

main().catch((e) => { console.error(e); process.exit(1); });
