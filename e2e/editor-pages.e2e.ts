// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts
// Page switcher of the editor in a real browser, as a client on a cloned site: every page opens its own tree, switching never
// asks and keeps unsaved edits in the tab, publishing one page leaves the others untouched. Synthetic user/site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { savePage } from "../src/app/editor/[siteId]/pages";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { cloneSite } from "../src/lib/site-admin";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);

const bar = (p: Page) => p.getByRole("navigation", { name: /^Pages de / });
const ready = async (p: Page) => {
  await p.getByRole("button", { name: "Publier" }).first().waitFor({ timeout: 120_000 });
  await p.frameLocator("#preview-frame").locator("[data-puck-component]").first().waitFor({ timeout: 60_000 });
};
const current = (p: Page) => bar(p).locator('[aria-current="page"]').textContent();
const open = async (p: Page, label: string) => {
  await bar(p).getByRole("link", { name: label }).click();
};
/** Types into the first inline text of the canvas (« Texte » on). */
async function edit(p: Page, text: string) {
  const canvas = p.frameLocator("#preview-frame");
  const tool = p.getByRole("button", { name: "texte", exact: true });
  if ((await tool.getAttribute("aria-pressed")) !== "true") await tool.click();
  const inline = canvas.locator("[data-puck-overlay-portal][contenteditable]").first();
  await inline.hover({ force: true });
  await inline.and(canvas.locator('[contenteditable="plaintext-only"]')).waitFor();
  await inline.fill(text);
}
// Puck reads innerText, so text shown in CSS uppercase is stored uppercased.
const has = (json: string, text: string) => json.toLowerCase().includes(text);
const url = (siteId: string, slug: string) => (u: URL) => u.pathname === `/editor/${siteId}` && (u.searchParams.get("slug") ?? "/") === slug;

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { isTemplate: true }, select: { id: true } });
  const user = await prisma.user.create({ data: { email: `e2e-${run}@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  const browser = await chromium.launch();
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: user.id });
    assert.ok(clone.ok);
    const id = clone.siteId;
    const pages = async () => Object.fromEntries((await prisma.page.findMany({ where: { siteId: id } })).map((p) => [p.slug, JSON.stringify(p)]));
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "CLIENT", mcp: false, sv: user.sessionVersion }), url: BASE }]);
    const p = await ctx.newPage();
    const unload: string[] = [];
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    /** Publish state shown beside Publier. */
    const state = (text: string) => p.getByRole("status").filter({ hasText: text }).waitFor({ timeout: 10_000 });
    p.on("dialog", (d) => { unload.push(d.type()); void d.accept(); });

    // ---- 1. Every page is listed and opens its own tree, without any prompt when nothing was edited ----
    await p.goto(`${BASE}/dashboard`);
    await p.getByRole("link", { name: `Modifier e2e-${run}` }).first().click();
    await ready(p);
    assert.deepEqual(await bar(p).getByRole("listitem").allTextContents().then((t) => t.map((x) => x.replace(/^(.+)\1$/, "$1"))), ["accueil", "/carte", "/contact", "/histoire"]);
    for (const label of ["/carte", "/contact", "/histoire", "accueil"]) {
      await open(p, label);
      const slug = label === "accueil" ? "/" : label;
      await p.waitForURL(url(id, slug));
      await ready(p);
      assert.equal(await current(p), label);
      const want = (JSON.parse((await pages())[slug]).puckData.content as { props: { id: string } }[]).map((b) => b.props.id);
      const shown = await p.frameLocator("#preview-frame").locator("[data-puck-component]").evaluateAll((els) => els.map((e) => e.getAttribute("data-puck-component")));
      assert.deepEqual(shown.filter((x) => want.includes(x!)), want, `${slug}: shows its own blocks`);
    }
    // Selecting a block is not an edit (reload: the browser would warn).
    await p.getByRole("button", { name: "sélection", exact: true }).click();
    await p.frameLocator("#preview-frame").locator("[data-puck-component]").nth(1).click({ force: true, position: { x: 5, y: 5 } });
    await p.waitForTimeout(500);
    await p.reload();
    await ready(p);
    await open(p, "/carte");
    await p.waitForURL(url(id, "/carte"));
    await ready(p);
    assert.deepEqual(unload, [], "no warning without an edit");
    step("client reaches all 4 pages from the editor, each with its own blocks, no prompt without an edit");

    // ---- 2. Unsaved edits: switching asks nothing and writes nothing; the edit is back with the page ----
    const before = await pages();
    const canvas = p.frameLocator("#preview-frame");
    const kept = p.getByRole("status").filter({ hasText: "retrouvées" });
    /** Switches to another page: no in-page dialog, no browser prompt, nothing stored. */
    const go = async (label: string) => {
      await open(p, label);
      assert.equal(await p.getByRole("dialog").count(), 0, "no confirmation dialog");
      await p.waitForURL(url(id, label === "accueil" ? "/" : label));
      await ready(p);
      assert.deepEqual(unload, [], "no browser prompt");
    };
    await state("Aucune modification");
    await edit(p, `draft-${run}`);
    await state("Modifications non publiées");
    await go("/contact");
    assert.equal(await kept.count(), 0);
    assert.deepEqual(await pages(), before, "nothing written");
    await go("/carte");
    await canvas.getByText(`draft-${run}`).first().waitFor();
    await kept.waitFor();
    await go("/histoire");
    await p.goBack();
    await ready(p);
    await canvas.getByText(`draft-${run}`).first().waitFor();
    assert.deepEqual(unload, [], "Back asks nothing");
    step("switching with unsaved edits: no prompt, nothing written, the edit comes back (bar and Back)");

    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    const saved = await pages();
    assert.ok(has(saved["/carte"], `draft-${run}`), "kept edit published");
    for (const s of ["/", "/contact", "/histoire"]) assert.equal(saved[s], before[s], `${s} untouched`);
    await go("/contact");
    await go("/carte");
    await canvas.getByText(`draft-${run}`).first().waitFor();
    assert.equal(await kept.count(), 0, "published: no draft left");
    // jsonb reorders keys: an item added, published, then a new edit in the same visit must still come back.
    await state("Aucune modification");
    const add = canvas.getByRole("button", { name: /^\+ Ajouter/ }).first();
    await add.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1000); // smooth scroll: a forced click would miss
    await add.click({ force: true });
    await state("Modifications non publiées");
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Publication…" }).waitFor();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    assert.notEqual((await pages())["/carte"], saved["/carte"], "the added item is stored");
    await edit(p, `again-${run}`);
    await go("/contact");
    await go("/carte");
    await canvas.getByText(`again-${run}`).first().waitFor({ timeout: 10_000 });
    step("publishing a kept edit saves that page only");

    // ---- 3. A draft never overrides a page saved since; the browser still warns on reload ----
    await edit(p, `stale-${run}`);
    await go("/contact");
    await savePage(id, "/carte", JSON.parse(before["/carte"]).puckData);
    await go("/carte");
    assert.equal(await canvas.getByText(`stale-${run}`).count(), 0, "draft of an older version dropped");
    assert.equal(await kept.count(), 0);
    await edit(p, `lost-${run}`);
    await p.reload();
    assert.deepEqual(unload.splice(0), ["beforeunload"], "reload with unsaved edits warns");
    await ready(p);
    assert.equal(await canvas.getByText(`lost-${run}`).count(), 0);
    step("stale draft dropped; reloading with unsaved edits warns");

    // ---- 4. A failed save keeps the edit and the page ----
    await edit(p, `retry-${run}`);
    await p.route("**/editor/**", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
    assert.deepEqual(errors, [], "no console error");
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "pas été publiée" }).waitFor();
    await p.unroute("**/editor/**");
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    assert.ok(has((await pages())["/carte"], `retry-${run}`));
    step("a failed publish keeps the edit on screen; retrying saves it");

    // ---- 5. Sidebar labels: clean French, no layout list ----
    await go("accueil");
    await p.getByRole("button", { name: "sélection", exact: true }).click();
    await canvas.locator('[data-puck-component]').last().click({ force: true, position: { x: 5, y: 5 } });
    await p.getByText("Informations pratiques", { exact: true }).first().waitFor();
    assert.equal(await p.getByText(/\((all but|photo band|chalkboard|pane address)/).count(), 0);
    if (process.env.E2E_SHOTS) await p.screenshot({ path: `${process.env.E2E_SHOTS}/desktop.png` });
    for (const el of [p.getByRole("button", { name: "Publier" }), bar(p).locator('[aria-current="page"]'), bar(p).getByRole("link").first()])
      assert.ok(await el.evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.getBoundingClientRect().height / 2), "full-radius bar controls");
    step("footer fields show clean labels");

    // ---- 6. Narrow screen: no sideways scroll ----
    await p.setViewportSize({ width: 375, height: 800 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "no sideways scroll at 375px");
    for (const a of await bar(p).getByRole("link").all()) assert.ok(await a.isVisible(), "every page link visible at 375px");
    if (process.env.E2E_SHOTS) await p.screenshot({ path: `${process.env.E2E_SHOTS}/mobile.png` });
    step("the bar fits 375px");
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } }); // pages cascade
    await prisma.user.delete({ where: { id: user.id } });
  }
}

// CJS output (no top-level await), so the test body runs inside main().
main()
  .then(() => console.log("editor pages e2e ok"))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
