// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts
// Page switcher of the editor in a real browser, as a client on a cloned site: every page opens its own tree, unsaved edits are
// never dropped silently, publishing one page leaves the others untouched. Synthetic user/site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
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
/** Types into the first inline text of the canvas. */
async function edit(p: Page, text: string) {
  const canvas = p.frameLocator("#preview-frame");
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
    p.on("dialog", (d) => { unload.push(d.type()); void d.accept(); });

    // ---- 1. Every page is listed and opens its own tree, without any prompt when nothing was edited ----
    await p.goto(`${BASE}/dashboard`);
    await p.getByRole("link", { name: /^modifier/ }).first().click();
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
    // Selecting a block is not an edit.
    await p.frameLocator("#preview-frame").locator("[data-puck-component]").nth(1).click({ force: true, position: { x: 5, y: 5 } });
    await open(p, "/carte");
    await p.waitForURL(url(id, "/carte"));
    await ready(p);
    assert.deepEqual(unload, [], "no warning without an edit");
    step("client reaches all 4 pages from the editor, each with its own blocks, no prompt without an edit");

    // ---- 2. Unsaved edits: stay, leave without publishing, publish and continue ----
    const before = await pages();
    const dialog = p.getByRole("dialog", { name: "Modifications non publiées" });
    await edit(p, `draft-${run}`);
    await open(p, "/contact");
    await dialog.waitFor();
    await dialog.getByRole("button", { name: "Rester ici" }).click();
    await dialog.waitFor({ state: "detached" });
    assert.ok(url(id, "/carte")(new URL(p.url())), "stays on the page");
    await p.frameLocator("#preview-frame").getByText(`draft-${run}`).first().waitFor();
    await open(p, "/contact");
    await dialog.getByRole("button", { name: "Continuer sans publier" }).click();
    await p.waitForURL(url(id, "/contact"));
    await ready(p);
    assert.deepEqual(await pages(), before, "nothing written");
    assert.deepEqual(unload, [], "one prompt is enough: no browser warning on top");
    await p.goBack();
    await ready(p);
    assert.equal(await p.frameLocator("#preview-frame").getByText(`draft-${run}`).count(), 0, "Back reloads the stored page");
    step("switching with unsaved edits asks first: stay keeps them, leaving writes nothing");

    await edit(p, `carte-${run}`);
    await open(p, "/histoire");
    await dialog.getByRole("button", { name: "Publier et continuer" }).click();
    await p.waitForURL(url(id, "/histoire"));
    await ready(p);
    const saved = await pages();
    assert.ok(has(saved["/carte"], `carte-${run}`), "edited page saved");
    for (const s of ["/", "/contact", "/histoire"]) assert.equal(saved[s], before[s], `${s} untouched`);
    await open(p, "/carte");
    await p.waitForURL(url(id, "/carte"));
    await ready(p);
    await p.frameLocator("#preview-frame").getByText(`carte-${run}`).first().waitFor();
    step("publish and continue saves the edited page only; it reloads with the edit");

    // ---- 3. Publish button, then a clean switch; the browser warns on reload while unsaved ----
    await open(p, "accueil");
    await p.waitForURL(url(id, "/"));
    await ready(p);
    await edit(p, `home-${run}`);
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    await open(p, "/contact");
    await p.waitForURL(url(id, "/contact"));
    await ready(p);
    const after = await pages();
    assert.ok(has(after["/"], `home-${run}`));
    for (const s of ["/carte", "/contact", "/histoire"]) assert.equal(after[s], saved[s], `${s} untouched`);
    assert.deepEqual(unload, []);
    await edit(p, `lost-${run}`);
    await p.reload();
    assert.deepEqual(unload, ["beforeunload"], "reload with unsaved edits warns");
    await ready(p);
    step("a published page switches without a prompt; reloading with unsaved edits warns");

    // ---- 4. A failed save keeps the edit and the page ----
    await edit(p, `retry-${run}`);
    await p.route("**/editor/**", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
    await open(p, "/carte");
    await dialog.getByRole("button", { name: "Publier et continuer" }).click();
    await p.getByRole("status").filter({ hasText: "pas été publiée" }).waitFor();
    assert.ok(url(id, "/contact")(new URL(p.url())), "stays on the unsaved page");
    await p.unroute("**/editor/**");
    await open(p, "/carte");
    await dialog.getByRole("button", { name: "Publier et continuer" }).click();
    await p.waitForURL(url(id, "/carte"));
    assert.ok(has((await pages())["/contact"], `retry-${run}`));
    step("a failed publish keeps the edit on screen; retrying saves it");

    // ---- 5. Keyboard: Escape closes the dialog; narrow screen: no sideways scroll ----
    await ready(p);
    await edit(p, `esc-${run}`);
    await open(p, "/contact");
    await dialog.waitFor();
    await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await p.setViewportSize({ width: 375, height: 800 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "no sideways scroll at 375px");
    for (const a of await bar(p).getByRole("link").all()) assert.ok(await a.isVisible(), "every page link visible at 375px");
    if (process.env.E2E_SHOTS) {
      await p.screenshot({ path: `${process.env.E2E_SHOTS}/mobile.png` });
      await p.setViewportSize({ width: 1400, height: 900 });
      await p.screenshot({ path: `${process.env.E2E_SHOTS}/desktop.png` });
      await open(p, "/contact");
      await dialog.waitFor();
      await p.screenshot({ path: `${process.env.E2E_SHOTS}/dialog.png` });
    }
    step("Escape stays on the page; the bar fits 375px");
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
