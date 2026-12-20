// Run (app on :3100 first; no DB, no session): npx tsx e2e/style-measures.e2e.ts
// Measures the computed style of each demo (65 sites × 4 pages × 1440 and 390): h1, h2, p, button, nav, footer and the
// background of every top-level section. Colours are read through a 1×1 canvas (any CSS colour syntax), then turned into
// OKLCH in Node (Ottosson). Output: docs/audits/style-measures/sites/<key>.json and index.json.
// ONLY=<regex> limits the sites (demo key). OUT=<dir> changes the output folder.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright";
import { RESTAURANTS } from "../prisma/restaurants";
import { demoSiteKey } from "../src/lib/demo";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const ONLY = new RegExp(process.env.ONLY ?? ".");
const OUT = process.env.OUT ?? "docs/audits/style-measures";
const PATHS = ["/", "/carte", "/histoire", "/contact"];
const VIEWPORTS = [1440, 390];
const HEIGHT: Record<number, number> = { 1440: 900, 390: 844 };
const CONCURRENCY = 3;

type Rgba = [number, number, number, number];
type Oklch = [number, number, number];
type Col = { hex: string; oklch: Oklch };
type Raw = {
  fontFamily: string; fontSize: number; fontWeight: number; letterSpacing: number; textTransform: string;
  color: Rgba; layers: Rgba[]; borderRadius: number; borderWidth: number; boxShadow: string;
};
type Probe = { h1: Raw | null; h2: Raw | null; p: Raw | null; button: Raw | null; nav: Raw | null; footer: Raw | null; sections: Rgba[][] };
type Out = Omit<Raw, "color" | "layers"> & { color: Col; background: Col };
type PageOut = { h1: Out | null; h2: Out | null; p: Out | null; button: Out | null; nav: Out | null; footer: Out | null; sections: Col[] };
type SiteOut = { key: string; style: string | null; measuredAt: string; pages: Record<string, Record<string, PageOut | null>>; errors: string[] };

/** Runs in the page (shim: window.__name). Returns raw values; colours are RGBA 0-255 from the canvas. */
function probe(): Probe {
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|math|emoji|fangsong)$/i;
  const root: Element = document.querySelector(".site-theme") ?? document.body;
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const rgba = (v: string): Rgba => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data) as Rgba;
  };
  const vis = (e: Element) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && (e as HTMLElement).checkVisibility({ visibilityProperty: true, opacityProperty: true });
  };
  const all = (sel: string) => [...root.querySelectorAll(sel)];
  const first = (sel: string, ok: (e: Element) => boolean = () => true) => all(sel).find((e) => vis(e) && ok(e)) ?? null;
  const notNav = (e: Element) => !e.closest("nav");
  // every ancestor background up to an opaque one (source-over is applied in Node)
  const layers = (e: Element): Rgba[] => {
    const out: Rgba[] = [];
    for (let n: Element | null = e; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) out.push(c);
      if (c[3] === 255) break;
    }
    return out;
  };
  const el = (e: Element | null): Raw | null => {
    if (!e) return null;
    const cs = getComputedStyle(e);
    const names = cs.fontFamily.split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter((n) => n && !/Fallback/.test(n));
    const real = names.filter((n) => !GENERIC.test(n));
    const fontFamily = real.find((n) => document.fonts.check(`16px "${n}"`)) ?? real[0] ?? names[0] ?? cs.fontFamily;
    return {
      fontFamily,
      fontSize: parseFloat(cs.fontSize),
      fontWeight: Number(cs.fontWeight),
      letterSpacing: cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing),
      textTransform: cs.textTransform,
      color: rgba(cs.color),
      layers: layers(e),
      borderRadius: parseFloat(cs.borderTopLeftRadius),
      borderWidth: Math.max(parseFloat(cs.borderTopWidth), parseFloat(cs.borderRightWidth), parseFloat(cs.borderBottomWidth), parseFloat(cs.borderLeftWidth)),
      boxShadow: cs.boxShadow,
    };
  };
  const looksLikeButton = (e: Element) => {
    const s = getComputedStyle(e);
    return parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.paddingLeft) > 0 || rgba(s.backgroundColor)[3] > 0;
  };
  const button =
    first(".motion-cta") ??
    first('a[class*="bg-primary"], button[class*="bg-primary"]', notNav) ??
    all("main a[href], main button").find((e) => vis(e) && notNav(e) && looksLikeButton(e)) ??
    null;
  const footer = root.querySelector("footer");
  const topSections = all("section").filter((s) => !s.parentElement?.closest("section"));
  return {
    h1: el(first("h1")),
    h2: el(first("h2")),
    p: el(first("p", (e) => notNav(e) && !e.closest("footer") && (e.textContent ?? "").trim().length >= 40)),
    button: el(button),
    nav: el(first("nav")),
    footer: el(first("footer")),
    sections: [...topSections.map(layers), ...(footer ? [layers(footer)] : [])],
  };
}

/** Runs in the page: scrolls to the bottom and back so lazy images and revealed sections are rendered. */
async function scrollAll() {
  for (let y = 0; y < document.body.scrollHeight; y += 400) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
  }
  window.scrollTo(0, 0);
}

/** sRGB 0-255 → OKLCH (Ottosson 2020). */
function oklch(r: number, g: number, b: number): Oklch {
  const lin = (c: number) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  let H = (Math.atan2(Bb, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return [Number(L.toFixed(3)), Number(Math.hypot(A, Bb).toFixed(3)), Number(H.toFixed(1))];
}

const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
const toCol = (r: number, g: number, b: number): Col => {
  const [R, G, B] = [Math.round(r), Math.round(g), Math.round(b)];
  return { hex: `#${hex(R)}${hex(G)}${hex(B)}`, oklch: oklch(R, G, B) };
};

/** Source-over of the layers (nearest first) on white. */
function compose(layers: Rgba[]): Col {
  let [r, g, b] = [255, 255, 255];
  for (const [R, G, B, A] of [...layers].reverse()) {
    const a = A / 255;
    r = R * a + r * (1 - a);
    g = G * a + g * (1 - a);
    b = B * a + b * (1 - a);
  }
  return toCol(r, g, b);
}

const withCol = (raw: Raw): Out => {
  const { color, layers, ...rest } = raw;
  return { ...rest, color: toCol(color[0], color[1], color[2]), background: compose(layers) };
};

function selfCheck() {
  const white = oklch(255, 255, 255), red = oklch(255, 0, 0);
  assert(Math.abs(white[0] - 1) < 0.002 && white[1] < 0.002, `white ${white}`);
  assert(Math.abs(red[0] - 0.628) < 0.002 && Math.abs(red[1] - 0.258) < 0.002 && Math.abs(red[2] - 29.2) < 0.3, `red ${red}`);
  assert(compose([[255, 0, 0, 128]]).hex === "#ff7f7f", "alpha composite on white");
}
function assert(ok: boolean, msg: string): asserts ok {
  if (!ok) throw new Error(`self-check failed: ${msg}`);
}

async function measure(page: Page, key: string, vw: number, path: string): Promise<Probe> {
  await page.setViewportSize({ width: vw, height: HEIGHT[vw] });
  const res = await page.goto(`http://${key}.localhost:${new URL(BASE).port}${path === "/" ? "" : path}`, { waitUntil: "networkidle" });
  if (!res?.ok()) throw new Error(`HTTP ${res?.status() ?? "no response"}`);
  await page.evaluate(scrollAll);
  return page.evaluate(probe);
}

async function main() {
  selfCheck();
  const sites = RESTAURANTS.filter((r) => ONLY.test(demoSiteKey(r)));
  const outs = new Map<string, SiteOut>();
  const remaining = new Map<string, number>();
  for (const r of sites) {
    const key = demoSiteKey(r);
    const pages: SiteOut["pages"] = {};
    for (const p of PATHS) pages[p] = Object.fromEntries(VIEWPORTS.map((vw) => [String(vw), null]));
    outs.set(key, { key, style: r.showcase?.style ?? null, measuredAt: new Date().toISOString(), pages, errors: [] });
    remaining.set(key, PATHS.length * VIEWPORTS.length);
  }
  const sitesDir = join(OUT, "sites");
  mkdirSync(sitesDir, { recursive: true });
  const queue = sites.flatMap((r) => VIEWPORTS.flatMap((vw) => PATHS.map((path) => ({ key: demoSiteKey(r), vw, path }))));

  const browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: "reduce" });
  // tsx (esbuild keepNames) wraps the inner functions of probe() in __name(), which the page doesn't have.
  await context.addInitScript("window.__name = (f) => f");
  const worker = async (page: Page) => {
    while (queue.length) {
      const { key, vw, path } = queue.shift()!;
      const site = outs.get(key)!;
      let raw: Probe | null = null;
      for (let attempt = 1; attempt <= 2 && !raw; attempt++) {
        try {
          raw = await measure(page, key, vw, path);
        } catch (e) {
          if (attempt === 2) site.errors.push(`${path} ${vw}: ${(e as Error).message.split("\n")[0]}`);
        }
      }
      if (raw) {
        const conv = (x: Raw | null) => (x ? withCol(x) : null);
        site.pages[path][String(vw)] = {
          h1: conv(raw.h1), h2: conv(raw.h2), p: conv(raw.p), button: conv(raw.button), nav: conv(raw.nav), footer: conv(raw.footer),
          sections: raw.sections.map(compose),
        };
      }
      remaining.set(key, remaining.get(key)! - 1);
      if (remaining.get(key) === 0) writeFileSync(join(sitesDir, `${key}.json`), JSON.stringify(site, null, 2) + "\n");
      process.stdout.write(raw ? "." : "x");
    }
  };
  const pages = await Promise.all(Array.from({ length: CONCURRENCY }, () => context.newPage()));
  await Promise.all(pages.map(worker));
  await browser.close();
  console.log();

  const index = sites.map((r) => {
    const key = demoSiteKey(r);
    return { key, style: outs.get(key)!.style, file: `sites/${key}.json`, errors: outs.get(key)!.errors };
  });
  writeFileSync(join(OUT, "index.json"), JSON.stringify(index, null, 2) + "\n");
  const failed = index.filter((i) => i.errors.length);
  console.log(`${sites.length} sites → ${sitesDir}; ${failed.length} with errors`);
  for (const f of failed) console.log(`  ${f.key}: ${f.errors.join("; ")}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
