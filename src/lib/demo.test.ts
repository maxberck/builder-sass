// Run: npx tsx src/lib/demo.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FEATURED_DEMO_IDS, demoData, demoSiteKey, featuredDemos, findDemoPage, modelFromKey, orderHref, prefixDemoLinks, wideCard } from "./demo";
import { RESTAURANTS } from "../../prisma/restaurants";

const base = "/demo/kuro-izakaya";
const links = (href: string) => prefixDemoLinks({ links: [{ href }] }, base).links[0].href;
assert.equal(links("/carte"), "/demo/kuro-izakaya/carte");
assert.equal(links("/"), "/demo/kuro-izakaya");
assert.equal(links("/contact#reservation"), "/demo/kuro-izakaya/contact#reservation");
for (const keep of ["#reservation", "mailto:a@b.example", "tel:+3225379204", "https://www.openstreetmap.org/x", "//evil.example/x", ""])
  assert.equal(links(keep), keep, `unchanged: ${keep}`);
assert.equal(prefixDemoLinks({ primaryHref: "/carte", mapUrl: "/x" }, base).primaryHref, "/demo/kuro-izakaya/carte", "any *Href key");
assert.equal(prefixDemoLinks({ mapUrl: "/x" }, base).mapUrl, "/x", "non-href keys untouched");

const input = { links: [{ href: "/carte" }] };
prefixDemoLinks(input, base);
assert.equal(input.links[0].href, "/carte", "does not mutate the seed data");

assert.equal(demoSiteKey(RESTAURANTS[2]), "kuro-izakaya");
assert.equal(findDemoPage("nope", undefined), null);
assert.equal(findDemoPage("toString", undefined), null);
assert.equal(findDemoPage("kuro-izakaya", ["x"]), null);
assert.equal(findDemoPage("kuro-izakaya", ["carte", "x"]), null);
assert.equal(findDemoPage("kuro-izakaya", undefined)?.page.slug, "/");
assert.equal(findDemoPage("kuro-izakaya", ["carte"])?.page.slug, "/carte");

const data = demoData(findDemoPage("kuro-izakaya", ["contact"])!);
assert.equal((data.root.props as { theme?: string }).theme, "izakaya");
const form = data.content.find((b) => b.type === "ContactForm");
assert.equal((form?.props as { preview?: boolean }).preview, true, "contact form disabled in previews");
const nav = data.content[0].props as { links: { href: string }[] };
assert.equal(nav.links[1].href, "/demo/kuro-izakaya/carte");

console.log("demo ok");

// Landing #modeles grid: sequential placement (no dense packing) must leave no empty cell at 2 and 3 columns.
const holes = (n: number, cols: 2 | 3) => {
  let col = 0, gaps = 0;
  for (let i = 0; i < n; i++) {
    const w = cols === 2 ? wideCard(i, n).md : wideCard(i, n).lg;
    const span = w ? 2 : 1;
    if (col + span > cols) { gaps += cols - col; col = 0; }
    col = (col + span) % cols;
  }
  return gaps + (col ? cols - col : 0);
};
for (let n = 2; n <= 65; n++) for (const cols of [2, 3] as const) assert.equal(holes(n, cols), 0, `${n} cards, ${cols} columns: no empty cell`);
assert.equal(holes(featuredDemos.length, 3), 0);
assert.equal(holes(featuredDemos.length, 2), 0);

// Curated showcase: exactly 5 real demos, one style each, every motion preset once.
assert.equal(featuredDemos.length, FEATURED_DEMO_IDS.length, "every featured id is a seeded demo");
assert.equal(featuredDemos.length, 5, "exactly 5 featured demos");
assert.equal(new Set(featuredDemos.map((r) => r.showcase.style)).size, featuredDemos.length, "featured: distinct styles");
assert.deepEqual(featuredDemos.map((r) => r.motion).sort(), ["brutal", "calm", "deco", "dramatic", "warm"], "featured: each motion once");

// Landing: cards only, no text-link dump; "modèles" and the CTA go to /demos, which renders every demo as a card.
const landing = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
assert.doesNotMatch(landing, /RESTAURANTS\.map|otherDemos|import { RESTAURANTS/, "landing lists only featuredDemos");
assert.match(landing, /featuredDemos\.map\(\(r, i\) => <DemoCard /, "featured demos render as cards");
assert.match(landing, /\{ label: "Exemples", href: "\/demos" \}/, "navbar Exemples -> /demos");
assert.match(landing, /all: \{ label: "[^"]+", href: "\/demos" \}/, "CTA -> /demos");
const demos = readFileSync(new URL("../app/demos/page.tsx", import.meta.url), "utf8");
assert.match(demos, /RESTAURANTS\.map\(\(r, i\) => <DemoCard [^>]*detailed/, "/demos renders all demos as detailed cards");
assert.equal(RESTAURANTS.length, 65);
for (const r of RESTAURANTS) {
  assert.ok(r.showcase.city && r.showcase.concept, `${r.name}: city + concept`);
  assert.equal(r.showcase.layers.filter(Boolean).length, 3, `${r.name}: layers 2-4 named`);
}
console.log("landing grid ok");

// Order entry points: /commander?modele=<key> round-trips to the featured demo id; no model = "Autre style".
assert.equal(orderHref(), "/commander");
for (const r of featuredDemos) {
  assert.equal(orderHref(r), `/commander?modele=${demoSiteKey(r)}`);
  assert.equal(modelFromKey(demoSiteKey(r))?.id, r.id, `${r.id}: key -> id`);
}
console.log("order links ok");
