// Run: npx tsx prisma/restaurants/restaurants.test.ts            (structure only)
//      CHECK_IMAGES=1 npx tsx prisma/restaurants/restaurants.test.ts   (+ HEAD every image URL, needs network)
import assert from "node:assert/strict";
import { puckConfig } from "../../src/config/puck.config";
import { THEMES } from "../../src/components/puck-blocks/tokens/themes";
import { MOTIONS } from "../../src/components/puck-blocks/tokens/motion";
import { pinsOverlap } from "../../src/components/puck-blocks/editorial/Spread";
import { RESTAURANTS } from "./index";
import { DEMO_TAGS } from "./tags";
import { normalizeTags } from "../../src/lib/catalog";
import { bootstrapAdminEmail, bootstrapAdminPassword, CONFIRM_PRODUCTION, seedRefusal } from "../seed-guard";

assert.ok(seedRefusal({ NODE_ENV: "production" }, []), "production seed refused by default");
assert.equal(seedRefusal({ NODE_ENV: "production" }, [CONFIRM_PRODUCTION]), null, "explicit flag overrides");
assert.equal(seedRefusal({ NODE_ENV: "development" }, []), null);
assert.equal(seedRefusal({}, []), null);

for (const blank of [undefined, "", "  "]) {
  assert.throws(() => bootstrapAdminEmail({ BOOTSTRAP_ADMIN_EMAIL: blank }), /BOOTSTRAP_ADMIN_EMAIL.*\.env/, "missing email refused");
  assert.throws(() => bootstrapAdminPassword({ BOOTSTRAP_ADMIN_PASSWORD: blank }), /BOOTSTRAP_ADMIN_PASSWORD.*\.env/, "missing password refused");
}
assert.throws(() => bootstrapAdminPassword({ BOOTSTRAP_ADMIN_PASSWORD: "change-me-before-seeding" }), /placeholder/, ".env.example password refused");
assert.equal(bootstrapAdminEmail({ BOOTSTRAP_ADMIN_EMAIL: " Admin@Example.com " }), "admin@example.com", "emails are stored lowercase");
assert.equal(bootstrapAdminPassword({ BOOTSTRAP_ADMIN_PASSWORD: " a b " }), " a b ", "password kept verbatim: login does not trim");

const N = RESTAURANTS.length;
assert.equal(N, 65);
assert.equal(new Set(RESTAURANTS.map((r) => r.id)).size, N, "unique site ids");
assert.equal(new Set(RESTAURANTS.map((r) => r.domain)).size, N, "unique domains");
assert.equal(new Set(RESTAURANTS.map((r) => r.theme)).size, N, "one distinct theme per restaurant");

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
      // Spread pins must stay apart on a 390 px phone (photo ~358 x 268 px, 28 px pins + 2 px air).
      if (b.type === "Spread") assert.ok(!pinsOverlap(b.props.pins, 358, 268, 30), `${r.name} ${p.slug}: Spread pins overlap at 390 px`);
      // FlavourMap: square map ~ 330 px wide at 390 px (inset 14 px), 28 px points + 2 px air.
      if (b.type === "FlavourMap") assert.ok(!pinsOverlap(b.props.flavours, 330, 330, 30), `${r.name} ${p.slug}: FlavourMap points overlap at 390 px`);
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
    motion: r.motion,
    // menu-staging (anti-slop-ui-auditor): the main menu of /carte is staged differently from the neighbour's.
    // template-fatigue (anti-slop-ui-auditor): contact forms are staged per style, like menus.
    contact: (() => { const c = r.pages[3].content.find((b) => b.type === "ContactForm"); return c?.type === "ContactForm" ? c.props.layout : ""; })(),
    carte: (() => { const m = r.pages[1].content.find((b) => b.type === "Menu"); return m?.type === "Menu" ? m.props.layout : ""; })(),
    // pre-footer (uxplanet-style-architect §4e): the home block right before the Footer.
    prefooter: (() => { const b = home.at(-2)!; return `${b.type}:${"layout" in b.props ? (b.props.layout ?? "") : ""}`; })(),
    // /contact closes on the form or on the hours: neighbours alternate.
    contactLast: r.pages[3].content.at(-2)!.type,
  };
});
for (const s of sig) assert.ok(s.navbar && s.footer, `${s.name}: explicit navbar + footer variant`);
// Lock 1: no two restaurants open their home page with the same block/layout (all pairs, not only neighbours).
assert.equal(new Set(sig.map((s) => s.hero)).size, N, `lock 1: ${N} distinct openings (${sig.map((s) => s.hero).join(", ")})`);

// Admin catalog: every demo has 2+ tags, already normalized, and no tag list for an unknown site.
assert.deepEqual(Object.keys(DEMO_TAGS).sort(), RESTAURANTS.map((r) => r.id).sort(), "DEMO_TAGS covers exactly the demos");
for (const [id, tags] of Object.entries(DEMO_TAGS)) {
  assert.ok(tags.length >= 2, `${id}: at least 2 tags`);
  assert.deepEqual(normalizeTags(tags), tags, `${id}: tags normalized`);
}

// Lock 2: one signature centerpiece per site (`type` or `type:layout`), present on that site and on no other.
const keys = (r: (typeof RESTAURANTS)[number]) =>
  new Set(r.pages.flatMap((p) => p.content.flatMap((b) => [b.type, `${b.type}:${"layout" in b.props ? b.props.layout : ""}`])));
assert.equal(new Set(RESTAURANTS.map((r) => r.signature)).size, N, `lock 2: ${N} distinct signatures`);
for (const r of RESTAURANTS) {
  assert.ok(keys(r).has(r.signature), `${r.name}: signature ${r.signature} is on the site`);
  for (const o of RESTAURANTS) if (o !== r) assert.ok(!keys(o).has(r.signature), `${o.name} also uses ${r.name}'s signature ${r.signature}`);
}
// Caps live here (the docs point to this file). 10 of the 13 navbar variants and 5 of the 7 motions, for 65 sites, never shared by neighbours.
const capped = (k: "navbar" | "motion" | "footer" | "contact" | "prefooter", max: number) => {
  const count = new Map<string, number>();
  for (const s of sig) count.set(String(s[k]), (count.get(String(s[k])) ?? 0) + 1);
  for (const [v, n] of count) assert.ok(n <= max, `${k} "${v}" used by ${n} sites (max ${max})`);
};
capped("navbar", 7);
capped("motion", 13);
capped("footer", 2);
capped("contact", 2);
capped("prefooter", 2);
// Inner pages: the first block (type:layout) opens at most 8 sites per page, and a site never uses the same header twice
// (2026-11-30: one dark photo header opened 64 inner pages). A dated list is a rail (`chronology`) on 15 sites at most.
for (const [i, slug] of [[1, "/carte"], [2, "/histoire"], [3, "/contact"]] as const) {
  const n = new Map<string, number>();
  for (const r of RESTAURANTS) {
    const b = r.pages[i].content[1];
    const k = `${b.type}:${"layout" in b.props ? (b.props.layout ?? "") : ""}`;
    n.set(k, (n.get(k) ?? 0) + 1);
  }
  for (const [k, c] of n) assert.ok(c <= 8, `${slug}: ${c} sites open on ${k} (max 8)`);
}
for (const r of RESTAURANTS) {
  const heads = r.pages.slice(1).flatMap((p) => (p.content[1].type === "ShowcaseHero" ? [p.content[1].props.layout] : []));
  assert.equal(new Set(heads).size, heads.length, `${r.name}: repeats a page header (${heads.join(", ")})`);
}
const rails = RESTAURANTS.filter((r) => r.pages.some((p) => p.content.some((b) => b.type === "Features" && b.props.layout === "chronology")));
assert.ok(rails.length <= 15, `Features:chronology on ${rails.length} sites (max 15)`);
assert.ok(new Set(RESTAURANTS.flatMap((r) => r.pages.flatMap((p) => p.content.flatMap((b) => (b.type === "ContactForm" ? [b.props.highlights.length] : []))))).size >= 4, "contact forms vary their number of notes (0-5)");
// No uniform fallbacks in a demo: every info section and contact form names its style's layout.
for (const r of RESTAURANTS) for (const p of r.pages) for (const b of p.content) {
  if (b.type === "Features") assert.ok(b.props.layout && b.props.layout !== "cards", `${r.name} ${p.slug}: Features falls back on a uniform card grid`);
  if (b.type === "ContactForm") assert.ok(b.props.layout && b.props.layout !== "stacked", `${r.name} ${p.slug}: ContactForm uses the generic stacked layout`);
  if (b.type === "HoursAndAddress") assert.ok(b.props.layout, `${r.name} ${p.slug}: HoursAndAddress has no explicit layout`);
  if (b.type === "Gallery" && b.props.layout !== "notebook") assert.ok(b.props.frame, `${r.name} ${p.slug}: Gallery names no frame (uxplanet-style-architect §2 surface layer)`);
  if (b.type === "Gallery") for (const im of b.props.images) assert.ok(!/^\d+\s*[·.–-]/.test(im.caption), `${r.name} ${p.slug}: caption "${im.caption}" numbers itself (Gallery numbers captions)`);
}
// One contact layout per site (Osteria has two forms).
for (const r of RESTAURANTS) {
  const ls = new Set(r.pages.flatMap((p) => p.content.flatMap((b) => (b.type === "ContactForm" ? [b.props.layout] : []))));
  assert.equal(ls.size, 1, `${r.name}: one ContactForm layout across pages`);
}
for (let i = 1; i < sig.length; i++) {
  const [a, b] = [sig[i - 1], sig[i]];
  for (const k of ["navbar", "footer", "hero", "opening", "motion", "carte", "contact", "prefooter", "contactLast"] as const) assert.notEqual(a[k], b[k], `no-consecutive-clone: ${a.name} / ${b.name} share ${k} (${b[k]})`);
}

for (const r of RESTAURANTS) {
  assert.ok(r.showcase.style && r.showcase.character, `${r.name}: showcase style + character`);
  assert.match(r.showcase.heroImage, /^https:\/\/images\.unsplash\.com\/photo-/, `${r.name}: showcase image`);
  images.add(r.showcase.heroImage);
  for (const t of strings(r)) for (const w of BANNED) assert.ok(!t.toLowerCase().includes(w), `${r.name}: banned phrase "${w}" in "${t.slice(0, 60)}"`);
  for (const p of r.pages) {
    const [nav, next] = p.content;
    if (nav.type === "Navbar" && nav.props.variant === "overlay")
      assert.ok(next.type === "ShowcaseHero" && ["overlay", "spotlight", "diptych", "fragment", "dots", "pasted", "initial", "wall", "velocity", "swirl", "linocut", "blazon", "field", "stretch", "title", "facts", "band"].includes(next.props.layout ?? ""), `${r.name} ${p.slug}: overlay navbar needs an overlay/spotlight/diptych/fragment/dots/pasted/initial/wall/velocity/swirl/linocut/blazon/field/stretch ShowcaseHero right after it`);
    if (nav.type === "Navbar" && nav.props.variant === "ribbon") assert.ok(nav.props.tagline, `${r.name}: ribbon navbar needs a tagline`);
  }
}

// Macro-architecture (2026-11-29 audit: sites 36-55 all ran hero > signature > 2 blocks, Menu > signature,
// Story > Features > Gallery). Skeleton = block types without Navbar, Footer and the page header, the site's
// signature written SIG. From site 36 on: no shared /, /carte or /histoire skeleton within 5 consecutive sites,
// neighbours differ in page lengths and in the signature's home slot, every 5 sites use 3+ home lengths.
const ARCH_FROM = 35;
const skeleton = (r: (typeof RESTAURANTS)[number], i: number) =>
  r.pages[i].content
    .filter((b) => b.type !== "Navbar" && b.type !== "Footer" && !(i > 0 && b.type === "ShowcaseHero"))
    .map((b) => (b.type === r.signature.split(":")[0] && (!r.signature.includes(":") || `${b.type}:${"layout" in b.props ? b.props.layout : ""}` === r.signature) ? "SIG" : b.type));
const arch = RESTAURANTS.slice(ARCH_FROM).map((r) => ({ name: r.name, sk: r.pages.map((_, i) => skeleton(r, i)) }));
for (let i = 0; i < arch.length; i++) {
  for (let j = i + 1; j < Math.min(i + 5, arch.length); j++)
    for (const [p, slug] of [[0, "/"], [1, "/carte"], [2, "/histoire"]] as const)
      assert.notEqual(arch[i].sk[p].join(">"), arch[j].sk[p].join(">"), `macro-architecture: ${arch[i].name} / ${arch[j].name} share the ${slug} skeleton (${arch[j].sk[p].join(" > ")})`);
  if (i > 0) {
    const [a, b] = [arch[i - 1], arch[i]];
    assert.notEqual(a.sk.map((s) => s.length).join(","), b.sk.map((s) => s.length).join(","), `macro-architecture: ${a.name} / ${b.name} share page lengths`);
    assert.notEqual(a.sk[0].indexOf("SIG"), b.sk[0].indexOf("SIG"), `macro-architecture: ${a.name} / ${b.name} put the signature in the same home slot`);
  }
  // uxplanet-style-architect §4: adjacent sections never share a surface (heroes excepted; Features has no tone = default).
  for (const p of RESTAURANTS[ARCH_FROM + i].pages) {
    const body = p.content.filter((b) => b.type !== "Navbar" && b.type !== "Footer" && b.type !== "ShowcaseHero" && b.type !== "Manifesto");
    for (let k = 1; k < body.length; k++) {
      const tone = (b: (typeof body)[number]) => ("tone" in b.props && b.props.tone) || "default";
      assert.notEqual(tone(body[k - 1]), tone(body[k]), `${arch[i].name} ${p.slug}: ${body[k - 1].type} and ${body[k].type} share the ${tone(body[k])} surface`);
    }
  }
  if (i + 5 <= arch.length) {
    const lens = new Set(arch.slice(i, i + 5).map((s) => s.sk[0].length));
    assert.ok(lens.size >= 3, `macro-architecture: ${arch.slice(i, i + 5).map((s) => s.name).join(", ")} use only ${lens.size} home lengths`);
  }
}

// Home pages must not share the same block sequence either (distinct rhythm per restaurant).
assert.equal(new Set(RESTAURANTS.map((r) => r.pages[0].content.map((b) => b.type).join(">"))).size, N, `${N} distinct home compositions`);

// Motion: every demo has one (caps above).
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
