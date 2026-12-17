// Run (app on :3100 first, e.g. `npm run dev`): npx tsx --conditions=react-server --env-file=.env e2e/editor-pages.e2e.ts
// Page switcher of the editor in a real browser, as a client on a cloned site: every page opens its own tree, switching never
// asks and keeps unsaved edits in the tab, publishing one page leaves the others untouched. Synthetic user/site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { savePage } from "../src/app/editor/[siteId]/pages";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { mediaChecks } from "../src/lib/rate-limit";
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
  const template = await prisma.site.findFirstOrThrow({ where: { id: "demo-resto-friterie", isTemplate: true }, select: { id: true } });
  const user = await prisma.user.create({ data: { email: `e2e-${run}@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  const browser = await chromium.launch();
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: user.id });
    assert.ok(clone.ok);
    const id = clone.siteId;
    await prisma.customDomain.create({ data: { domain: `e2e-${run}.localhost`, siteId: id, verified: true } });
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

    // ---- 7. A click on a canvas image opens « Changer l'image »: upload (Exif gone) or link, one undo step, published ----
    await p.setViewportSize({ width: 1400, height: 900 });
    await p.goto(`${BASE}/editor/${id}`);
    await ready(p);
    const dialog = p.getByRole("dialog", { name: "Changer l'image" });
    const img = canvas.locator("[data-puck-component] img").first();
    const oldSrc = (await img.getAttribute("src"))!;
    const toolButton = (name: string) => p.getByRole("button", { name, exact: true });
    const setTool = async (want: "none" | "sélection" | "texte") => {
      for (const name of ["sélection", "texte"]) {
        const b = toolButton(name);
        if (((await b.getAttribute("aria-pressed")) === "true") !== (name === want)) await b.click();
      }
    };
    /** A point of the photo with nothing but Puck's overlay over it (a hero title would be the click's target otherwise). */
    const bare = async () => {
      const at = await img.evaluate((el) => {
        const r = el.getBoundingClientRect(), d = el.ownerDocument;
        const top = Math.max(r.top, 0), bottom = Math.min(r.bottom, d.defaultView!.innerHeight), cx = (r.left + r.right) / 2, cy = (top + bottom) / 2, pts: [number, number][] = [];
        for (let y = top + 6; y < bottom - 6; y += 12) for (let x = r.left + 6; x < r.right - 6; x += 12) pts.push([x, y]);
        pts.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
        for (const [x, y] of pts) if (d.elementsFromPoint(x, y).find((e) => !e.closest("[data-puck-overlay]")) === el) return { x: x - r.left, y: y - r.top };
        return null;
      });
      assert.ok(at, "a bare point of the photo");
      return { force: true, position: at! };
    };
    for (const t of ["none", "sélection", "texte"] as const) {
      await setTool(t);
      await img.click(await bare());
      await dialog.waitFor({ timeout: 5_000 });
      await dialog.getByRole("button", { name: "Annuler" }).click();
      await dialog.waitFor({ state: "hidden" });
      await state("Aucune modification");
    }
    // « Texte »: a text drawn over the photo is edited by click, the panel stays closed.
    await setTool("texte");
    const over = await img.evaluate((el) => {
      const text = [...el.closest("[data-puck-component]")!.querySelectorAll<HTMLElement>("[data-puck-overlay-portal][contenteditable]")].find((t) => {
        const r = t.getBoundingClientRect();
        return r.width > 1 && r.height > 1 && el.ownerDocument.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).some((x) => x instanceof (el.ownerDocument.defaultView as typeof window).HTMLImageElement);
      });
      if (text) text.dataset.e2eTarget = "1";
      return !!text;
    });
    assert.ok(over, "the hero block has an inline text over a photo");
    const target = canvas.locator("[data-e2e-target]");
    await target.hover({ force: true });
    await target.click({ force: true });
    await p.waitForTimeout(500);
    assert.equal(await dialog.count(), 0, "a text click opens no image panel");
    assert.equal(await target.evaluate((t) => (t.ownerDocument.activeElement as HTMLElement | null)?.dataset.e2eTarget), "1", "the clicked text has the focus");
    await setTool("none");
    // A real JPEG from the browser, with an APP1 Exif/GPS segment spliced in after SOI.
    const jpeg = Buffer.from((await p.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 2;
      return c.toDataURL("image/jpeg").split(",")[1];
    })), "base64");
    const exifBody = Buffer.concat([Buffer.from("Exif\0\0MM\0*\0\0\0\x08GPSLatitude 50.6326N", "latin1")]);
    const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, (exifBody.length + 2) >> 8, (exifBody.length + 2) & 0xff]), exifBody]);
    const gps = Buffer.concat([jpeg.subarray(0, 2), app1, jpeg.subarray(2)]);
    assert.ok(gps.includes("Exif"));
    await img.click(await bare());
    await dialog.waitFor();
    await dialog.locator('input[type="file"]').setInputFiles({ name: "photo.jpg", mimeType: "image/jpeg", buffer: gps });
    await dialog.locator('img[src^="/api/media/"]').waitFor({ timeout: 15_000 });
    await dialog.getByLabel("Texte alternatif").fill(`alt-${run}`);
    await dialog.getByRole("button", { name: "Appliquer" }).click();
    await dialog.waitFor({ state: "hidden" });
    await state("Modifications non publiées");
    const newSrc = (await img.getAttribute("src"))!;
    assert.match(newSrc, /^\/api\/media\/[\w-]{43}\.webp$/, "canvas shows the upload");
    await p.getByRole("button", { name: "annuler", exact: true }).click();
    await p.waitForFunction(() => true);
    assert.equal(await img.getAttribute("src"), oldSrc, "one undo step brings the old image back");
    await p.getByRole("button", { name: "rétablir", exact: true }).click();
    assert.equal(await img.getAttribute("src"), newSrc);
    await p.getByRole("button", { name: "Publier" }).first().click();
    await state("Page publiée");
    assert.ok(has((await pages())["/"], `alt-${run}`), "alt stored");
    const pub = await ctx.newPage();
    await pub.goto(`http://e2e-${run}.localhost:${new URL(BASE).port || 80}/`);
    await pub.locator(`img[src="${newSrc}"]`).first().waitFor({ state: "attached" });
    await pub.close();
    /** Served image: headers of GET /api/media/<id>, and no Exif left. */
    const served = async (src: string, mime: string) => {
      const r = await p.request.get(`${BASE}${src}`);
      assert.equal(r.status(), 200);
      const h = r.headers();
      assert.equal(h["content-type"], mime);
      assert.equal(h["cache-control"], "public, max-age=31536000, immutable");
      assert.equal(h["x-content-type-options"], "nosniff");
      assert.equal(h["content-security-policy"], "default-src 'none'; sandbox");
      assert.equal(h["cross-origin-resource-policy"], "same-site");
      assert.ok(!(await r.body()).includes("Exif"), `${src}: no Exif`);
    };
    await served(newSrc, "image/webp");
    // The server strips Exif itself, without the browser's resize.
    const raw = await p.request.post(`${BASE}/api/media`, { headers: { Origin: BASE }, multipart: { siteId: id, file: { name: "raw.jpg", mimeType: "image/jpeg", buffer: gps } } });
    assert.equal(raw.status(), 201);
    await served((await raw.json()).url, "image/jpeg");
    // A link: only https:// or a site path.
    await img.click(await bare());
    await dialog.waitFor();
    await dialog.getByLabel("Lien de l'image").fill("javascript:alert(1)");
    assert.ok(await dialog.getByRole("button", { name: "Appliquer" }).isDisabled(), "unsafe link refused");
    await dialog.getByText("Utilisez un lien https:// ou envoyez une photo.").waitFor();
    for (const width of [320, 375, 1440]) {
      await p.setViewportSize({ width, height: 800 });
      const box = (await dialog.boundingBox())!;
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= 800, `dialog fully visible at ${width}px`);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `no sideways scroll at ${width}px`);
    }
    await dialog.getByLabel("Lien de l'image").fill("https://example.com/photo.jpg");
    assert.ok(await dialog.getByRole("button", { name: "Appliquer" }).isEnabled());
    await dialog.getByRole("button", { name: "Annuler" }).click();
    assert.deepEqual(errors, [], "no console error");
    step("canvas image: dialog in every tool, upload without Exif, one undo step, published; unsafe link refused; fits 320/375/1440");
  } finally {
    await browser.close();
    await prisma.media.deleteMany({ where: { site: { name: `e2e-${run}` } } });
    await prisma.rateLimit.deleteMany({ where: { key: { in: mediaChecks(user.id, (await prisma.site.findFirst({ where: { name: `e2e-${run}` } }))?.id ?? "-").map(([k]) => k) } } });
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } }); // pages and domain cascade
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
