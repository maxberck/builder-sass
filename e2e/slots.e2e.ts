// Run (app on :3100 first, fixture written by the user: scripts/slot-fixture.ts --site <id>):
//   SLOT_SITE=<id> npx tsx --conditions=react-server --env-file=.env e2e/slots.e2e.ts
// Blocking check of composable slots in the real editor, as an admin on /editor/<SLOT_SITE>?slug=/composition: a leaf cannot be dragged
// into another slot, nothing accepts a drop, no delete/duplicate on a leaf, the photo and text tools work inside a slot, no horizontal
// overflow at four sizes, Split mobile="aside-first" puts the aside on top, and a forged « Publier » request (a leaf added to Grid.items,
// a Navbar to Band.content) is refused and stores nothing. Reads the fixture page; writes only through « Publier » (refused both times) plus one normal publish of a text edit.
// The synthetic admin is deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { enrolledAdmin } from "./mfa-fixture";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const SITE = process.env.SLOT_SITE;
const SLUG = "/composition";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);

// Ids written by scripts/slot-fixture.ts (`<prefix>-<type>-<i>`, then `-<slot>-<j>` per nesting level).
const ID = {
  gridMedia: "slotfx-Band-1-content-0-items-0",
  gridProse: "slotfx-Band-1-content-0-items-1",
  splitMain: "slotfx-Band-2-content-0-main-0",
  splitAside: "slotfx-Band-2-content-0-aside-0",
};
const FAILED = "La page n’a pas été publiée. Réessayez.";

async function main() {
  assert.ok(SITE, "SLOT_SITE=<id of the admin site holding /composition> is required");
  const where = { siteId_slug: { siteId: SITE, slug: SLUG } };
  let original = JSON.stringify((await prisma.page.findUniqueOrThrow({ where })).puckData);
  const user = await prisma.user.create({ data: enrolledAdmin(`e2e-${run}@example.test`).data });
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
    await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "ADMIN", mcp: false, sv: user.sessionVersion }), url: BASE }]);
    const p = await ctx.newPage();
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    p.on("dialog", (d) => void d.accept()); // beforeunload on a reload with unpublished edits

    const canvas = p.frameLocator("#preview-frame");
    const state = (text: string) => p.getByRole("status").filter({ hasText: text }).waitFor({ timeout: 10_000 });
    const leaf = (id: string) => canvas.locator(`[data-puck-component="${id}"]`);
    const order = () => canvas.locator("[data-puck-component]").evaluateAll((els) => els.map((e) => e.getAttribute("data-puck-component")));
    const load = async () => {
      await p.goto(`${BASE}/editor/${SITE}?slug=${encodeURIComponent(SLUG)}`);
      await p.getByRole("button", { name: "Publier" }).first().waitFor({ timeout: 120_000 });
      await canvas.locator("[data-puck-component]").first().waitFor({ state: "attached", timeout: 120_000 });
      // Puck hides the canvas until its stylesheets are in.
      const frame = p.frames().find((f) => f !== p.mainFrame())!;
      await frame.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--text-4xl") !== "", null, { timeout: 60_000 });
      await p.waitForTimeout(800);
    };
    const view = async (name: "Small" | "paysage" | "Medium" | "Large") => {
      const b = p.locator(`button[title*="${name}"]`);
      if (await b.isEnabled()) await b.click();
      await p.waitForTimeout(700);
    };
    const dialog = p.getByRole("dialog", { name: "Changer l'image" });
    const toolButton = (name: string) => p.getByRole("button", { name, exact: true });
    const setTool = async (want: "none" | "sélection" | "texte") => {
      for (const name of ["sélection", "texte"]) {
        const b = toolButton(name);
        if (((await b.getAttribute("aria-pressed")) === "true") !== (name === want)) await b.click();
      }
    };

    await load();
    const before = await order();
    for (const id of Object.values(ID)) assert.ok(before.includes(id), `the fixture leaf ${id} is in the canvas (run scripts/slot-fixture.ts --site ${SITE})`);

    // ---- 1. A leaf dragged into the other slot: nothing moves, no drop zone wakes up ----
    await setTool("none");
    await leaf(ID.splitMain).scrollIntoViewIfNeeded();
    const from = (await leaf(ID.splitMain).boundingBox())!;
    const to = (await leaf(ID.splitAside).boundingBox())!;
    await p.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await p.mouse.down();
    for (let i = 1; i <= 14; i++) {
      await p.mouse.move(from.x + ((to.x - from.x) * i) / 14 + from.width / 2, from.y + ((to.y - from.y) * i) / 14 + from.height / 2);
      await p.waitForTimeout(40);
    }
    // Puck sets data-puck-dragging on its entry element when a drag starts; its CSS only shows an enabled zone under it.
    const dragging = await canvas.locator("[data-puck-dragging]").count();
    const awake = await canvas.locator('[data-puck-dragging] [class*="DropZone--isEnabled"]').count();
    await p.mouse.up();
    await p.waitForTimeout(500);
    assert.equal(dragging, 0, "mid-drag: no drag started");
    assert.equal(awake, 0, "mid-drag: no drop zone is active");
    assert.deepEqual(await order(), before, "the structure did not move after the drag");
    await state("Aucune modification");
    step("drag a leaf into the other slot: same order, no active drop zone, still « Aucune modification »");

    // ---- 2. No delete / duplicate on a leaf (selected in « Sélection », frame and page) ----
    await setTool("sélection");
    for (const id of Object.values(ID)) {
      await leaf(id).click({ force: true, position: { x: 5, y: 5 } });
      await p.waitForTimeout(250);
      // A click on a Media's photo opens « Changer l'image » (any tool): close it, nothing is applied.
      if (await dialog.isVisible()) await dialog.getByRole("button", { name: "Fermer" }).click();
      const n = (q: Page | ReturnType<Page["frameLocator"]>) => q.locator('button[title="Delete"], button[title="Duplicate"], button[title="Supprimer"], button[title="Dupliquer"]').count();
      assert.equal((await n(p)) + (await n(canvas)), 0, `${id}: no delete or duplicate button`);
    }
    await state("Aucune modification");
    step("no delete or duplicate button on any of the four leaves; selecting is not an edit");

    // ---- 3. Four canvas sizes: no horizontal overflow; at 390 px aside-first puts the aside on top ----
    for (const [name, w] of [["Small", 390], ["paysage", 844], ["Medium", 768], ["Large", 1440]] as const) {
      await view(name);
      const wide = await canvas.locator("body").evaluate((b) => {
        const d = b.ownerDocument;
        return { w: d.defaultView!.innerWidth, over: d.documentElement.scrollWidth > d.documentElement.clientWidth };
      });
      assert.equal(wide.w, w, `${name}: canvas width`);
      assert.equal(wide.over, false, `${name}: no horizontal overflow in the page`);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${name}: no horizontal overflow in the editor`);
      if (name === "Small") {
        await leaf(ID.splitAside).scrollIntoViewIfNeeded();
        const [main, aside] = [(await leaf(ID.splitMain).boundingBox())!, (await leaf(ID.splitAside).boundingBox())!];
        assert.ok(aside.y < main.y, `390 px: the aside is above the main (aside ${aside.y}, main ${main.y})`);
      }
    }
    step("390×844, 844×390, 768, 1440×900: no overflow; at 390 the aside is above the main (aside-first)");
    await view("Large");

    // ---- 4. « Changer l'image » on a Media inside a slot: this image only, one history entry ----
    await setTool("none");
    const img = leaf(ID.gridMedia).locator("img");
    const other = leaf(ID.splitMain).locator("img");
    const [oldSrc, otherSrc] = [(await img.getAttribute("src"))!, (await other.getAttribute("src"))!];
    await leaf(ID.gridMedia).scrollIntoViewIfNeeded();
    // A point of the photo with nothing but Puck's overlay over it.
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
    await img.click(await bare());
    await dialog.waitFor({ timeout: 5_000 });
    await dialog.getByLabel("Lien de l'image").fill("/e2e-slot-2.png");
    await dialog.getByRole("button", { name: "Appliquer" }).click();
    await dialog.waitFor({ state: "hidden" });
    await state("Modifications non publiées");
    assert.equal(await img.getAttribute("src"), "/e2e-slot-2.png", "the clicked image changed");
    assert.equal(await other.getAttribute("src"), otherSrc, "the other Media did not");
    await p.waitForTimeout(400); // Puck records history on a 250 ms debounce
    await toolButton("annuler").click();
    assert.equal(await img.getAttribute("src"), oldSrc, "one undo brings the old image back");
    await state("Aucune modification");
    assert.equal(await toolButton("annuler").isDisabled(), true, "that was the only history entry");
    step("Media in a slot: « Changer l'image » opens, « Appliquer » changes that image only, one undo restores it");

    // ---- 5. « Texte »: the caret goes into the heading of a Prose in the slot ----
    await setTool("texte");
    const heading = leaf(ID.gridProse).locator("h2 [data-puck-overlay-portal][contenteditable]");
    await leaf(ID.gridProse).scrollIntoViewIfNeeded();
    await heading.hover({ force: true });
    await heading.and(canvas.locator('[contenteditable="plaintext-only"]')).waitFor({ timeout: 10_000 });
    await heading.click({ force: true });
    const caret = await heading.evaluate((el) => {
      const d = el.ownerDocument, s = d.getSelection();
      return d.activeElement === el && !!s && s.rangeCount > 0 && el.contains(s.anchorNode);
    });
    assert.ok(caret, "the caret is in the Prose heading");
    await p.keyboard.type(` ${run}`);
    await state("Modifications non publiées");
    assert.ok((await heading.innerText()).includes(run), "the typed text is in the heading");
    step("« Texte »: the caret enters the heading of a Prose in a Grid slot and types");

    const stored = async () => JSON.stringify((await prisma.page.findUniqueOrThrow({ where })).puckData);
    // ---- 5b. A normal « Publier » of the slot page is accepted (strict gate) and the text persists ----
    await p.getByRole("button", { name: "Publier" }).first().click();
    await state("Page publiée");
    await p.reload();
    await canvas.locator("[data-puck-component]").first().waitFor({ state: "attached", timeout: 120_000 });
    assert.ok((await leaf(ID.gridProse).innerText()).includes(run), "the published heading text persisted after reload");
    assert.deepEqual(await order(), before, "structure unchanged by the text edit");
    original = await stored();
    step("normal Publier of a slot page: « Page publiée », text persists after reload");
    await load();

    // ---- 6. Forged « Publier » requests: refused, nothing stored ----
    const forge = async (mutate: (args: unknown[]) => void) => {
      let hits = 0;
      await p.route(/\/editor\//, async (route) => {
        const req = route.request();
        if (req.method() !== "POST" || !req.headers()["next-action"]) return route.continue();
        hits++;
        const body = req.postData() ?? "";
        let args: unknown;
        try { args = JSON.parse(body); } catch { throw new Error(`Server Action body is not plain JSON (multipart?): ${body.slice(0, 80)}`); }
        assert.ok(Array.isArray(args), "action arguments are an array");
        mutate(args);
        await route.continue({ postData: JSON.stringify(args) });
      });
      await p.getByRole("button", { name: "Publier" }).first().click();
      await state(FAILED);
      await p.unroute(/\/editor\//);
      assert.equal(hits, 1, "exactly one Server Action was forged");
    };
    type Node = { type: string; props: Record<string, unknown> };
    const findNode = (args: unknown[], type: string): Node => {
      const data = args.find((a) => a && typeof a === "object" && Array.isArray((a as { content?: unknown }).content)) as { content: Node[] };
      assert.ok(data, "the page data is among the action arguments");
      const walk = (nodes: Node[]): Node | undefined => {
        for (const n of nodes) {
          if (!n || typeof n !== "object" || !n.props) continue; // plain list items (Navbar links…), not blocks
          if (n.type === type) return n;
          for (const v of Object.values(n.props)) if (Array.isArray(v)) { const hit = walk(v as Node[]); if (hit) return hit; }
        }
      };
      const hit = walk(data.content);
      assert.ok(hit, `a ${type} in the page data`);
      return hit;
    };

    await forge((args) => {
      const grid = findNode(args, "Grid");
      const prose = findNode(args, "Prose");
      (grid.props.items as Node[]).push({ type: "Prose", props: { ...prose.props, id: `forged-${run}` } });
    });
    await p.reload();
    await canvas.locator("[data-puck-component]").first().waitFor({ state: "attached", timeout: 120_000 });
    assert.deepEqual(await order(), before, "reload after the forged Grid.items: the original structure");
    assert.equal(await stored(), original, "nothing was stored (Prose injected in Grid.items)");

    await p.getByRole("button", { name: "Publier" }).first().waitFor();
    await forge((args) => {
      const band = findNode(args, "Band");
      const nav = findNode(args, "Navbar");
      (band.props.content as Node[]).push({ type: "Navbar", props: { ...nav.props, id: `forged-nav-${run}` } });
    });
    await p.reload();
    await canvas.locator("[data-puck-component]").first().waitFor({ state: "attached", timeout: 120_000 });
    assert.deepEqual(await order(), before, "reload after the forged Band.content: the original structure");
    assert.equal(await stored(), original, "nothing was stored (Navbar injected in Band.content)");
    step("forged Publier (Prose in Grid.items, Navbar in Band.content): « La page n’a pas été publiée », reload shows the original, database unchanged");

    assert.deepEqual(errors, [], "no page error or console error");
  } finally {
    await browser.close();
    await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
    await prisma.$disconnect();
  }
}

main().then(
  () => console.log("slots.e2e.ts OK"),
  (e) => { console.error(e); process.exitCode = 1; },
);
