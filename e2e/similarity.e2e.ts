// Run (app on :3100 first; no DB, no session): npx tsx e2e/similarity.e2e.ts
// anti-slop-ui-auditor checklist §2c, scripted: each zone (opening, page header, form, footer) of every demo is painted
// on a 12×8 grid at 1440 (text 1, field 2, image 3, heading 4) and every pair of sites is compared cell by cell.
// MAX=<0..1> is the ceiling (default 0.4); ONLY=<regex> limits the sites (demo key). Exit 1 when a pair reaches it.
// Two scores: `cells` = equal cells / 96 (the checklist's measure), `ink` = equal cells / cells painted in either site
// (empty-empty cells don't count, so a sparse zone isn't « alike » because both are mostly blank). The gate uses `ink`.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { RESTAURANTS } from "../prisma/restaurants";
import { demoSiteKey } from "../src/lib/demo";

const BASE = process.env.E2E_BASE ?? "http://localhost:3100";
const MAX = Number(process.env.MAX ?? 0.4);
const ONLY = new RegExp(process.env.ONLY ?? ".");
const COLS = 12, ROWS = 8;
type Zone = "opening" | "header-carte" | "header-histoire" | "form" | "footer";
const ZONES: [Zone, string, string][] = [
  ["opening", "/", ".site-theme section"],
  ["header-carte", "/carte", ".site-theme section"],
  ["header-histoire", "/histoire", ".site-theme section"],
  ["form", "/contact", ".site-theme section:has(form)"], // the whole contact section: a bare field stack is alike everywhere
  ["footer", "/", ".site-theme footer"],
];

/** Runs in the page: paints the first `sel` element (cropped to one 900px screen) on a COLS×ROWS grid. */
function paint([sel, cols, rows]: [string, number, number]): number[] | null {
  const zone = document.querySelector(sel);
  if (!zone) return null;
  const z = zone.getBoundingClientRect();
  const top = z.top + scrollY, h = Math.min(z.height, 900);
  const grid: number[] = Array(cols * rows).fill(0);
  const mark = (r: DOMRect, v: number) => {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      // overlap, not the cell centre: a one-line footer or a thin rule would fall between centres and paint nothing
      const x0 = z.left + (x * z.width) / cols, y0 = top + (y * h) / rows;
      if (r.width && r.height && r.left < x0 + z.width / cols && r.right > x0 && r.top + scrollY < y0 + h / rows && r.bottom + scrollY > y0) grid[y * cols + x] = Math.max(grid[y * cols + x], v);
    }
  };
  for (const e of zone.querySelectorAll<HTMLElement>("*")) {
    if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest("[aria-hidden=true], .sr-only")) continue;
    const cs = getComputedStyle(e);
    if (e instanceof HTMLImageElement || e.tagName === "VIDEO" || e.tagName === "PICTURE" || /url\(/.test(cs.backgroundImage)) mark(e.getBoundingClientRect(), 3);
    else if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName)) mark(e.getBoundingClientRect(), 2);
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
    const range = document.createRange();
    range.selectNodeContents(e);
    // highest value wins a cell: heading 4 > image 3 > field 2 > text 1
    for (const r of range.getClientRects()) mark(r, e.closest("h1, h2, h3, h4, h5, h6") ? 4 : 1);
  }
  return grid;
}

async function main() {
const sites = RESTAURANTS.filter((r) => ONLY.test(demoSiteKey(r)));
const grids = new Map<Zone, Map<string, number[]>>(ZONES.map(([z]) => [z, new Map()]));
const missing: string[] = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
// tsx (esbuild keepNames) wraps the inner arrow of paint() in __name(), which the page doesn't have.
await page.addInitScript("window.__name = (f) => f");
for (const r of sites) {
  const key = demoSiteKey(r);
  for (const path of new Set(ZONES.map(([, p]) => p))) {
    const res = await page.goto(`http://${key}.localhost:${new URL(BASE).port}${path === "/" ? "" : path}`, { waitUntil: "networkidle" });
    if (!res?.ok()) { missing.push(`${key}${path} HTTP ${res?.status()}`); continue; }
    for (const [zone, p, sel] of ZONES) if (p === path) {
      const g = await page.evaluate(paint, [sel, COLS, ROWS] as [string, number, number]);
      if (g) grids.get(zone)!.set(key, g); else missing.push(`${key}${path}: no ${sel}`);
    }
  }
  process.stdout.write(".");
}
await browser.close();
console.log();

const order = sites.map(demoSiteKey);
type Pair = { zone: Zone; a: string; b: string; cells: number; ink: number; painted: number; neighbours: boolean };
const pairs: Pair[] = [];
for (const [zone, m] of grids) {
  const keys = [...m.keys()];
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
    const a = m.get(keys[i])!, b = m.get(keys[j])!;
    let eq = 0, eqInk = 0, painted = 0;
    for (let c = 0; c < a.length; c++) {
      if (a[c] === b[c]) eq++;
      if (a[c] || b[c]) { painted++; if (a[c] === b[c]) eqInk++; }
    }
    pairs.push({ zone, a: keys[i], b: keys[j], cells: eq / a.length, ink: painted ? eqInk / painted : 1, painted,
      neighbours: Math.abs(order.indexOf(keys[i]) - order.indexOf(keys[j])) <= 4 });
  }
}

const pct = (x: number) => `${Math.round(x * 100)} %`;
const over = pairs.filter((p) => p.ink >= MAX).sort((x, y) => y.ink - x.ink);
const report: string[] = [`# Similarity — ${new Date().toISOString().slice(0, 10)}, ${sites.length} sites, 1440, ceiling ${pct(MAX)} (ink)`, ""];
report.push("| zone | pairs | ≥ ceiling (ink) | ≥ 80 % (cells, checklist) | mean ink | worst pair |", "|---|---|---|---|---|---|");
for (const [zone] of ZONES) {
  const zp = pairs.filter((p) => p.zone === zone);
  if (!zp.length) continue;
  const worst = zp.reduce((x, y) => (y.ink > x.ink ? y : x));
  report.push(`| ${zone} | ${zp.length} | ${zp.filter((p) => p.ink >= MAX).length} | ${zp.filter((p) => p.cells >= 0.8).length} | ${pct(zp.reduce((s, p) => s + p.ink, 0) / zp.length)} | ${worst.a} / ${worst.b} ${pct(worst.ink)} |`);
}
// checklist: a group of more than 8 sites alike is a finding; count, per site and zone, how many others reach the ceiling.
const crowd = new Map<string, number>();
for (const p of over) for (const k of [`${p.zone} ${p.a}`, `${p.zone} ${p.b}`]) crowd.set(k, (crowd.get(k) ?? 0) + 1);
const crowded = [...crowd].filter(([, n]) => n > 8).sort((x, y) => y[1] - x[1]);
// whole site: mean ink over the zones both sites have
const whole = new Map<string, number[]>();
for (const p of pairs) whole.set(`${p.a} / ${p.b}`, [...(whole.get(`${p.a} / ${p.b}`) ?? []), p.ink]);
const sitePairs = [...whole].map(([k, v]) => [k, v.reduce((s, x) => s + x, 0) / v.length] as const).sort((x, y) => y[1] - x[1]);
const siteOver = sitePairs.filter(([, m]) => m >= MAX);
report.push("", `## Whole sites (mean of zones) ≥ ${pct(MAX)}: ${siteOver.length} of ${sitePairs.length} pairs, mean ${pct(sitePairs.reduce((s, [, m]) => s + m, 0) / sitePairs.length)}`, "", ...siteOver.map(([k, m]) => `- ${k}: ${pct(m)}`));
report.push("", `## Sites alike to more than 8 others (${crowded.length})`, "", ...crowded.map(([k, n]) => `- ${k}: ${n}`));
report.push("", `## Pairs ≥ ${pct(MAX)} (${over.length}; N = neighbours in RESTAURANTS order, ±4)`, "", "| zone | a | b | ink | cells | painted | N |", "|---|---|---|---|---|---|---|");
report.push(...over.map((p) => `| ${p.zone} | ${p.a} | ${p.b} | ${pct(p.ink)} | ${pct(p.cells)} | ${p.painted} | ${p.neighbours ? "N" : ""} |`));
if (missing.length) report.push("", "## Not measured", "", ...missing.map((m) => `- ${m}`));

const out = process.env.OUT ?? "docs/audits/similarity.md";
writeFileSync(out, report.join("\n") + "\n");
console.log(report.slice(0, 10).join("\n"));
console.log(report.find((l) => l.startsWith("## Whole sites")));
console.log(`\n${over.length} pairs ≥ ${pct(MAX)}, ${crowded.length} crowded site-zones, ${missing.length} not measured → ${out}`);
process.exit(over.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
