// Run (app on :3100 first): npx tsx --conditions=react-server --env-file=.env e2e/responsive.e2e.ts
// The editor's phone and tablet canvas in a real browser, as a client on a cloned site: every Navbar variant shows its burger,
// on top and reachable; the sheet opens above everything in each tool, its labels are editable, and opening it picks and
// stores nothing. The public page (preview link) is read too, with keyboard, scrim and reduced motion. Synthetic user/site are deleted at the end (finally). SHOTS=<folder> saves screenshots.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium, type Page } from "playwright";
import { NavbarConfig } from "../src/components/puck-blocks/navigation/Navbar";
import { encodeSession, SESSION_COOKIE } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { cloneSite, issuePreviewToken } from "../src/lib/site-admin";
import { AdditionsConfig } from "../src/components/puck-blocks/menu/Additions";
import { ConvivesConfig } from "../src/components/puck-blocks/menu/Convives";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const run = randomUUID().slice(0, 8);
const step = (s: string) => console.log(`  ✓ ${s}`);
const VARIANTS = (NavbarConfig.fields!.variant as { options: { value: string }[] }).options.map((o) => o.value);
type PageJson = { root: { props: Record<string, unknown> }; content: { type: string; props: Record<string, unknown> }[] };

async function main() {
  const template = await prisma.site.findFirstOrThrow({ where: { isTemplate: true }, orderBy: { name: "asc" }, select: { id: true } });
  const user = await prisma.user.create({ data: { email: `e2e-${run}@example.test`, passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  // A client's carousel only offers featured styles: the « dock » preview below needs this one unlocked (deleted with the user).
  await prisma.styleGrant.create({ data: { userId: user.id, key: "Navbar.variant.dock" } });
  const browser = await chromium.launch();
  try {
    const clone = await cloneSite(template.id, `e2e-${run}`, { kind: "existing", userId: user.id });
    assert.ok(clone.ok);
    const where = { siteId_slug: { siteId: clone.siteId, slug: "/" } };
    const stored = async () => (await prisma.page.findUniqueOrThrow({ where })).puckData as unknown as PageJson;
    const setVariant = async (variant: string, motion?: string) => {
      const data = await stored();
      const nav = data.content.find((b) => b.type === "Navbar")!.props;
      Object.assign(nav, { variant, brand: "Comptoir des Salaisons", tagline: "Depuis 1954", actionLabel: "Réserver", actionHref: "/contact" });
      nav.links = (nav.links as object[]).map((l, i) => ({ ...l, note: ["18 plats", "jusqu’à 22 h", "depuis 1954", "2 h"][i] }));
      if (motion) data.root.props.motion = motion;
      await prisma.page.update({ where, data: { puckData: data as object } });
    };
    const cookie = { name: SESSION_COOKIE, value: encodeSession({ uid: user.id, role: "CLIENT", mcp: false, sv: user.sessionVersion }), url: BASE };
    const errors: string[] = [];
    const open = async (options: Parameters<typeof browser.newContext>[0]) => {
      const ctx = await browser.newContext(options);
      await ctx.addCookies([cookie]);
      await ctx.addInitScript("globalThis.__name = (f) => f"); // esbuild wraps the named functions sent to the page
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on("dialog", (d) => void d.accept());
      return p;
    };
    const canvas = (p: Page) => p.frameLocator("#preview-frame");
    const load = async (p: Page) => {
      await p.goto(`${BASE}/editor/${clone.siteId}`);
      await canvas(p).locator("[data-puck-component]").first().waitFor({ state: "attached", timeout: 120_000 }); // an overlay bar's wrapper has no height
      // Puck hides the canvas until its stylesheets are in.
      const frame = p.frames().find((f) => f !== p.mainFrame())!;
      await frame.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--text-4xl") !== "", null, { timeout: 60_000 });
      await p.waitForTimeout(800);
    };
    const view = async (p: Page, name: "Small" | "paysage" | "Medium" | "Large") => {
      const b = p.locator(`button[title*="${name}"]`);
      if (await b.isEnabled()) await b.click();
      await p.waitForTimeout(700);
    };
    const shot = (p: Page, n: string) => (process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : undefined);
    const burger = (p: Page) => canvas(p).locator("[data-puck-component] .site-burger").first();
    const sheet = (p: Page) => canvas(p).locator("[data-puck-component] .site-menu");
    const isOpen = (p: Page) => sheet(p).evaluate((e) => e.matches(":popover-open"));
    const press = async (p: Page, what: "burger" | "close") => {
      // Locked blocks are `aria-disabled` (dnd-kit): force, still a real click at that point.
      await (what === "burger" ? burger(p) : sheet(p).locator(".site-burger")).click({ force: true });
      await p.waitForTimeout(400);
    };
    /** The trigger in the canvas: whole, big enough, on top, clear of the brand. */
    const reachable = (p: Page) => burger(p).evaluate((b) => {
      const doc = b.ownerDocument, r = b.getBoundingClientRect();
      const brand = doc.querySelector<HTMLElement>("[data-puck-component] .site-heading, [data-puck-component] nav span")!.getBoundingClientRect();
      return {
        whole: r.left >= 0 && r.top >= 0 && r.right <= doc.documentElement.clientWidth && r.bottom <= doc.defaultView!.innerHeight,
        big: r.width >= 40 && r.height >= 40,
        top: b.contains(doc.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
        clear: brand.right <= r.left + 1 || brand.bottom <= r.top + 1 || brand.top >= r.bottom - 1 || brand.left >= r.right - 1,
        page: doc.documentElement.scrollWidth <= doc.documentElement.clientWidth,
      };
    });
    const good = { whole: true, big: true, top: true, clear: true, page: true };

    // ---- 1. Every variant, phone and tablet canvas ----
    const p = await open({ viewport: { width: 1500, height: 950 } });
    for (const variant of VARIANTS) {
      await setVariant(variant);
      await load(p);
      for (const size of ["Small", "Medium"] as const) {
        await view(p, size);
        assert.deepEqual(await reachable(p), good, `${variant} ${size}: burger`);
        await press(p, "burger");
        assert.ok(await isOpen(p), `${variant} ${size}: opens`);
        await shot(p, `burger-${variant}-${size}`);
        const links = await sheet(p).locator("li a").evaluateAll((as) => as.map((a) => {
          const r = a.getBoundingClientRect(), doc = a.ownerDocument;
          // Links take no pointer in the canvas: the panel under their centre is what must be on top.
          return r.height >= 40 && r.right <= doc.documentElement.clientWidth && !!doc.elementFromPoint(r.x + 4, r.y + r.height / 2)?.closest(".site-menu");
        }));
        assert.ok(links.length > 1 && links.every(Boolean), `${variant} ${size}: links on top of the page`);
        await press(p, "close");
        assert.ok(!(await isOpen(p)), `${variant} ${size}: Fermer`);
        await burger(p).evaluate((b) => b.focus());
        await p.keyboard.press("Enter");
        await p.waitForTimeout(300);
        assert.ok(await isOpen(p), `${variant} ${size}: Enter opens`);
        await p.keyboard.press("Tab");
        await p.keyboard.press("Tab");
        assert.equal(await sheet(p).evaluate((e) => e.querySelector("li a, li [contenteditable]")!.contains(e.ownerDocument.activeElement)), true, `${variant} ${size}: Tab x2 reaches the first link`);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(300);
        assert.ok(!(await isOpen(p)) && (await burger(p).evaluate((b) => b === b.ownerDocument.activeElement)), `${variant} ${size}: Escape closes, focus back on the burger`);
      }
      await view(p, "Large");
      assert.ok(!(await burger(p).isVisible()) && (await sheet(p).locator("li a").first().isVisible()), `${variant}: inline links on a desktop canvas`);
    }
    step(`${VARIANTS.length} variants: burger whole, on top, clear of the brand; sheet above the page (phone, tablet)`);

    // ---- 1a. Canvas sizes, the sidebars open or not (Puck's zoom must not stretch a fixed height) ----
    for (const [size, w, h] of [["Small", 390, 844], ["paysage", 844, 390], ["Large", 1440, 900]] as const) {
      await view(p, size);
      assert.deepEqual(await canvas(p).locator("body").evaluate((b) => [b.ownerDocument.defaultView!.innerWidth, b.ownerDocument.defaultView!.innerHeight]), [w, h], `${size} canvas`);
    }
    step("canvas 390×844, 844×390, 1440×900");

    // ---- 1b. Enter on a link never replaces the canvas ----
    await view(p, "Small");
    await press(p, "burger");
    await sheet(p).locator("li a").first().evaluate((a) => (a as HTMLElement).focus());
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1500);
    assert.ok((await canvas(p).locator("[data-puck-component]").count()) > 1, "Enter on a link: the page is still there");
    assert.equal(await p.locator("#preview-frame").evaluate((f: HTMLIFrameElement) => f.contentWindow!.location.href), "about:srcdoc");
    await p.keyboard.press("Escape");
    step("keyboard: Enter opens, Escape closes; a link never leaves the canvas");

    // ---- 1c. `dock`: carousel and bottom bar never collide ----
    {
      const gap = () => canvas(p).locator("[data-style-bar]").evaluate((e) => {
        const tiles = [...e.children].map((c) => c.getBoundingClientRect().bottom);
        return e.ownerDocument.querySelector("[data-puck-component] .site-dock-bar")!.getBoundingClientRect().top - Math.max(e.getBoundingClientRect().bottom, ...tiles);
      });
      const pick = async (id: RegExp) => { await p.locator("[class*=_Layer-clickable_]").filter({ hasText: id }).first().click(); await canvas(p).locator("[data-style-bar]").waitFor(); await p.waitForTimeout(700); };
      await setVariant("dock");
      await load(p);
      for (const size of ["Small", "Medium", "Large"] as const) {
        await view(p, size);
        for (const block of [/Barre de navigation/, /Ouverture/, /Pied de page/]) {
          await pick(block);
          await shot(p, `dock-carousel-${size}-${block.source.slice(0, 5)}`);
          assert.ok((await gap()) >= 0, `dock ${size} ${block}: carousel above the bar (${await gap()})`);
        }
        await canvas(p).locator("body").evaluate((b) => b.ownerDocument.defaultView!.scrollTo(0, 99999));
        await p.waitForTimeout(500);
        assert.ok((await gap()) >= 0, `dock ${size}: …at the end of the page`);
        const grip = canvas(p).getByRole("button", { name: "Déplacer le panneau" });
        for (let i = 0; i < 30; i++) await grip.press("ArrowDown");
        assert.ok((await gap()) >= 0, `dock ${size}: …dropped as low as it goes`);
        await grip.press("Home");
      }
      // A panel at the bottom when the bar arrives: the style being previewed on another look.
      await setVariant("bar");
      await load(p);
      await view(p, "Small");
      await pick(/Barre de navigation/);
      const low = await canvas(p).locator("[data-style-bar]").evaluate((e) => e.getBoundingClientRect().bottom);
      for (let i = 0; i < 20 && !(await canvas(p).locator("[data-puck-component] .site-dock-bar").count()); i++) {
        await canvas(p).getByRole("group", { name: "Styles de la section" }).getByRole("button", { name: /suivant/i }).click();
        await p.waitForTimeout(700);
      }
      assert.ok((await gap()) >= 0, "dock previewed: the panel moved above the bar");
      assert.ok((await canvas(p).locator("[data-style-bar]").evaluate((e) => e.getBoundingClientRect().bottom)) < low, "…it was lower before");
      await shot(p, "dock-previewed");
      step("dock: the carousel stays above the bottom bar (3 canvases, 3 blocks, end of page, dropped low, bar previewed)");
    }

    // ---- 2. The tools ----
    await setVariant("bar");
    await load(p);
    await view(p, "Small");
    const before = JSON.stringify(await stored());
    const bar = canvas(p).getByRole("group", { name: "Styles de la section" });
    const status = p.getByRole("status").filter({ hasText: /modification/i });
    await press(p, "burger");
    const frame = (await p.locator("#preview-frame").boundingBox())!;
    const scrim = () => p.mouse.click(frame.x + frame.width / 2, frame.y + frame.height - 20);
    await scrim();
    await p.waitForTimeout(300);
    assert.ok(!(await isOpen(p)), "no tool: a tap on the scrim closes it");
    await p.getByRole("button", { name: "sélection", exact: true }).click();
    await press(p, "burger");
    assert.ok((await isOpen(p)) && (await bar.count()) === 0, "« Sélection »: the burger opens the sheet, picks nothing");
    await scrim();
    await p.waitForTimeout(300);
    assert.ok(!(await isOpen(p)) && (await bar.count()) === 0, "…nor does the scrim");
    await press(p, "burger");
    const link = (await sheet(p).locator("li a").first().boundingBox())!;
    await p.mouse.click(link.x + 8, link.y + link.height / 2);
    await bar.waitFor();
    assert.ok(!(await isOpen(p)), "…a click in the sheet picks the navbar and closes it: frame and carousel are not covered");
    assert.equal(await p.locator("#preview-frame").evaluate((f: HTMLIFrameElement) => f.contentWindow!.location.href), "about:srcdoc", "a link never leaves the page being edited");
    assert.equal(await status.innerText(), "Aucune modification");
    assert.equal(await bar.locator("[popover][id]").count(), 0, "thumbnails never share the sheet's id");
    await p.getByRole("button", { name: "texte", exact: true }).click();
    await press(p, "burger");
    const label = sheet(p).locator("li [data-puck-overlay-portal]").first();
    await label.hover({ force: true });
    await p.waitForTimeout(200);
    await label.click({ force: true });
    await p.keyboard.press("End");
    await p.keyboard.type(`-${run}`);
    await p.waitForTimeout(400);
    assert.ok((await label.innerText()).includes(run) && (await isOpen(p)), "« Texte »: a label is edited in the sheet, which stays open");
    assert.equal(await status.innerText(), "Modifications non publiées");
    await shot(p, "burger-text");
    assert.equal(JSON.stringify(await stored()), before, "nothing stored without Publier");
    step("nothing / « Sélection » / « Texte »: opens, closes, picks and edits as it should");

    // ---- 3. The editor on a real phone ----
    const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await load(phone);
    assert.deepEqual(await reachable(phone), good, "phone: burger");
    const b = (await burger(phone).boundingBox())!, dock = (await phone.getByRole("navigation", { name: "Outils de l’éditeur" }).boundingBox())!;
    assert.ok(b.y + b.height < dock.y, "phone: clear of the dock");
    await phone.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await phone.waitForTimeout(400);
    assert.ok(await isOpen(phone), "phone: a tap opens it");
    const list = (await sheet(phone).locator("ul").boundingBox())!;
    assert.ok(list.y + list.height <= dock.y, "phone: the dock hides no link");
    await shot(phone, "burger-phone");
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "phone: no sideways scroll");
    step("real phone: tap opens the sheet, clear of the dock");

    // ---- 4. The public page (preview link): four screens, scrim, Escape, reduced motion, the two new blocks ----
    const data = await stored();
    data.content.splice(-1, 0, { type: "Convives", props: { ...ConvivesConfig.defaultProps, id: `c-${run}` } }, { type: "Additions", props: { ...AdditionsConfig.defaultProps, id: `a-${run}` } });
    await prisma.page.update({ where, data: { puckData: data as object } });
    const { previewToken } = await issuePreviewToken(clone.siteId);
    const url = `${BASE}/preview/${previewToken}`;
    const contrast = (root: string) => {
      const px = (c: string) => { const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!; x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
      const lum = (c: number[]) => c.slice(0, 3).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
      return [...document.querySelectorAll<HTMLElement>(`${root}, ${root} *`)].flatMap((e) => {
        if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) || !e.checkVisibility() || e.closest(".sr-only") || e.offsetWidth < 2) return [];
        const layers: number[][] = [];
        for (let n: Element | null = e; n; n = n.parentElement) { const c = px(getComputedStyle(n).backgroundColor); layers.push(c); if (c[3] === 255) break; }
        const over = (top: number[], under: number[]) => top.map((v, i) => (i < 3 ? v * (top[3] / 255) + under[i] * (1 - top[3] / 255) : 255));
        const bg = layers.reduceRight((under, c) => over(c, under), [255, 255, 255, 255]);
        const [a, b] = [lum(over(px(getComputedStyle(e).color), bg)), lum(bg)].sort((x, y) => y - x);
        return [(a + 0.05) / (b + 0.05)];
      }).reduce((m, v) => Math.min(m, v), 99);
    };
    for (const [variant, motion] of [["dock", "lift"], ["contents", "ink"], ["drawer", "lift"]] as const) {
      await setVariant(variant, motion);
      for (const [w, h] of [[390, 844], [844, 390], [768, 1024], [1440, 900]] as const)
        for (const reducedMotion of ["no-preference", "reduce"] as const) {
          const q = await open({ viewport: { width: w, height: h }, reducedMotion });
          const at = `${variant} ${w}x${h} ${reducedMotion}`;
          await q.goto(url);
          await q.locator(".site-burger").first().waitFor({ state: "attached" });
          await q.waitForLoadState("networkidle");
          const open1 = () => q.locator("#site-menu").evaluate((e) => e.matches(":popover-open"));
          const b = q.locator(".site-burger").first();
          assert.equal(await b.isVisible(), w < 1024, `${at}: burger`);
          assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: no sideways scroll`);
          assert.ok((await q.evaluate(contrast, "nav")) >= 4.5, `${at}: bar contrast`);
          if (w < 1024) {
            const box = (await b.boundingBox())!;
            assert.ok(box.width >= 44 && box.height >= 44, `${at}: burger ${box.width}x${box.height}`);
            await b.click();
            await q.waitForTimeout(500);
            assert.ok(await open1(), `${at}: opens`);
            const s = await q.evaluate(() => {
              const m = document.querySelector("#site-menu")!, panel = m.firstElementChild!, r = panel.getBoundingClientRect(), cs = getComputedStyle(m);
              return { x: r.x, y: r.y, r: r.right, b: r.bottom, dur: cs.transitionDuration, op: cs.opacity, rows: [...m.querySelectorAll("li a")].map((a) => { const t = a.getBoundingClientRect(); return t.height >= 44 && t.left >= r.x && t.right <= r.right + 1; }) };
            });
            assert.ok(s.rows.length > 1 && s.rows.every(Boolean), `${at}: rows`);
            assert.ok((await q.evaluate(contrast, "#site-menu")) >= 4.5, `${at}: sheet contrast`);
            assert.equal(s.op, "1", `${at}: opaque`);
            if (reducedMotion === "reduce") assert.equal(s.dur, "0s", `${at}: no transition`);
            const px = { dock: [w / 2, 12], contents: [w / 2, h - 12], drawer: [12, h / 2] }[variant] as [number, number];
            assert.ok({ dock: s.y >= 47 && Math.round(s.b) === h, contents: s.y === 0 && s.b <= h - 50, drawer: s.x >= w * 0.14 && Math.round(s.r) === w && s.y === 0 }[variant], `${at}: panel ${JSON.stringify(s)}`);
            if (process.env.SHOTS && reducedMotion === "reduce") await q.screenshot({ path: `${process.env.SHOTS}/public-${variant}-${w}-open.png` });
            await q.mouse.click(...px);
            await q.waitForTimeout(200);
            assert.ok(!(await open1()) && q.url() === url, `${at}: the scrim closes, without leaving`);
            await b.focus();
            await q.keyboard.press("Enter");
            await q.waitForTimeout(300);
            assert.ok(await open1(), `${at}: Enter`);
            await q.keyboard.press("Escape");
            assert.ok(!(await open1()), `${at}: Escape`);
          } else assert.equal(await q.locator("nav li a").evaluateAll((as) => as.filter((a) => a.getBoundingClientRect().width > 0).length) > 1, true, `${at}: inline links`);
          // Nothing under the fixed bar at the end of the page; every section is shown there.
          const size = q.locator(`[name="c-${run}-size"]`);
          await size.first().focus();
          await q.keyboard.press("ArrowRight");
          assert.ok(await size.nth(1).isChecked() && (await q.getByText("Près de la fenêtre").isVisible()) && !(await q.getByText("Au comptoir", { exact: true }).isVisible()), `${at}: Convives answers the arrow keys`);
          for (const sel of ["section:has(fieldset > legend)", "section:has(table):has(dl)"]) assert.ok((await q.evaluate(contrast, sel)) >= 4.5, `${at}: ${sel} contrast`);
          if (process.env.SHOTS && reducedMotion === "reduce") {
            await q.evaluate(() => scrollTo(0, 0));
            await q.screenshot({ path: `${process.env.SHOTS}/public-${variant}-${w}.png` });
            if (variant === "drawer") for (const [n, sel] of [["convives", "section:has(fieldset > legend)"], ["additions", "section:has(table):has(dl)"]]) await q.locator(sel).last().screenshot({ path: `${process.env.SHOTS}/public-${n}-${w}.png` });
          }
          // Mid-scroll: never more than 135 px of unrevealed section.
          const worst = await q.evaluate(async () => {
            let worst = 0;
            for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 8) {
              scrollTo(0, y);
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              let blank = 0;
              for (const e of document.querySelectorAll(".site-theme > section")) {
                const r = e.getBoundingClientRect(), cs = getComputedStyle(e), clip = Math.max(0, parseFloat(cs.clipPath.match(/inset\((-?[\d.]+)px/)?.[1] ?? "0"));
                const seen = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
                blank += +cs.opacity < 0.4 ? seen : Math.max(0, Math.min(r.top + clip, innerHeight) - Math.max(r.top, 0));
              }
              worst = Math.max(worst, blank);
            }
            return worst;
          });
          assert.ok(worst <= 135, `${at}: ${worst}px blank`);
          const end = await q.evaluate(() => ({
            hidden: [...document.querySelectorAll(".site-theme > section")].filter((e) => getComputedStyle(e).opacity !== "1").length,
            foot: document.querySelector(".site-theme > footer")!.getBoundingClientRect().bottom,
            bar: document.querySelector(".site-dock-bar")?.getBoundingClientRect().top ?? innerHeight,
          }));
          assert.ok(end.hidden === 0 && end.foot <= end.bar + 1, `${at}: end of page ${JSON.stringify(end)}`);
          await q.context().close();
        }
    }
    step("public page: three new navbars, two motions, two blocks at four screens, with and without motion");
    assert.deepEqual(errors, [], "no page or console error");
  } finally {
    await browser.close();
    await prisma.site.deleteMany({ where: { name: `e2e-${run}` } });
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.$disconnect();
  }
  console.log("responsive e2e ok");
}

main().catch((e) => { console.error(e); process.exit(1); });
