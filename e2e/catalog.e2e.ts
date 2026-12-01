// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/catalog.e2e.ts
// Admin catalog in a real browser: bento cards expand and shrink, inner controls never toggle them, no owner or domain on
// a card, pills are full radius, reduced motion. Read-only on sites; the synthetic admin is deleted at the end (finally).
// SHOTS=<folder> also saves screenshots.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const step = (s: string) => console.log(`  ✓ ${s}`);

async function main() {
  const user = await prisma.user.create({ data: { email: `e2e-${randomUUID().slice(0, 8)}@example.test`, passwordHash: "x", role: "ADMIN", mustChangePassword: false } });
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "ADMIN", mcp: false, sv: user.sessionVersion }), url: BASE }]);
    const p = await ctx.newPage();
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    const shot = (name: string) => process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) : undefined;
    const cards = p.locator("li[data-site-id]");
    const size = async (i: number) => (await cards.nth(i).boundingBox())!;
    const settle = () => p.waitForTimeout(1100);
    const noOverflow = async (what: string, q: Page = p) => assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${what}: no horizontal scroll`);

    await p.goto(`${BASE}/admin/sites`);
    await cards.first().waitFor({ timeout: 120_000 });
    await p.waitForLoadState("networkidle");
    await settle();
    await shot("rest");

    // ---- 1. Card content ----
    const text = await cards.first().innerText();
    assert.doesNotMatch(await p.locator("main").innerText(), /propriétaire|\.localhost|@/i, "no owner, no domain");
    assert.equal(await p.locator("main select, main a[href$='/domains']").count(), 0, "no owner select, no domain link");
    for (const name of [/^Dupliquer pour un client/, /^Partager/, /^Modifier/]) assert.equal(await cards.first().getByText(name).count(), 1, `${name} in ${text}`);
    const [dup, share] = [await cards.nth(1).getByText(/^Dupliquer/).boundingBox(), await cards.nth(1).getByText(/^Partager/).boundingBox()];
    assert.ok(dup && share && Math.abs(dup.y - share.y) < 1 && share.x > dup.x, "Partager sits beside Dupliquer");
    const radius = (sel: string) => p.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= e.getBoundingClientRect().height / 2);
    for (const sel of ["[aria-label='Filtrer par tag'] button", "li[data-site-id] button:has-text('Dupliquer')", "li[data-site-id] a:has-text('Modifier')", "li[data-site-id] ul li"]) assert.ok(await radius(sel), `${sel}: full radius`);
    await p.locator("[data-site-preview=ready] iframe").first().waitFor({ timeout: 60_000 });
    assert.equal(await p.locator("main img").count(), 0, "the card's picture is the site, not a photo of it");
    step("cards: site image, three pill actions, tags, no owner or domain");

    // ---- 2. Expand, switch, collapse ----
    const [wide0, small1] = [await size(0), await size(1)];
    assert.ok(wide0.width > small1.width * 1.8, "bento: the first card is two columns wide");
    const page0 = await p.evaluate(() => document.documentElement.scrollHeight);
    await cards.nth(1).click({ position: { x: 60, y: 60 } }); // the whole card toggles, not only its title
    await p.waitForTimeout(120);
    await shot("moving");
    await settle();
    await shot("expanded");
    assert.ok((await size(1)).width > small1.width * 2.8, "clicked card spans the row");
    assert.ok((await size(0)).width < wide0.width / 1.8, "wide sibling shrinks");
    assert.ok(await cards.nth(1).getByRole("link", { name: /carte$/ }).isVisible(), "page links revealed");
    const box = await size(1);
    assert.ok(box.y >= 0 && box.y + box.height <= 900, "expanded card is in view");
    await noOverflow("desktop");
    await cards.nth(2).locator("h2 button").focus();
    await p.keyboard.press("Enter");
    await settle();
    assert.equal(await p.locator("li[data-expanded]").count(), 1, "one expanded card");
    assert.equal(await cards.nth(2).locator("h2 button").getAttribute("aria-expanded"), "true", "keyboard switches");
    await shot("switched");

    // ---- 3. Inner controls never toggle the card ----
    for (const [label, title] of [["Dupliquer", /^Dupliquer «/], ["Partager", /^Partager «/]] as const) {
      await cards.nth(2).getByRole("button", { name: label }).click();
      await p.getByRole("heading", { name: title }).waitFor();
      await shot(`dialog-${label}`);
      await p.keyboard.press("Escape");
      assert.equal(await cards.nth(2).getAttribute("data-expanded"), "true", `${label} keeps the card open`);
    }
    await cards.nth(2).getByRole("button", { name: /les tags de/ }).click();
    await cards.nth(2).getByRole("textbox").click();
    assert.equal(await cards.nth(2).getAttribute("data-expanded"), "true", "tag editor keeps the card open");
    assert.match((await cards.nth(2).getByText(/^Modifier/).last().getAttribute("href"))!, /^\/editor\/[^/?]+$/);
    await cards.nth(2).locator("h2 button").click();
    await settle();
    assert.equal(await p.locator("li[data-expanded]").count(), 0, "second click collapses");
    assert.equal(await p.evaluate(() => document.documentElement.scrollHeight), page0, "layout back to rest");
    step("click / Enter expands, switches and collapses; inner controls don't toggle");

    // ---- 4. Filters ----
    const total = await cards.count();
    const tag = p.getByRole("group", { name: "Filtrer par tag" }).getByRole("button").first();
    await tag.click();
    assert.equal(await tag.getAttribute("aria-pressed"), "true");
    assert.ok((await cards.count()) < total, "tag filter narrows the grid");
    await settle();
    await shot("filtered");
    await p.getByRole("button", { name: "Effacer les tags" }).click();
    assert.equal(await cards.count(), total);
    step("tag pills filter the grid");

    // ---- 5. Other widths, reduced motion ----
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.reload();
    for (const w of [1024, 768, 375, 320]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.evaluate(() => scrollTo(0, 0));
      await cards.nth(1).locator("h2 button").click();
      const moving = await p.evaluate(() => new Promise<boolean>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r([...document.querySelectorAll<HTMLElement>("li[data-site-id]")].some((e) => /scale|translate/.test(e.style.transform)))))));
      assert.ok(!moving, `${w}px: no layout animation with reduced motion`);
      await noOverflow(`${w}px`);
      const b = await cards.nth(1).getByText(/^Modifier/).last().boundingBox();
      const c = await size(1);
      assert.ok(b && b.x + b.width <= c.x + c.width, `${w}px: actions fit the card`);
      const [d, s] = [await cards.nth(1).getByText(/^Dupliquer/).boundingBox(), await cards.nth(1).getByText(/^Partager/).boundingBox()];
      assert.ok(d && s && Math.abs(d.y - s.y) < 1, `${w}px: Partager beside Dupliquer`);
      await p.waitForTimeout(500);
      await shot(`w${w}`);
      await cards.nth(1).locator("h2 button").click();
    }
    step("no overflow at 1024 / 768 / 375 / 320, reduced motion respected");
    assert.deepEqual(errors, [], "no page or console error");
  } finally {
    await browser.close();
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.$disconnect();
  }
  console.log("catalog e2e ok");
}

main().catch((e) => { console.error(e); process.exit(1); });
