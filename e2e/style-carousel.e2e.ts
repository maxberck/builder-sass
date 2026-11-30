// Run (app on :3100 first): npx tsx --conditions=react-server --env-file=.env e2e/style-carousel.e2e.ts
// Style carousel in a real browser, as a client on a cloned site: previewing writes nothing, « Appliquer » makes one undoable edit,
// every other way out drops the preview. Synthetic user/site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { cloneSite } from "../src/lib/site-admin";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { isTemplate: true }, orderBy: { name: "asc" }, select: { id: true } });
  const user = await prisma.user.create({ data: { email: `e2e-${run}@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  const browser = await chromium.launch();
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: user.id });
    assert.ok(clone.ok);
    // Puck adds an empty `zones` on save: compare the blocks.
    const home = async () => JSON.stringify({ content: ((await prisma.page.findFirstOrThrow({ where: { siteId: clone.siteId, slug: "/" } })).puckData as { content: unknown }).content });
    const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
    await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "CLIENT", mcp: false, sv: user.sessionVersion }), url: BASE }]);
    const p = await ctx.newPage();
    const unload: string[] = [];
    const errors: string[] = [];
    p.on("dialog", (d) => { unload.push(d.type()); void d.accept(); });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    const canvas = p.frameLocator("#preview-frame");
    const load = async () => {
      await p.goto(`${BASE}/editor/${clone.siteId}`);
      await canvas.locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
    };
    await load();
    const before = await home();
    const shot = async (n: string) => { if (process.env.E2E_SHOTS) { await p.waitForTimeout(900); await p.screenshot({ path: `${process.env.E2E_SHOTS}/${n}.png` }); } };
    const blocks = (JSON.parse(before).content as { type: string; props: { id: string } }[]);
    const block = (type: string) => canvas.locator(`[data-puck-component="${blocks.find((b) => b.type === type)!.props.id}"]`);
    const bar = canvas.getByRole("group", { name: "Styles de la section" });
    const select = async (type: string) => {
      await block(type).scrollIntoViewIfNeeded();
      await block(type).click({ force: true, position: { x: 4, y: 4 } });
      await bar.waitFor();
    };
    // Block markup without the attributes dnd-kit adds.
    const html = (type: string) => block(type).evaluate((e) => e.innerHTML.replaceAll(' style=""', ""));
    const apply = bar.getByRole("button", { name: "Appliquer" });
    const current = () => bar.locator('li button[aria-pressed="true"]').getAttribute("aria-label");

    // ---- 1. One compact bar, names + thumbnails, no page shift, readable and inside the canvas ----
    const height = () => canvas.locator("body").evaluate((b) => b.ownerDocument.documentElement.scrollHeight);
    const h0 = await height();
    for (const type of [...new Set(blocks.map((b) => b.type))]) {
      await select(type);
      assert.equal(await bar.count(), 1);
      const box = (await bar.boundingBox())!, frame = (await p.locator("#preview-frame").boundingBox())!;
      assert.ok(box.height <= 90, `${type}: ${box.height}px high`);
      assert.ok(box.x >= frame.x && box.x + box.width <= frame.x + frame.width && box.y >= frame.y - 1, `${type}: not clipped ${JSON.stringify({ box, frame })}`);
      await bar.locator("li .site-theme").first().waitFor();
      await shot(`block-${type}`);
    }
    assert.equal(await height(), h0, "selecting shifts nothing");
    step("every block: one bar, under 90px, inside the canvas, no page shift");

    // ---- 2. Preview: canvas changes, nothing is stored, nothing is dirty; every exit reverts ----
    await select("Navbar");
    const was = await html("Navbar");
    const start = await current();
    assert.match(start!, /style actuel/);
    assert.ok(await apply.isDisabled());
    const pick = () => bar.locator('li button[aria-pressed="false"]').nth(2);
    const preview = async (type = "Navbar") => {
      const old = await html(type);
      await pick().click();
      await p.waitForFunction(([id, o]) => (document.querySelector("#preview-frame") as HTMLIFrameElement).contentDocument!.querySelector(`[data-puck-component="${id}"]`)!.innerHTML.replaceAll(' style=""', "") !== o, [blocks.find((b) => b.type === type)!.props.id, old]);
      assert.ok(await apply.isEnabled());
    };
    await preview();
    await shot("preview");
    await bar.getByRole("button", { name: "Annuler" }).click();
    assert.equal(await html("Navbar"), was, "Annuler");
    await preview();
    await p.keyboard.press("Escape");
    assert.equal(await html("Navbar"), was, "Escape");
    await preview();
    await bar.getByRole("button", { name: /style actuel/ }).click();
    assert.equal(await html("Navbar"), was, "back to the current style");
    await bar.getByRole("button", { name: "Style suivant" }).click();
    assert.notEqual(await current(), start);
    await bar.getByRole("button", { name: "Annuler" }).click();
    await preview();
    await select("Footer");
    assert.equal(await html("Navbar"), was, "selecting another block");
    await select("Navbar");
    assert.equal(await current(), start);
    assert.ok(await apply.isDisabled());
    step("Annuler, Escape, the current style and another block all revert the preview");

    await preview();
    await p.reload();
    await canvas.locator("[data-puck-component]").first().waitFor();
    assert.deepEqual(unload, [], "a preview is not an edit: no warning on reload");
    await select("Navbar");
    await preview();
    await p.getByRole("navigation", { name: /^Pages de / }).getByRole("link", { name: "/carte" }).click();
    await p.waitForURL(/slug=/);
    assert.deepEqual(await p.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("draft:"))), [], "no draft kept");
    await load();
    await select("Navbar");
    assert.equal(await current(), start);
    await preview();
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    assert.equal(await home(), before, "publishing ignores the preview");
    assert.ok(await apply.isDisabled());
    step("reload, page switch and Publier ignore the preview");

    // ---- 3. Apply: one undoable edit, stored by Publier only ----
    const base = await html("Navbar");
    await preview();
    const chosen = await current();
    await apply.click();
    await bar.getByRole("button", { name: `${chosen} (style actuel)` }).waitFor();
    assert.ok(await apply.isDisabled());
    assert.notEqual(await html("Navbar"), base);
    assert.equal(await home(), before, "applying stores nothing by itself");
    await p.waitForTimeout(400); // Puck records history on a 250 ms debounce
    await shot("applied");
    await p.getByRole("button", { name: "undo" }).click();
    await p.waitForTimeout(500);
    assert.equal(await html("Navbar"), base, "one undo reverts it");
    await p.getByRole("button", { name: "redo" }).click();
    await p.waitForTimeout(500);
    await select("Navbar"); // Puck's history also restores the selection of the time
    await bar.getByRole("button", { name: `${chosen} (style actuel)` }).waitFor();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.waitForFunction(() => document.body.innerText.includes("Publication…"), undefined, { timeout: 3000 }).catch(() => {});
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    const a = JSON.parse(before), b = JSON.parse(await home());
    const nav = (d: typeof a) => d.content.find((x: { type: string }) => x.type === "Navbar").props;
    assert.notEqual(nav(b).variant, nav(a).variant);
    nav(b).variant = nav(a).variant;
    assert.deepEqual(b.content, a.content, "only that prop changed");
    step("Appliquer: one undo step, Publier stores that prop and nothing else");

    // ---- 4. Collapse, narrow canvas ----
    await bar.getByRole("button", { name: "Réduire" }).click();
    await canvas.getByRole("button", { name: "Styles", exact: true }).click();
    await bar.waitFor();
    for (const w of [1100, 700, 390, 1500]) {
      await p.setViewportSize({ width: w, height: 850 });
      if (w === 1500) await p.getByTitle("Switch to Small viewport").click(); // phone-width canvas
      await p.waitForTimeout(600);
      await shot(`w${w}`);
      if (await bar.count()) {
        const box = await bar.evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: e.ownerDocument.documentElement.clientWidth }; });
        const seen = () => bar.locator('li button[aria-pressed="true"]').evaluate((e) => { const a = e.getBoundingClientRect(), u = e.closest("ul")!.getBoundingClientRect(); return a.left >= u.left - 1 && a.right <= u.right + 1; });
        assert.ok(await seen(), `${w}px: current style in view`);
        assert.ok(box.l >= 0 && box.r <= box.w, `${w}px: not clipped ${JSON.stringify(box)}`);
      }
    }
    step("collapses to a chip; fits a narrow canvas");
    await preview();
    const kept = await current();
    await p.getByTitle("Switch to Large viewport").click();
    await p.waitForTimeout(600);
    assert.equal(await current(), kept, "a preview survives the canvas width");
    assert.ok(await apply.isEnabled());
    assert.deepEqual([...new Set(errors)].filter((e) => !/Failed to load resource|404/.test(e)), [], "no console error");
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } });
    await prisma.user.delete({ where: { id: user.id } });
  }
}

main()
  .then(() => console.log("style carousel e2e ok"))
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
