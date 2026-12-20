// Run (app on :3100 first): npx tsx --conditions=react-server --env-file=.env e2e/guide.e2e.ts
// Guide d'accueil (project C): a new client's dashboard shows the bubble 1/10; the 10 steps done by their gestures at 1440 px, then
// at 390 px; a reload resumes the step; « Quitter » and Escape end it (guideStep = 10); « Guide » restarts it; a step whose target is
// absent shows a centred bubble with « Passer »; the bubble never covers its target nor the dock; no console error.
// The synthetic client and its trial site are deleted at the end (finally).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);

async function main() {
  const user = await prisma.user.create({ data: { email: `e2e-${run}-guide@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  const browser = await chromium.launch();
  const guideStep = async () => (await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { guideStep: true } })).guideStep;
  const savedAs = async (n: number) => {
    for (let i = 0; i < 50 && (await guideStep()) !== n; i++) await new Promise((r) => setTimeout(r, 100));
    assert.equal(await guideStep(), n, "progress saved");
  };
  try {
    const errors: string[] = [];
    const open = async (w: number, h: number) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      await ctx.addCookies([{ name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "CLIENT", mcp: false, sv: user.sessionVersion }), url: BASE }]);
      await ctx.addInitScript("globalThis.__name = (f) => f"); // esbuild wraps the named functions sent to the page
      const p = await ctx.newPage();
      p.on("dialog", (d) => void d.accept());
      p.on("pageerror", (e) => errors.push(`${w}: ${e.message}`));
      p.on("console", (m) => { if (m.type() === "error") errors.push(`${w}: ${m.text()}`); });
      return p;
    };
    const bubble = (p: Page) => p.locator('[role="dialog"][data-guide-bubble]');
    const canvas = (p: Page) => p.frameLocator("#preview-frame");
    const at = async (p: Page, n: number) => {
      await bubble(p).getByText(`${n}/10`, { exact: true }).waitFor({ timeout: 60_000 });
      await p.waitForFunction(() => !!document.querySelector("[data-guide-bubble]")?.contains(document.activeElement), null, { timeout: 3000 })
        .catch(() => assert.fail(`${n}/10: focus on the bubble`));
      await clear(p, n);
    };
    /** The bubble covers neither its target (`[data-guide]`, also in the canvas) nor the dock. */
    const clear = async (p: Page, n: number) => {
      await p.waitForTimeout(400); // it follows its target
      const boxes = await p.evaluate(() => {
        const r = (el: Element | null | undefined, dx = 0, dy = 0, z = 1) => {
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return b.width ? { top: dy + b.top * z, left: dx + b.left * z, bottom: dy + b.bottom * z, right: dx + b.right * z } : null;
        };
        const dialog = document.querySelector('[role="dialog"][data-guide-bubble]');
        const id = dialog?.getAttribute("data-guide-bubble");
        const frame = document.querySelector<HTMLIFrameElement>("#preview-frame");
        const f = frame?.getBoundingClientRect();
        const z = f && frame ? f.width / frame.offsetWidth : 1;
        const target = r(document.querySelector(`[data-guide="${id}"]`)) ?? (f ? r(frame!.contentDocument?.querySelector(`[data-guide="${id}"]`), f.left, f.top, z) : null);
        return { bubble: r(dialog)!, dock: r(document.querySelector("nav[data-dock]")), target, view: { w: innerWidth, h: innerHeight } };
      });
      const hit = (a: typeof boxes.bubble, b: typeof boxes.bubble | null) => !!b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      assert.ok(!hit(boxes.bubble, boxes.dock), `${n}/10: off the dock ${JSON.stringify(boxes)}`);
      assert.ok(!hit(boxes.bubble, boxes.target), `${n}/10: off its target ${JSON.stringify(boxes)}`);
      assert.ok(boxes.bubble.left >= 0 && boxes.bubble.right <= boxes.view.w && boxes.bubble.top >= 0 && boxes.bubble.bottom <= boxes.view.h, `${n}/10: inside the window`);
    };
    const pick = async (p: Page) => {
      const selection = p.getByRole("button", { name: "sélection", exact: true });
      if ((await selection.getAttribute("aria-pressed")) !== "true") await selection.click();
      else if (await canvas(p).getByRole("group", { name: "Styles de la section" }).count()) return; // already picked
      const block = canvas(p).locator("[data-puck-component]").nth(1);
      await block.scrollIntoViewIfNeeded();
      // On a text: a click on a photo opens « Changer l'image » instead (trial notice).
      const text = block.locator("[data-puck-overlay-portal][contenteditable]").first();
      await text.scrollIntoViewIfNeeded();
      await text.click({ force: true });
      await canvas(p).getByRole("group", { name: "Styles de la section" }).waitFor();
      await p.waitForTimeout(500); // the carousel settles (a click on the picked block reselects it)
    };
    /** Previews another style in the open tab, then « Appliquer ». */
    const applyOther = async (p: Page) => {
      const bar = canvas(p).getByRole("group", { name: "Styles de la section" });
      const next = bar.getByRole("button", { name: "Suivant" });
      await (await next.isEnabled() ? next : bar.getByRole("button", { name: "Précédent" })).click();
      const apply = bar.getByRole("button", { name: "Appliquer" });
      for (let i = 0; i < 30 && !(await apply.isEnabled()); i++) await p.waitForTimeout(100);
      await apply.click();
    };

    /** The 10 steps, each by its gesture. */
    const journey = async (w: number, h: number) => {
      await prisma.user.update({ where: { id: user.id }, data: { guideStep: null } });
      const p = await open(w, h);
      await p.goto(`${BASE}/dashboard`, { timeout: 120_000 });
      await at(p, 1);
      await p.getByRole("link", { name: "Ouvrir l'éditeur" }).click();
      await p.waitForURL(/\/editor\//);
      await savedAs(1);
      await canvas(p).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
      await at(p, 2);
      await pick(p);
      await at(p, 3);
      await pick(p);
      // Escape on a previewed style cancels the preview, not the guide.
      const styles = canvas(p).getByRole("group", { name: "Styles de la section" });
      await styles.getByRole("button", { name: (await styles.getByRole("button", { name: "Suivant" }).isEnabled()) ? "Suivant" : "Précédent" }).click();
      for (let i = 0; i < 30 && !(await styles.getByRole("button", { name: "Appliquer" }).isEnabled()); i++) await p.waitForTimeout(100);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(300);
      assert.equal(await bubble(p).count(), 1, "Escape in the carousel keeps the guide");
      assert.ok(await styles.getByRole("button", { name: "Appliquer" }).isDisabled(), "…and drops the preview");
      await applyOther(p);
      await at(p, 4);
      await p.getByRole("button", { name: "annuler", exact: true }).click();
      await at(p, 5);
      await savedAs(4);
      await p.reload();
      await canvas(p).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
      await at(p, 5);
      await p.getByRole("button", { name: "texte", exact: true }).click();
      await p.waitForTimeout(500);
      await p.keyboard.type(`-${run}`);
      await at(p, 6);
      await pick(p);
      await canvas(p).getByRole("group", { name: "Styles de la section" }).getByRole("button", { name: "Thème" }).click();
      await canvas(p).getByRole("group", { name: "Styles de la section" }).getByText("toute la page").waitFor();
      await applyOther(p);
      await at(p, 7);
      const other = p.locator('[data-guide="pages"] a[href]').first();
      await other.click();
      await p.waitForURL(/slug=/);
      await savedAs(7);
      await canvas(p).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
      // Step 8 counts a change of screen: the phone, or the large screen when the canvas already shows the phone.
      await at(p, 8);
      const onPhone = (await bubble(p).innerText()).includes("déjà le téléphone");
      if (w === 390) assert.ok(onPhone, "390 px: the canvas starts on the phone, the bubble says so");
      await p.getByTitle(`Switch to ${onPhone ? "Large" : "Small"} viewport`).click();
      await at(p, 9);
      await p.getByRole("button", { name: "Publier" }).click();
      await p.getByRole("status").filter({ hasText: "Page publiée" }).waitFor();
      await at(p, 10);
      await bubble(p).getByRole("button", { name: "Terminer" }).click();
      await bubble(p).getByRole("button", { name: "Essayer un autre modèle" }).waitFor();
      const order = await bubble(p).getByRole("link", { name: "Commander ce modèle" }).getAttribute("href");
      assert.match(order ?? "", /^\/commander\?modele=[a-z0-9-]+$/, "order link names the trial's model");
      await savedAs(10);
      await bubble(p).getByRole("button", { name: "Fermer" }).click();
      assert.equal(await bubble(p).count(), 0, "closed");
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w}: no sideways scroll`);
      step(`${w} px: the 10 steps by their gestures, resumed at 5 after a reload, progress saved, order link`);
      return p;
    };

    const p = await journey(1440, 900);
    // « Guide » in the editor bar restarts at the first editor step (2/10); a section already picked does not count.
    await pick(p);
    await p.getByRole("button", { name: "Guide", exact: true }).click();
    await at(p, 2);
    await savedAs(0);
    await p.waitForTimeout(800);
    await at(p, 2);
    // « Quitter », then Escape from the bubble, the canvas and the dock end it.
    await bubble(p).getByRole("button", { name: "Quitter" }).click();
    assert.equal(await bubble(p).count(), 0);
    await savedAs(10);
    for (const from of ["bubble", "canvas", "dock"] as const) {
      await p.getByRole("button", { name: "Guide", exact: true }).click();
      await at(p, 2);
      await savedAs(0);
      if (from === "canvas") await canvas(p).locator("body").click({ force: true, position: { x: 5, y: 5 } });
      if (from === "dock") await p.getByRole("button", { name: "réglages", exact: true }).focus();
      await p.keyboard.press("Escape");
      await bubble(p).waitFor({ state: "detached" }).catch(() => assert.fail(`Escape from the ${from} quits`));
      await savedAs(10);
    }
    // Opened with no progress (null or 0), the editor starts at its own first step, never the dashboard's.
    for (const guideStep of [null, 0]) {
      await prisma.user.update({ where: { id: user.id }, data: { guideStep } });
      await p.reload();
      await canvas(p).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
      await at(p, 2);
    }
    await prisma.user.update({ where: { id: user.id }, data: { guideStep: 10 } });
    await p.goto(`${BASE}/dashboard`);
    assert.equal(await bubble(p).count(), 0, "quit: no bubble on the dashboard");
    await p.getByRole("button", { name: "Guide", exact: true }).click();
    await at(p, 1);
    step("« Guide » restarts (editor 2/10, dashboard 1/10), a held pick does not count; « Quitter » and Escape from anywhere end it (10); no progress opens the editor at 2/10");
    await p.context().close();

    const phone = await journey(390, 844);
    // A step whose target is absent (no section selected: no carousel) shows a centred bubble with « Passer ».
    await prisma.user.update({ where: { id: user.id }, data: { guideStep: 2 } });
    await phone.reload();
    await canvas(phone).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
    await at(phone, 3);
    const box = (await bubble(phone).boundingBox())!;
    assert.ok(Math.abs(box.x + box.width / 2 - 195) <= 2, `centred: ${JSON.stringify(box)}`);
    await bubble(phone).getByRole("button", { name: "Passer" }).click();
    await at(phone, 4);
    await savedAs(3);
    step("390 px: absent target → centred bubble, « Passer » moves on");
    await phone.context().close();

    // Never on a real site: the same client with a non-trial site sees no bubble.
    const trial = await prisma.site.findFirstOrThrow({ where: { ownerId: user.id, isTrial: true }, select: { id: true } });
    await prisma.site.update({ where: { id: trial.id }, data: { isTrial: false } });
    await prisma.user.update({ where: { id: user.id }, data: { guideStep: 3 } });
    const real = await open(1440, 900);
    await real.goto(`${BASE}/editor/${trial.id}`);
    await canvas(real).locator("[data-puck-component]").first().waitFor({ timeout: 120_000 });
    await real.waitForTimeout(800);
    assert.equal(await bubble(real).count(), 0, "real site: no guide");
    assert.equal(await real.getByRole("button", { name: "Guide", exact: true }).count(), 0, "real site: no « Guide » button");
    await real.goto(`${BASE}/dashboard`);
    assert.equal(await real.getByRole("button", { name: "Guide", exact: true }).count(), 0, "dashboard with a real site: no guide");
    step("real site: no bubble, no « Guide »");
    await real.context().close();

    assert.deepEqual(errors, [], "no console error");
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { ownerId: user.id } });
    await prisma.user.deleteMany({ where: { id: user.id } });
    await prisma.$disconnect();
  }
  console.log("guide e2e ok");
}

main().catch((e) => { console.error(e); process.exit(1); });
