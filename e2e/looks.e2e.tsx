// Run (app on :3100 first; no DB, no session): npx tsx e2e/looks.e2e.tsx
// Every look of every block, holding content written for other sites (what a style change does), on phone and tablet:
// the page never scrolls sideways, no text leaves the screen or is cut by a clipping box, no image is distorted.
// ONLY=<regex> limits the looks (« ShowcaseHero:gilt »).
import assert from "node:assert/strict";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { RESTAURANTS } from "../prisma/restaurants";
import { demoSiteKey, isFeaturedDemo } from "../src/lib/demo";
import { styleFields } from "../src/app/editor/[siteId]/styles";
import { themeStyle } from "../src/components/puck-blocks/tokens/themes";
import { puckConfig } from "../src/config/puck.config";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const WIDTHS = [320, 360, 768];
const CONTENTS = 6; // demos per block, spread over those that use it
// A skewed display line: its bounding box leaves the screen, its ink does not.
const SKEWED = /^ShowcaseHero:velocity|^ContactForm:dash/;

type Block = { type: string; props: Record<string, unknown> };
type Look = { name: string; vars: [string, string][]; html: string };
const looks: Look[] = [];
// Composition blocks only render inside a slot tree (Puck injects the slot renderers): slots.e2e.ts covers them.
const composition = new Set<string>(puckConfig.categories?.Composition?.components ?? []);
for (const [type, c] of Object.entries(puckConfig.components as unknown as Record<string, { render: ComponentType<Record<string, unknown>>; defaultProps?: object }>)) {
  if (composition.has(type)) continue;
  const uses = RESTAURANTS.flatMap((r) => r.pages.flatMap((p) => (p.content as unknown as Block[]).filter((b) => b.type === type).map((b) => ({ r, b }))));
  if (!uses.length) uses.push({ r: RESTAURANTS[0], b: { type, props: {} } }); // no demo has it: its own defaults
  const every = Math.max(1, Math.floor(uses.length / CONTENTS));
  const style = styleFields(type).find((f) => f.tab === "Style");
  for (const value of style?.options.map((o) => o.value) ?? [""])
    for (const { r, b } of uses.filter((_, i) => i % every === 0).slice(0, CONTENTS))
      looks.push({
        name: `${type}:${value} (${r.id})`,
        vars: Object.entries(themeStyle(r.theme)) as [string, string][],
        html: renderToStaticMarkup(createElement(c.render, { ...c.defaultProps, ...b.props, ...(style && { [style.prop]: value }) })),
      });
}

/** Runs in the page. */
function problems() {
  const out: string[] = [], W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W) out.push(`page ${document.documentElement.scrollWidth}px wide`);
  for (const e of document.querySelectorAll<HTMLElement>(".site-theme *")) {
    if (!e.checkVisibility({ visibilityProperty: true }) || e.closest("[aria-hidden=true], svg, .sr-only, .site-ticker")) continue;
    if (e instanceof HTMLImageElement) {
      const r = e.getBoundingClientRect();
      if (getComputedStyle(e).objectFit === "fill" && e.naturalWidth && r.height && Math.abs(e.naturalWidth / e.naturalHeight / (r.width / r.height) - 1) > 0.03) out.push("image distorted");
      continue;
    }
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
    const range = document.createRange();
    range.selectNodeContents(e);
    const t = range.getBoundingClientRect();
    if (t.width < 2) continue;
    const text = `« ${e.textContent!.trim().slice(0, 30)} »`;
    if (t.right > W + 1 || t.left < -1) out.push(`${text} leaves the screen (${Math.round(t.left)}…${Math.round(t.right)})`);
    for (let p = e.parentElement; p; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== "hidden") continue;
      const b = p.getBoundingClientRect();
      if (t.right > b.right + 1 || t.left < b.left - 1) out.push(`${text} is cut`);
      break;
    }
  }
  return [...new Set(out)];
}

async function main() {
  const only = new RegExp(process.env.ONLY ?? "");
  const jobs = looks.filter((l) => only.test(l.name));
  const total = jobs.length, found: string[] = [];
  const browser = await chromium.launch();
  try {
    await Promise.all([0, 1, 2, 3].map(async () => {
      const p = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 360, height: 800 } });
      await p.addInitScript("globalThis.__name = (f) => f"); // tsx
      await p.goto(`${BASE}/demo/${demoSiteKey(RESTAURANTS.find((r) => isFeaturedDemo(r.id))!)}`, { timeout: 120_000 });
      await p.waitForLoadState("networkidle");
      // The app's own styles and fonts; only the site's content is replaced.
      await p.evaluate(() => { document.body.innerHTML = '<div class="site-theme relative bg-background text-foreground" data-ornaments="none"></div>'; });
      for (let look; (look = jobs.pop()); ) {
        await p.evaluate(async ({ vars, html }) => {
          const site = document.querySelector<HTMLElement>(".site-theme")!;
          site.removeAttribute("style");
          for (const [k, v] of vars) site.style.setProperty(k, v);
          site.innerHTML = html;
          site.getBoundingClientRect();
          await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]);
        }, look);
        for (const width of WIDTHS) {
          await p.setViewportSize({ width, height: 800 });
          const bad = (await p.evaluate(problems)).filter((b) => b.startsWith("page") || !SKEWED.test(look.name));
          if (bad.length) found.push(`${look.name} @${width}: ${bad.slice(0, 3).join(" ; ")}`);
        }
      }
    }));
  } finally {
    await browser.close();
  }
  assert.ok(total, "no look");
  assert.deepEqual(found.sort(), [], "clean at every width");
  console.log(`  ✓ ${total} renders of ${new Set(looks.map((l) => l.name.split(" ")[0])).size} looks at ${WIDTHS.join(" / ")} px\nlooks e2e ok`);
}

main().catch((e) => { console.error(e); process.exit(1); });
