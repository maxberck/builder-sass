// Run (app on :3100 first, or E2E_BASE=http://localhost:3199 on a production build):
//   npx tsx --conditions=react-server --env-file=.env e2e/proposals.e2e.ts
// Admin edits of a client's site are proposals: the admin « Proposer » on two pages leaves the live site and the public page
// untouched; the client compares, refuses (site intact), accepts (public page updated), and a proposal the client outdated by
// publishing can only be refused. Decisions at 1440 / 375 / 320 px. Synthetic users and site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { get } from "node:http";
import { chromium, type BrowserContextOptions, type Page } from "playwright";
import type { Data } from "@measured/puck";
import { savePage } from "../src/app/editor/[siteId]/pages";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { loadProposal, saveProposalPage } from "../src/lib/proposals";
import { cloneSite } from "../src/lib/site-admin";
import { enrolledAdmin } from "./mfa-fixture";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);

/** GET a public page as the client's custom domain (fetch can't set Host). */
const publicPage = (host: string, path = "/") =>
  new Promise<string>((resolve, reject) => {
    get(`${BASE}${path}`, { headers: { host } }, (res) => {
      let html = "";
      res.setEncoding("utf8").on("data", (c: string) => (html += c)).on("end", () => resolve(html.toLowerCase()));
    }).on("error", reject);
  });
const rows = (siteId: string) =>
  prisma.page.findMany({ where: { siteId }, orderBy: { slug: "asc" }, select: { slug: true, puckData: true, published: true } }).then((p) => JSON.stringify(p));

/** Watches page and console errors. */
function clean(p: Page) {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  return errors;
}

/** Types into the first inline text of the canvas (« Texte » on). Same as editor-pages.e2e.ts. */
async function edit(p: Page, text: string) {
  const canvas = p.frameLocator("#preview-frame");
  const tool = p.getByRole("button", { name: "texte", exact: true });
  if ((await tool.getAttribute("aria-pressed")) !== "true") await tool.click();
  const inline = canvas.locator("[data-puck-overlay-portal][contenteditable]").first();
  await inline.hover({ force: true });
  await inline.and(canvas.locator('[contenteditable="plaintext-only"]')).waitFor();
  await inline.fill(text);
}

/** The home page with its first Navbar brand replaced: a proposal saved server-side, as « Proposer » would. */
async function propose(siteId: string, adminId: string, brand: string) {
  const home = await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId, slug: "/" } } });
  const data = JSON.parse(JSON.stringify(home.puckData)) as Data;
  (data.content.find((b) => b.type === "Navbar")!.props as Record<string, unknown>).brand = brand;
  await saveProposalPage(siteId, "/", data, adminId);
}

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { id: "demo-resto-friterie", isTemplate: true }, select: { id: true } });
  const admin = await prisma.user.create({ data: enrolledAdmin(`e2e-${run}-admin@example.test`).data });
  const client = await prisma.user.create({ data: { email: `e2e-${run}-client@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false, firstName: "Léa" } });
  const browser = await chromium.launch();
  const cookie = (u: { id: string; role: string; sessionVersion: number }) =>
    [{ name: SESSION_COOKIE, value: encodeSession({ uid: u.id, role: u.role as "ADMIN" | "CLIENT", mcp: false, sv: u.sessionVersion }), url: BASE }];
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: client.id });
    assert.ok(clone.ok);
    const id = clone.siteId;
    const domain = `e2e-${run}.localhost`;
    await prisma.customDomain.create({ data: { domain, siteId: id, verified: true } });
    const live = await rows(id);
    // The page HTML changes per request (scripts, nonce): compare its texts instead.
    const home = await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: id, slug: "/" } } });
    const brandBefore = String((home.puckData as unknown as Data).content.find((b) => b.type === "Navbar")!.props.brand).toLowerCase();
    assert.ok((await publicPage(domain)).includes(brandBefore), "public page served on the domain");

    // ---- 1. Admin « Proposer » on two pages: Page rows and the public page stay as they were ----
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addCookies(cookie(admin));
      const p = await ctx.newPage();
      const errors = clean(p);
      for (const [slug, text] of [["/", `accueil proposé ${run}`], ["/carte", `carte proposée ${run}`]] as const) {
        await p.goto(`${BASE}/editor/${id}${slug === "/" ? "" : `?slug=${encodeURIComponent(slug)}`}`);
        await p.getByRole("button", { name: "Proposer" }).waitFor({ timeout: 120_000 });
        await p.frameLocator("#preview-frame").locator("[data-puck-component]").first().waitFor({ timeout: 60_000 });
        assert.equal(await p.getByRole("button", { name: "Publier" }).count(), 0, "no Publier for an admin on a client site");
        await p.getByText("Proposition pour Léa").waitFor();
        await edit(p, text);
        await p.getByRole("button", { name: "Proposer" }).click({ force: true });
        await p.getByRole("status").filter({ hasText: "Proposition enregistrée" }).waitFor({ timeout: 15_000 });
      }
      assert.equal(await rows(id), live, "Page rows untouched by the admin's proposal");
      const pub = await publicPage(domain);
      assert.ok(pub.includes(brandBefore) && !pub.includes(`proposé ${run}`), "public page untouched");
      const proposal = await loadProposal(id);
      assert.deepEqual(Object.keys(proposal!.pages).sort(), ["/", "/carte"]);
      assert.ok(JSON.stringify(proposal!.pages["/"].data).toLowerCase().includes(`accueil proposé ${run}`));
      // Reopened, the editor shows the proposed version.
      await p.goto(`${BASE}/editor/${id}`);
      await p.getByRole("button", { name: "Proposer" }).waitFor({ timeout: 120_000 });
      await p.frameLocator("#preview-frame").getByText(`accueil proposé ${run}`, { exact: false }).first().waitFor({ timeout: 60_000 });
      assert.deepEqual(errors, [], "admin editor: no page or console error");
      await ctx.close();
      step("admin proposes on two pages; live rows and public page unchanged; editor reopens on the proposal");
    }

    // ---- 2. Client decisions, one per screen ----
    const VIEWS: [string, BrowserContextOptions][] = [
      ["1440", { viewport: { width: 1440, height: 900 } }],
      ["375", { viewport: { width: 375, height: 800 }, reducedMotion: "reduce" }],
      ["320", { viewport: { width: 320, height: 700 } }],
    ];
    for (const [i, [view, options]] of VIEWS.entries()) {
      if (i > 0) await propose(id, admin.id, `marque ${view} ${run}`);
      const ctx = await browser.newContext(options);
      await ctx.addCookies(cookie(client));
      const p = await ctx.newPage();
      const errors = clean(p);
      await p.goto(`${BASE}/dashboard`);
      await p.getByText("Proposition en attente").first().waitFor({ timeout: 60_000 });
      await p.getByRole("link", { name: /Voir la proposition/ }).click();
      await p.waitForURL((u) => u.pathname === `/dashboard/sites/${id}/proposition`);
      await p.getByText("Version proposée").waitFor();
      // Scoped to the figures: a soft navigation keeps the dashboard (and its card image) mounted but hidden.
      for (const frame of await p.locator("figure [data-site-preview]").all()) {
        await frame.scrollIntoViewIfNeeded();
        await p.waitForFunction((el) => el.getAttribute("data-site-preview") === "ready", await frame.elementHandle(), { timeout: 60_000 });
      }
      if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/proposition-${view}.png`, fullPage: true });
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${view}: no horizontal scroll`);
      const before = await rows(id);

      if (view === "1440") {
        // Refuse: the site stays as it is.
        await p.getByRole("button", { name: "Refuser" }).click();
        await p.getByRole("dialog").getByRole("button", { name: "Refuser" }).click();
        await p.getByText(/Proposition refusée le/).waitFor({ timeout: 15_000 });
        assert.equal(await rows(id), before, "refuse writes no Page");
        assert.equal((await loadProposal(id))!.status, "REJECTED");
        assert.ok(!(await publicPage(domain)).includes(`marque`), "refuse: public page unchanged");
        step(`${view}: client compares two versions and refuses; site intact`);
      } else if (view === "375") {
        // Accept: every proposed page is published and the public page shows it.
        await p.getByRole("button", { name: "Accepter et publier" }).click();
        await p.getByRole("dialog").getByRole("button", { name: "Accepter et publier" }).click();
        await p.getByText(/Proposition acceptée le/).waitFor({ timeout: 15_000 });
        assert.equal((await loadProposal(id))!.status, "ACCEPTED");
        assert.ok((await publicPage(domain)).includes(`marque ${view} ${run}`), "accept: public page updated");
        step(`${view}: client accepts; public page updated`);
      } else {
        // Stale: the client publishes the home page itself, then the proposal can only be refused.
        const home = await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: id, slug: "/" } } });
        const changed = JSON.parse(JSON.stringify(home.puckData)) as Data;
        (changed.root.props as Record<string, unknown>).title = `client ${run}`;
        await savePage(id, "/", changed);
        await p.reload();
        await p.getByText("Vous avez publié depuis cette proposition : elle ne peut plus être appliquée").waitFor();
        assert.equal(await p.getByRole("button", { name: "Accepter et publier" }).count(), 0, "stale: no accept");
        const after = await rows(id);
        assert.equal((await loadProposal(id))!.status, "PENDING");
        await p.getByRole("button", { name: "Refuser" }).click();
        await p.getByRole("dialog").getByRole("button", { name: "Refuser" }).click();
        await p.getByText(/Proposition refusée le/).waitFor({ timeout: 15_000 });
        assert.equal(await rows(id), after, "stale refuse writes no Page");
        step(`${view}: stale proposal shows the notice, can only be refused`);
      }
      assert.deepEqual(errors, [], `${view}: no page or console error`);
      await ctx.close();
    }
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } }); // pages, domain and proposal cascade
    await prisma.user.deleteMany({ where: { email: { startsWith: `e2e-${run}-` } } });
    await prisma.$disconnect();
  }
  console.log("proposals e2e ok");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
