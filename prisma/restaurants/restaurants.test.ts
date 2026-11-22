// Run: npx tsx prisma/restaurants/restaurants.test.ts            (structure only)
//      CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts   (+ HEAD every image URL, needs network)
import assert from "node:assert/strict";
import { puckConfig } from "../../src/config/puck.config";
import { THEMES } from "../../src/components/puck-blocks/themes";
import { MOTIONS } from "../../src/components/puck-blocks/motion";
import { RESTAURANTS } from "./index";

assert.equal(RESTAURANTS.length, 5);
assert.equal(new Set(RESTAURANTS.map((r) => r.id)).size, 5, "unique site ids");
assert.equal(new Set(RESTAURANTS.map((r) => r.domain)).size, 5, "unique domains");
assert.equal(new Set(RESTAURANTS.map((r) => r.theme)).size, 5, "one distinct theme per restaurant");

const images = new Set<string>();
const collect = (v: unknown): void => {
  if (typeof v === "string" && v.includes("images.unsplash.com")) images.add(v);
  else if (Array.isArray(v)) v.forEach(collect);
  else if (v && typeof v === "object") Object.values(v).forEach(collect);
};

for (const r of RESTAURANTS) {
  assert.match(r.domain, /^[a-z0-9-]+\.localhost$/, `${r.domain}: *.localhost resolves locally with no hosts file`);
  assert.ok(r.theme in THEMES, `${r.name}: known theme`);
  assert.deepEqual(r.pages.map((p) => p.slug), ["/", "/carte", "/histoire", "/contact"], `${r.name}: the 4 pages`);

  const layouts = new Set<string>();
  for (const p of r.pages) {
    const types = p.content.map((b) => b.type);
    assert.equal(types[0], "Navbar", `${r.name} ${p.slug}: starts with Navbar`);
    assert.equal(types.at(-1), "Footer", `${r.name} ${p.slug}: ends with Footer`);
    for (const t of types) assert.ok(t in puckConfig.components, `${r.name} ${p.slug}: unknown block ${t}`);
    assert.equal(new Set(p.content.map((b) => b.props.id)).size, p.content.length, `${r.name} ${p.slug}: unique block ids`);
    assert.ok(p.title && p.description, `${r.name} ${p.slug}: SEO title + description`);
    for (const b of p.content) {
      // "featured" = first image spans 2 of 3 columns: 2, 5, 8… images fill every row with no orphan.
      if (b.type === "Gallery" && b.props.layout === "featured") assert.equal((b.props.images.length - 2) % 3, 0, `${r.name} ${p.slug}: featured gallery leaves a gap`);
    }
    layouts.add(types.join(">"));
    collect(p.content);
  }
  assert.equal(layouts.size, 4, `${r.name}: every page has its own composition`);
  assert.ok(r.pages[3].content.some((b) => b.type === "ContactForm"), `${r.name}: /contact has the ContactForm`);
  assert.ok(r.pages[3].content.some((b) => b.type === "HoursAndAddress"), `${r.name}: /contact has hours + address`);
  assert.ok(r.pages[1].content.some((b) => b.type === "Menu"), `${r.name}: /carte has a Menu`);
}

// --- Design pipeline gates (.claude/rules/design-pipeline.md) ---
// Mirrors restaurant-brief-strategist's banned list: change both together.
const BANNED = [
  "voyage culinaire", "symphonie de saveurs", "expérience unique", "laissez-vous tenter", "au cœur de", "écrin",
  "savoureux mélange", "passion", "explosion de saveurs", "fait maison avec amour", "incontournable", "sublimer",
  "niché", "véritable institution", "ambiance chaleureuse", "produits frais et de saison", "cadre idyllique", "pour les papilles", "pépite",
];
const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];

const sig = RESTAURANTS.map((r) => {
  const home = r.pages[0].content;
  const nav = new Set(r.pages.map((p) => JSON.stringify(p.content[0].type === "Navbar" ? p.content[0].props.variant : null)));
  const foot = new Set(r.pages.map((p) => { const b = p.content.at(-1)!; return b.type === "Footer" ? b.props.variant : null; }));
  assert.equal(nav.size, 1, `${r.name}: one navbar variant across pages`);
  assert.equal(foot.size, 1, `${r.name}: one footer variant across pages`);
  const first = home[1];
  return {
    name: r.name,
    navbar: home[0].type === "Navbar" ? home[0].props.variant : undefined,
    footer: [...foot][0],
    hero: `${first.type}:${"layout" in first.props ? first.props.layout : ""}`,
    opening: home.slice(1, 4).map((b) => b.type).join(">"),
  };
});
for (const s of sig) assert.ok(s.navbar && s.footer, `${s.name}: explicit navbar + footer variant`);
// Lock 1: no two restaurants open their home page with the same block/layout (all pairs, not only neighbours).
assert.equal(new Set(sig.map((s) => s.hero)).size, 5, `lock 1: 5 distinct openings (${sig.map((s) => s.hero).join(", ")})`);

// Lock 2: one signature centerpiece per site (`type` or `type:layout`), present on that site and on no other.
const keys = (r: (typeof RESTAURANTS)[number]) =>
  new Set(r.pages.flatMap((p) => p.content.flatMap((b) => [b.type, `${b.type}:${"layout" in b.props ? b.props.layout : ""}`])));
assert.equal(new Set(RESTAURANTS.map((r) => r.signature)).size, 5, "lock 2: 5 distinct signatures");
for (const r of RESTAURANTS) {
  assert.ok(keys(r).has(r.signature), `${r.name}: signature ${r.signature} is on the site`);
  for (const o of RESTAURANTS) if (o !== r) assert.ok(!keys(o).has(r.signature), `${o.name} also uses ${r.name}'s signature ${r.signature}`);
}
assert.equal(new Set(sig.map((s) => s.navbar)).size, 5, "5 distinct navbar variants");
for (let i = 1; i < sig.length; i++) {
  const [a, b] = [sig[i - 1], sig[i]];
  for (const k of ["navbar", "footer", "hero", "opening"] as const) assert.notEqual(a[k], b[k], `no-consecutive-clone: ${a.name} / ${b.name} share ${k} (${b[k]})`);
}

for (const r of RESTAURANTS) {
  assert.ok(r.showcase.style && r.showcase.character, `${r.name}: showcase style + character`);
  assert.match(r.showcase.heroImage, /^https:\/\/images\.unsplash\.com\/photo-/, `${r.name}: showcase image`);
  images.add(r.showcase.heroImage);
  for (const t of strings(r)) for (const w of BANNED) assert.ok(!t.toLowerCase().includes(w), `${r.name}: banned phrase "${w}" in "${t.slice(0, 60)}"`);
  for (const p of r.pages) {
    const [nav, next] = p.content;
    if (nav.type === "Navbar" && nav.props.variant === "overlay")
      assert.ok(next.type === "ShowcaseHero" && (next.props.layout === "overlay" || next.props.layout === "spotlight"), `${r.name} ${p.slug}: overlay navbar needs an overlay/spotlight ShowcaseHero right after it`);
    if (nav.type === "Navbar" && nav.props.variant === "ribbon") assert.ok(nav.props.tagline, `${r.name}: ribbon navbar needs a tagline`);
  }
}

// Home pages must not share the same block sequence either (distinct rhythm per restaurant).
assert.equal(new Set(RESTAURANTS.map((r) => r.pages[0].content.map((b) => b.type).join(">"))).size, 5, "5 distinct home compositions");

// Motion: every demo has one, all 5 distinct (no-consecutive-clone extends to interactions).
assert.equal(new Set(RESTAURANTS.map((r) => r.motion)).size, 5, "5 distinct motions");
for (const r of RESTAURANTS) assert.ok(MOTIONS.includes(r.motion) && r.motion !== "none", `${r.name}: motion`);

// Editor usability: every seeded prop (and array item key) is a Puck field, so clients can edit it.
// A gap here is fixed by adding the field to the block, never by loosening this check.
for (const r of RESTAURANTS) for (const p of r.pages) for (const b of p.content) {
  const fields = puckConfig.components[b.type].fields as Record<string, { arrayFields?: Record<string, unknown> }>;
  for (const [k, v] of Object.entries(b.props)) {
    if (k === "id") continue;
    assert.ok(fields && k in fields, `${r.name} ${p.slug} ${b.type}.${k}: seeded but not editable`);
    const sub = fields[k].arrayFields;
    if (Array.isArray(v) && sub) for (const item of v) for (const ik of Object.keys(item as object))
      assert.ok(ik in sub, `${r.name} ${p.slug} ${b.type}.${k}[].${ik}: seeded but not editable`);
  }
}
for (const k of ["title", "description", "theme", "motion"]) assert.ok(k in puckConfig.root!.fields!, `root.${k} editable`);

for (const url of images) assert.match(url, /^https:\/\/images\.unsplash\.com\/photo-[\w-]+\?/, url);

void (async () => {
  if (process.env.CHECK_IMAGES) {
    const bad = (
      await Promise.all([...images].map(async (u) => ((await fetch(u, { method: "HEAD" })).ok ? null : u)))
    ).filter(Boolean);
    assert.deepEqual(bad, [], "every image URL answers 200");
    console.log(`${images.size} images ok`);
  }
  console.log("restaurants ok");
})();
