// Run (app on :3100 first): npx tsx --conditions=react-server --env-file=.env e2e/style-carousel.e2e.ts
// Style carousel in a real browser, as a client on a cloned site: previewing writes nothing, « Appliquer » makes one undoable edit,
// every other way out drops the preview; the 3D stage and the floating panel follow a real pointer; closing, the tools (nothing, « Sélection », « Texte »), Thème / Couleur / Motion and the docks. Synthetic user/site are deleted at the end (finally).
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
    const selection = p.getByRole("button", { name: "sélection", exact: true });
    const textTool = p.getByRole("button", { name: "texte", exact: true });
    const select = async (type: string) => {
      if ((await selection.getAttribute("aria-pressed")) !== "true") await selection.click();
      await block(type).scrollIntoViewIfNeeded();
      await block(type).click({ force: true, position: { x: 4, y: 4 } });
      await bar.waitFor();
    };
    // Block markup without the attributes dnd-kit adds.
    const html = (type: string) => block(type).evaluate((e) => e.innerHTML.replaceAll(' style=""', ""));
    const apply = bar.getByRole("button", { name: "Appliquer" });
    const current = () => bar.locator('li button[aria-pressed="true"]').getAttribute("aria-label");

    const stage = bar.locator("[data-style-stage]");
    const live = bar.locator("li .site-theme");
    const handle = bar.getByRole("button", { name: "Déplacer le panneau" });
    const frameBox = async () => (await p.locator("#preview-frame").boundingBox())!;
    const panelBox = async () => { await p.waitForTimeout(300); return (await bar.boundingBox())!; };
    const inside = async (what: string) => {
      const box = await panelBox(), frame = await frameBox();
      assert.ok(box.x >= frame.x - 1 && box.x + box.width <= frame.x + frame.width + 1 && box.y >= frame.y - 1 && box.y + box.height <= frame.y + frame.height + 1, `${what}: inside the canvas ${JSON.stringify({ box, frame })}`);
      return box;
    };

    // ---- 1. One panel, readable and inside the canvas, no page shift, clear of a short block ----
    const height = () => canvas.locator("body").evaluate((b) => b.ownerDocument.documentElement.scrollHeight);
    const h0 = await height();
    for (const type of [...new Set(blocks.map((b) => b.type))]) {
      await select(type);
      assert.equal(await bar.count(), 1);
      await live.first().waitFor();
      const box = await inside(type);
      assert.ok(box.height <= 280, `${type}: ${box.height}px high`);
      await shot(`block-${type}`);
    }
    await select("Navbar");
    const nav0 = (await block("Navbar").boundingBox())!, free = await panelBox();
    assert.ok(free.y >= nav0.y + nav0.height + 150, "the panel leaves the navbar room to grow");
    await select("ShowcaseHero");
    const total = await stage.locator("> li").count();
    for (const edge of [1e6, 0]) {
      await stage.evaluate((ul, left) => ul.scrollTo({ left, behavior: "instant" }), edge);
      await p.waitForTimeout(600);
      const n = await live.count();
      assert.ok(n > 0 && n <= 7, `${n} of ${total} previews in the DOM`);
    }
    assert.ok(await apply.isDisabled(), "a scroll the user did not start previews nothing");
    assert.equal(await block("ShowcaseHero").evaluate((e) => {
      const o = [...e.ownerDocument.querySelectorAll<HTMLElement>("[data-puck-overlay]")].find((x) => x.querySelector("[data-style-bar]"))!;
      return o.ownerDocument.defaultView!.getComputedStyle(o).getPropertyValue("--overlay-background").trim();
    }), "transparent", "no tint over the style being judged");
    assert.equal(await height(), h0, "selecting shifts nothing");
    step(`every block: one panel, inside the canvas, no page shift, at most 7 of ${total} previews in the DOM, no tint`);

    // ---- 1b. 3D stage: cards turn away from the centre, the pointer moves the vanishing point, dragging and scrolling browse ----
    await select("Menu");
    await p.waitForTimeout(600);
    const saved = await current();
    const cards = () => stage.locator("> li").evaluateAll((lis) => lis.map((li) => {
      const cs = li.ownerDocument.defaultView!.getComputedStyle(li), m = new DOMMatrix(cs.transform);
      return { turn: Math.round((Math.asin(-m.m13) * 180) / Math.PI), depth: Math.round(m.m43), z: Number(cs.zIndex), on: li.querySelector("button")!.getAttribute("aria-pressed") === "true" };
    }));
    const flat = await cards(), mid = flat.findIndex((c) => c.on);
    assert.deepEqual({ turn: Math.abs(flat[mid].turn), depth: Math.abs(flat[mid].depth) }, { turn: 0, depth: 0 }, "the shown card faces the user");
    assert.ok(Math.abs(flat[mid + 1].turn) > 20 && flat[mid + 1].depth < -50 && flat[mid + 1].z < flat[mid].z, `its neighbour turns away, further and behind ${JSON.stringify(flat)}`);
    const sb = (await stage.boundingBox())!, cx = sb.x + sb.width / 2, cy = sb.y + sb.height / 2;
    const origin = () => stage.evaluate((e) => e.ownerDocument.defaultView!.getComputedStyle(e).perspectiveOrigin);
    await p.mouse.move(cx - 200, cy);
    await p.waitForTimeout(400);
    const o1 = await origin();
    await p.mouse.move(cx + 200, cy);
    await p.waitForTimeout(400);
    assert.notEqual(await origin(), o1, "pointer parallax");
    // A drag previews the card it stops on, not the one under the pointer; Annuler scrolls back.
    const menu = await html("Menu");
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx - 60, cy, { steps: 4 });
    await p.mouse.move(cx - 160, cy, { steps: 6 });
    await shot("dragging-stage");
    await p.mouse.up();
    await p.waitForTimeout(900);
    const dragged = await current();
    assert.notEqual(dragged, saved);
    assert.equal((await cards()).findIndex((c) => c.on), mid + 1, "one card further");
    assert.equal(Math.abs((await cards())[mid + 1].turn), 0, "it settles facing the user");
    assert.ok(await apply.isEnabled());
    assert.notEqual(await html("Menu"), menu, "previewed on the canvas");
    await bar.getByRole("button", { name: "Annuler" }).click();
    await p.waitForTimeout(900);
    assert.equal(await current(), saved);
    assert.equal(Math.abs((await cards())[mid].turn), 0, "Annuler scrolls back to the saved style");
    assert.equal(await html("Menu"), menu, "…and restores it on the canvas");
    // Trackpad.
    await p.mouse.move(cx, cy);
    await p.mouse.wheel(150, 0);
    await p.waitForTimeout(1200);
    assert.equal((await cards()).findIndex((c) => c.on), mid + 1, "a horizontal scroll browses too");
    await bar.getByRole("button", { name: "Annuler" }).click();
    await p.waitForTimeout(700);
    // A side card, then the keyboard.
    await p.mouse.click(cx + sb.width * 0.36, cy);
    await p.waitForTimeout(900);
    assert.equal((await cards()).findIndex((c) => c.on), mid + 1, "clicking a side card brings it to the front");
    await p.keyboard.press("ArrowLeft");
    await p.waitForTimeout(700);
    assert.equal(await current(), saved, "arrow keys");
    assert.equal(await home(), before, "browsing stores nothing");
    step("3D stage: depth, parallax, drag, trackpad, side card and arrow keys preview; Annuler restores");

    // ---- 1c. The panel goes where it is dropped, never off the canvas ----
    await select("Navbar");
    const grip = async () => { const b = (await handle.boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    const dragPanel = async (dx: number, dy: number) => {
      const g = await grip();
      await p.mouse.move(g.x, g.y);
      await p.mouse.down();
      await p.mouse.move(g.x + dx, g.y + dy, { steps: 8 });
      await p.mouse.up();
    };
    const p0 = await panelBox();
    await dragPanel(-30, -180);
    const p1 = await panelBox();
    assert.ok(Math.abs(p1.x - p0.x + 30) <= 1 && Math.abs(p1.y - p0.y + 180) <= 1, `follows the pointer ${JSON.stringify({ p0, p1 })}`);
    assert.ok(await apply.isDisabled(), "dragging the panel previews nothing");
    await shot("moved");
    for (const [dx, dy] of [[-3000, -3000], [3000, 3000]]) {
      await dragPanel(dx, dy);
      await inside(`dropped at ${dx},${dy}`);
      await shot(`corner${dx}`);
    }
    await dragPanel(-200, -200);
    const p2 = await panelBox();
    await select("ShowcaseHero");
    const p3 = await panelBox();
    assert.ok(Math.abs(p3.x - p2.x) <= 1 && Math.abs(p3.y - p2.y) <= 1, "stays there on another block");
    await p.setViewportSize({ width: 1300, height: 700 });
    await p.waitForTimeout(600);
    await inside("smaller window");
    await shot("short-window");
    await p.setViewportSize({ width: 1500, height: 950 });
    await p.waitForTimeout(600);
    await handle.focus();
    const p4 = await panelBox();
    await p.keyboard.press("ArrowUp");
    assert.ok(Math.abs((await panelBox()).y - p4.y + 24) <= 1, "arrow keys on the handle");
    await select("Navbar");
    await handle.dblclick();
    const p5 = await panelBox();
    assert.ok(Math.abs(p5.x - p0.x) <= 1 && Math.abs(p5.y - p0.y) <= 1, "double click: back to its place");
    step("panel: dragged, clamped, kept across blocks and resize, reset by a double click");

    // ---- 2. Preview: canvas changes, nothing is stored, nothing is dirty; every exit reverts ----
    await select("Navbar");
    const was = await html("Navbar");
    const start = await current();
    assert.match(start!, /\(actuel\)/);
    assert.ok(await apply.isDisabled());
    // Not `rail` or `overlay`: their wrapper has no height (the click lands on the Hero under it), so `select` cannot click it again.
    // A client's list is filtered to the featured styles, so the third card is not the one it was on the full list.
    const pick = () => bar.locator('li button[aria-pressed="false"]:not([aria-label="Colonne fixe"]):not([aria-label="Superposé"])').nth(2);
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
    await bar.getByRole("button", { name: /\(actuel\)/ }).click();
    assert.equal(await html("Navbar"), was, "back to the current style");
    await bar.getByRole("button", { name: "Suivant" }).click();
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
    await bar.getByRole("button", { name: `${chosen} (actuel)` }).waitFor();
    assert.ok(await apply.isDisabled());
    assert.notEqual(await html("Navbar"), base);
    assert.equal(await home(), before, "applying stores nothing by itself");
    await p.waitForTimeout(400); // Puck records history on a 250 ms debounce
    await shot("applied");
    await p.getByRole("button", { name: "annuler", exact: true }).click();
    await p.waitForTimeout(500);
    assert.equal(await html("Navbar"), base, "one undo reverts it");
    await p.getByRole("button", { name: "rétablir", exact: true }).click();
    await p.waitForTimeout(500);
    await select("Navbar"); // Puck's history also restores the selection of the time
    await bar.getByRole("button", { name: `${chosen} (actuel)` }).waitFor();
    await p.getByRole("status").filter({ hasText: "Modifications non publiées" }).waitFor();
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.waitForFunction(() => document.body.innerText.includes("Publication…"), undefined, { timeout: 3000 }).catch(() => {});
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    const a = JSON.parse(before), b = JSON.parse(await home());
    const nav = (d: typeof a) => d.content.find((x: { type: string }) => x.type === "Navbar").props;
    assert.notEqual(nav(b).variant, nav(a).variant);
    nav(b).variant = nav(a).variant;
    assert.deepEqual(b.content, a.content, "only that prop changed");
    step("Appliquer: one undo step, Publier stores that prop and nothing else");

    // ---- 4. Closing ----
    const close = bar.getByRole("button", { name: "Fermer les styles" });
    const toText = canvas.getByRole("button", { name: "Modifier le texte" });
    const text = (type: string) => block(type).locator("[data-puck-overlay-portal][contenteditable]").first();
    const typing = () => canvas.locator("body").evaluate((b) => (b.ownerDocument.activeElement as HTMLElement).isContentEditable);
    assert.equal(await bar.getByText(/^\d+\/\d+$/).count(), 0, "no counter");
    for (const b of await bar.getByRole("button").filter({ visible: true }).all()) assert.ok(await b.getAttribute("aria-label") ?? (await b.textContent())!.trim());
    assert.equal(await canvas.locator("[data-puck-overlay] [class*=actionsOverlay]").first().isVisible(), false, "no grab zone over the block's corner");
    assert.equal(await p.getByText("Components", { exact: true }).isVisible(), false, "no empty drawer");
    await p.getByText("Ordre verrouillé").waitFor();
    await select("ShowcaseHero");
    const heroWas = await html("ShowcaseHero");
    await preview("ShowcaseHero");
    await close.click();
    assert.equal(await bar.count(), 0, "closed");
    assert.equal(await html("ShowcaseHero"), heroWas, "closing drops the preview");
    await block("ShowcaseHero").click({ force: true, position: { x: 4, y: 4 } });
    await p.waitForTimeout(400);
    assert.equal(await bar.count(), 0, "still closed when clicked again");
    await select("Menu");
    await select("ShowcaseHero");
    step("closing hides the carousel until another block is selected");

    // ---- 4b. No tool: nothing is framed; « Sélection » and « Texte » ----
    const sidebars = () => p.locator("[class*=_Sidebar--left_], [class*=_Sidebar--right_]").evaluateAll((e) => e.filter((x) => x.getBoundingClientRect().width > 1).length);
    const outlines = () => canvas.locator("body").evaluate((b) => {
      const view = b.ownerDocument.defaultView!;
      return [...b.querySelectorAll("[data-puck-overlay], [data-puck-component], [data-puck-overlay-portal]")].filter((e) => {
        const cs = view.getComputedStyle(e);
        return e.matches("[data-puck-overlay]") ? e.checkVisibility() : cs.outlineStyle !== "none" && cs.outlineWidth !== "0px";
      }).length;
    });
    const pressed = async () => Promise.all([selection, textTool].map((b) => b.getAttribute("aria-pressed")));
    const before4 = await home();
    /** Hovers, clicks and focuses a block and one of its texts, then hovers Puck's section list. */
    const provoke = async () => {
      await text("ShowcaseHero").scrollIntoViewIfNeeded();
      for (const at of [block("ShowcaseHero"), text("ShowcaseHero"), block("Menu")]) {
        const box = (await at.boundingBox())!;
        await p.mouse.move(box.x + 6, box.y + 6, { steps: 3 });
        await p.waitForTimeout(300);
        assert.equal(await outlines(), 0, "hover: no outline");
        await p.mouse.click(box.x + 6, box.y + 6);
        await p.waitForTimeout(300);
        assert.equal(await outlines(), 0, "click: no outline");
        await p.keyboard.press("Tab");
        assert.equal(await outlines(), 0, "focus: no outline");
        assert.equal(await bar.count(), 0);
        assert.equal(await typing(), false, "no tool: no typing");
      }
      const layer = p.locator("[class*=_Layer-clickable_]").filter({ hasText: "Carte" }).first();
      await layer.hover();
      await p.waitForTimeout(300);
      assert.equal(await outlines(), 0, "section list hover: no outline");
    };
    await load();
    assert.deepEqual(await pressed(), ["false", "false"]);
    await provoke();
    await shot("no-tool");
    await selection.click();
    const hero = (await block("ShowcaseHero").boundingBox())!;
    await p.mouse.move(hero.x + 8, hero.y + 8, { steps: 3 });
    await p.waitForTimeout(300);
    assert.equal(await outlines(), 1, "« Sélection »: the hovered block is outlined");
    await text("ShowcaseHero").scrollIntoViewIfNeeded();
    const t = (await text("ShowcaseHero").boundingBox())!;
    await p.mouse.click(t.x + t.width / 2, t.y + t.height / 2);
    await bar.waitFor();
    assert.equal(await typing(), false, "clicking a text picks its block");
    await shot("selection");
    await selection.click();
    await p.waitForTimeout(300);
    assert.equal(await bar.count() + await outlines(), 0, "off: frame and carousel gone");
    await p.mouse.move(700, 5);
    await provoke();
    step("no tool: no outline on hover, click or focus, nothing picked or typed; « Sélection » picks, and stops when off");

    assert.equal(await sidebars(), 2);
    await textTool.click();
    await p.waitForTimeout(600);
    assert.deepEqual(await pressed(), ["false", "true"]);
    assert.ok(await typing(), "caret in a text on screen, nothing selected");
    assert.equal(await sidebars(), 0, "no sidebar");
    assert.equal(await canvas.locator("[data-puck-overlay]").filter({ visible: true }).count(), 0, "no frame");
    await p.keyboard.type(`-${run}`);
    await p.waitForTimeout(600);
    assert.ok((await canvas.locator("body").innerText()).toLowerCase().includes(`-${run}`), "typing edits the text");
    assert.ok(await typing(), "…and keeps the caret");
    await shot("text");
    // Another text, by a click.
    await block("Menu").scrollIntoViewIfNeeded();
    await text("Menu").scrollIntoViewIfNeeded();
    await text("Menu").click({ force: true });
    await p.waitForTimeout(400);
    assert.ok(await text("Menu").evaluate((e) => e === e.ownerDocument.activeElement), "a click moves the caret");
    assert.equal(await canvas.locator("[data-puck-overlay]").filter({ visible: true }).count() + await sidebars(), 0, "still no frame, no sidebar");
    await textTool.click();
    await p.waitForTimeout(300);
    assert.equal(await typing(), false, "off: the caret is gone");
    assert.equal(await home(), before4, "typing stores nothing by itself");
    await p.getByRole("button", { name: "annuler", exact: true }).click();
    await p.waitForTimeout(600);
    assert.ok(!(await canvas.locator("body").innerText()).toLowerCase().includes(`-${run}`), "one undo reverts it");
    assert.equal(await sidebars() + await outlines(), 0, "undo reopens no sidebar and selects nothing");
    // From the frame.
    await select("ShowcaseHero");
    await toText.click();
    await p.waitForTimeout(600);
    assert.ok(await typing());
    assert.ok(await block("ShowcaseHero").evaluate((e) => e.contains(e.ownerDocument.activeElement)), "caret in the picked block");
    assert.equal(await bar.count() + await sidebars(), 0);
    for (const name of ["sections", "réglages"]) await p.getByRole("button", { name, exact: true }).click();
    await p.waitForTimeout(400);
    assert.equal(await sidebars(), 2, "the dock brings the sidebars back");
    // Puck's own list of sections turns « Sélection » on.
    await p.locator("[class*=_Layer-clickable_]").filter({ hasText: "Pied de page" }).click();
    await bar.waitFor();
    assert.deepEqual(await pressed(), ["true", "false"]);
    step("« Texte » (dock and frame): types without selection nor sidebar, undo included; the section list selects");

    // ---- 4c. Thème, Couleur, Motion ----
    const tab = (name: string) => bar.getByRole("button", { name, exact: true });
    const theme = () => canvas.locator(".site-theme").first().evaluate((e) => [(e as HTMLElement).style.getPropertyValue("--background"), e.getAttribute("data-motion")].join());
    const stored = async () => ((await prisma.page.findFirstOrThrow({ where: { siteId: clone.siteId, slug: "/" } })).puckData as { root: { props: Record<string, string> } }).root.props;
    await load();
    await select("Navbar");
    assert.ok(await tab("Couleur").isDisabled(), "a block without colours");
    await select("ShowcaseHero");
    assert.deepEqual(await bar.locator(":scope > div button").filter({ hasText: /./ }).allTextContents(), ["Style", "Thème", "Couleur", "Motion"]);
    const look = await theme(), root0 = await stored(), heroWas2 = await html("ShowcaseHero");
    await tab("Thème").click();
    await bar.getByText("toute la page").waitFor();
    await p.waitForTimeout(500);
    assert.ok(await live.count() <= 7, "at most 7 previews");
    await pick().click();
    await p.waitForTimeout(700);
    await shot("theme");
    assert.notEqual(await theme(), look, "the whole canvas takes the theme");
    await bar.getByRole("button", { name: "Annuler" }).click();
    assert.equal(await theme(), look, "Annuler");
    await pick().click();
    await p.keyboard.press("Escape");
    assert.equal(await theme(), look, "Escape");
    await pick().click();
    await select("Menu");
    assert.equal(await theme(), look, "another block");
    await select("ShowcaseHero");
    await tab("Thème").click();
    await pick().click();
    await p.waitForTimeout(400);
    const themed = await theme();
    await tab("Couleur").click();
    await p.waitForTimeout(400);
    assert.equal(await theme(), themed, "kept across the tabs");
    await shot("couleur");
    await bar.locator('li button[aria-pressed="false"]').first().click();
    await p.waitForTimeout(400);
    await tab("Motion").click();
    await p.waitForTimeout(600);
    await bar.getByRole("button", { name: /^(Franche|Calme)$/ }).first().click();
    const anim = () => block("ShowcaseHero").evaluate((e) => e.ownerDocument.defaultView!.getComputedStyle(e).animationName);
    await p.waitForTimeout(300);
    assert.match(await anim(), /^site-reveal-/, "the entrance plays on the canvas");
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(await anim(), "none", "reduced motion: not played");
    await p.emulateMedia({ reducedMotion: null });
    await shot("motion");
    const full = await theme();
    assert.notEqual(full, themed, "motion previewed");
    await apply.click();
    await p.waitForTimeout(600);
    assert.ok(await apply.isDisabled());
    assert.equal(await anim(), "none");
    assert.equal(await theme(), full);
    assert.deepEqual(await stored(), root0, "applying stores nothing by itself");
    await p.getByRole("button", { name: "annuler", exact: true }).click();
    await p.waitForTimeout(600);
    assert.equal(await theme(), look, "one undo reverts theme, colour and motion");
    assert.equal(await html("ShowcaseHero"), heroWas2);
    assert.equal(await bar.count(), 1, "undo keeps the selection");
    await p.getByRole("button", { name: "rétablir", exact: true }).click();
    await p.waitForTimeout(600);
    assert.equal(await theme(), full);
    await p.getByRole("button", { name: "Publier" }).first().click();
    await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
    const root1 = await stored();
    assert.ok(root1.theme !== root0.theme && root1.motion !== root0.motion);
    assert.deepEqual({ ...root1, theme: root0.theme, motion: root0.motion }, root0, "the page's other settings are untouched");
    step("Thème, Couleur, Motion: previewed, dropped on every exit, applied as one undo step, reduced motion respected");
    await load();
    await select("Navbar");

    // ---- 5. Narrow canvas ----
    for (const w of [1100, 700, 390, 1500]) {
      await p.setViewportSize({ width: w, height: 850 });
      if (w === 1500) await p.getByTitle("Switch to Small viewport").click(); // phone-width canvas
      await p.waitForTimeout(600);
      await shot(`w${w}`);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}px: no sideways scroll`);
      const dock = (await p.getByRole("navigation", { name: "Outils de l’éditeur" }).boundingBox())!, page = await frameBox();
      assert.ok(dock.x >= 0 && dock.x + dock.width <= w && dock.y + dock.height <= 850 && dock.y >= Math.min(page.y + page.height, 850 - 80), `${w}px: dock in the window ${JSON.stringify(dock)}`);
      if (await bar.count()) {
        for (const b of await bar.locator(":scope > div button").all()) assert.ok(await b.evaluate((e) => { const r = e.getBoundingClientRect(), w = e.ownerDocument.defaultView!, f = w.frameElement!.getBoundingClientRect(), z = f.width / (w.frameElement as HTMLElement).offsetWidth, x = f.x + (r.x + r.width / 2) * z, y = f.y + (r.y + r.height / 2) * z; return w.parent.document.elementFromPoint(x, y) === w.frameElement; }), `${w}px: every control reachable`);
        const box = await bar.evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: e.ownerDocument.documentElement.clientWidth }; });
        const seen = () => bar.locator('li button[aria-pressed="true"]').evaluate((e) => { const a = e.getBoundingClientRect(), u = e.closest("ul")!.getBoundingClientRect(); return a.left >= u.left - 1 && a.right <= u.right + 1; });
        assert.ok(await seen(), `${w}px: current style in view`);
        assert.ok(box.l >= 0 && box.r <= box.w, `${w}px: not clipped ${JSON.stringify(box)}`);
      }
    }
    step("fits a narrow canvas");
    await preview();
    const kept = await current();
    await p.getByTitle("Switch to Large viewport").click();
    await p.waitForTimeout(600);
    assert.equal(await current(), kept, "a preview survives the canvas width");
    assert.ok(await apply.isEnabled());
    assert.deepEqual([...new Set(errors)].filter((e) => !/Failed to load resource|404/.test(e)), [], "no console error");

    // ---- 6. Dashboard dock ----
    for (const w of [1280, 768, 375]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.goto(`${BASE}/dashboard/sites/${clone.siteId}/domains`);
      const nav = p.getByRole("navigation", { name: "Navigation principale" });
      assert.deepEqual(await nav.getByRole("listitem").allInnerTexts().then((t) => t.length), 4); // mes sites, profil, mot de passe, se déconnecter
      const box = (await nav.boundingBox())!, main = (await p.getByRole("heading", { level: 1 }).boundingBox())!;
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}px: no sideways scroll`);
      await shot(`dash${w}`);
      if (w >= 768) {
        assert.ok(box.x + box.width < main.x, `${w}px: clear of the page ${JSON.stringify({ box, main })}`);
        const item = nav.getByRole("link", { name: "mes sites" });
        await item.hover();
        await p.waitForTimeout(500);
        assert.ok((await item.boundingBox())!.width > 50, "grows under the mouse");
        await p.mouse.move(600, 700);
        await p.waitForTimeout(500);
        assert.ok((await item.boundingBox())!.width < 42);
      } else assert.ok(box.y + box.height <= 800 && box.width === w, "bottom bar");
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.setViewportSize({ width: 1280, height: 800 });
    await p.goto(`${BASE}/dashboard`);
    const here = p.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "mes sites" });
    assert.equal(await here.getAttribute("aria-current"), "page");
    await here.hover();
    await p.waitForTimeout(400);
    assert.ok((await here.boundingBox())!.width < 42, "reduced motion: no growth");
    step("dashboard dock: clear of the page, grows, bottom bar on a phone, still with reduced motion");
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
