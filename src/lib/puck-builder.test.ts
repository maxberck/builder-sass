// Run: npx tsx src/lib/puck-builder.test.ts
import assert from "node:assert/strict";
import { buildPage, buildSite, validatePage, type BlockSpec } from "./puck-builder";
import { BLOCK_TYPES } from "../config/slots";
import { puckConfig } from "../config/puck.config";
import { BLANK_PAGE } from "../app/editor/[siteId]/slug";

// Page from defaultProps + partial overrides; Navbar first, Footer last whatever the input order; ids `<prefix>-<type>-<i>`.
const page = buildPage("t", { slug: "/carte", title: "Carte", theme: "izakaya", motion: "calm" }, [
  ["Footer", {}],
  ["Hero", { title: "Bonsoir" }],
  ["Navbar", { brand: "Chez Test" }],
]);
assert.equal(page.slug, "/carte");
assert.deepEqual(page.data.content.map((b) => b.type), ["Navbar", "Hero", "Footer"]);
assert.deepEqual(page.data.content.map((b) => b.props.id), ["t-Navbar-0", "t-Hero-1", "t-Footer-2"]);
const hero = page.data.content[1].props as Record<string, unknown>;
assert.equal(hero.title, "Bonsoir", "override wins");
assert.equal(hero.ctaLabel, "Get in touch", "rest comes from defaultProps");
assert.equal((page.data.content[0].props as Record<string, unknown>).variant, "bar");
assert.deepEqual(page.data.root.props, { title: "Carte", description: "", theme: "izakaya", motion: "calm", ornaments: "full" });
assert.deepEqual(page.data.zones, {});
console.log("build page ok");

// Missing Navbar / Footer are added; invalid theme dropped (renders the base styles), invalid motion falls back.
const bare = buildPage("b", { slug: "/", title: "Accueil", theme: "nope", motion: "zoom" }, [["Hero", {}]]);
assert.deepEqual(bare.data.content.map((b) => b.type), ["Navbar", "Hero", "Footer"]);
assert.equal(bare.data.root.props?.theme, undefined);
assert.equal(bare.data.root.props?.motion, "none");
console.log("defaults ok");

// Multi-page site: one theme for all, page ids prefixed per slug so they never collide across pages.
const site = buildSite("s", { theme: "izakaya" }, [
  { slug: "/", title: "Accueil", content: [["Hero", {}]] },
  { slug: "/carte", title: "Carte", content: [["Menu", {}]] },
]);
assert.deepEqual(site.map((p) => p.slug), ["/", "/carte"]);
assert.ok(site.every((p) => p.data.root.props?.theme === "izakaya"));
assert.equal(site[1].data.content[1].props.id, "s-carte-Menu-1");
assert.equal(site[0].data.content[1].props.id, "s-Hero-1");
for (const p of site) assert.doesNotThrow(() => validatePage(p.slug, p.data));
console.log("build site ok");

// Validation before persistence.
const ok = buildPage("v", { slug: "/", title: "x" }, [["Hero", {}]]).data;
const clone = () => structuredClone(ok);
assert.doesNotThrow(() => validatePage("/", ok));
assert.throws(() => validatePage("/Carte", ok), /slug/i, "non-canonical slug");
assert.throws(() => validatePage("/carte/", ok), /slug/i);
let d = clone(); (d.content[1] as { type: string }).type = "Nope";
assert.throws(() => validatePage("/", d), /inconnu/i, "unknown type");
d = clone(); d.content[1].props.id = d.content[0].props.id;
assert.throws(() => validatePage("/", d), /dupliqué/i, "duplicate id");
d = clone(); d.zones = { "x:y": [] };
assert.throws(() => validatePage("/", d), /zones/i, "non-empty zones");
for (const url of ["javascript:alert(1)", " VBScript:x", "data:text/html,<script>", "java\tscript:x"]) {
  d = clone(); (d.content[1].props as Record<string, unknown>).ctaHref = url;
  assert.throws(() => validatePage("/", d), /lien/i, url);
}
// Image props take https or a site path only (allow-list, 2026-12-16): inline data: images are refused too.
d = clone(); (d.content[1].props as Record<string, unknown>).imageUrl = "data:image/png;base64,AA==";
assert.throws(() => validatePage("/", d), /lien/i, "data:image refused in an image prop");
d = clone(); (d.content[1].props as Record<string, unknown>).imageUrl = "/api/media/a.webp";
assert.doesNotThrow(() => validatePage("/", d), "uploaded media allowed");
d = clone(); (d as { content: unknown }).content = {};
assert.throws(() => validatePage("/", d), /content/i);
assert.deepEqual([...BLOCK_TYPES].sort(), Object.keys(puckConfig.components).sort(), "BLOCK_TYPES matches puckConfig");
// Strict slot tree gate (Prose is a slot-only leaf: refused at the root).
d = clone(); d.content.splice(1, 0, { type: "Prose", props: { id: "p" } } as never);
assert.throws(() => validatePage("/", d), /racine/, "leaf at root");
assert.throws(() => validatePage("/", JSON.parse(JSON.stringify(ok).replace('"props":{', '"props":{"__proto__":{"a":1},'))), /clé interdite/, "proto key");
console.log("validate ok");

// Nested slot specs: deterministic ids <parentId>-<slot>-<j>, validated by the slot grammar.
const nestedSpec = (): BlockSpec[] => [["Band", { content: [["Grid", { items: [["Media", {}], ["Prose", {}]] }]] }]];
const np = buildPage("x", { slug: "/", title: "T" }, nestedSpec());
const nband = np.data.content[1] as { props: { id: string; content: { props: { id: string; items: { props: { id: string } }[] } }[] } };
assert.equal(nband.props.id, "x-Band-1");
assert.equal(nband.props.content[0].props.id, "x-Band-1-content-0");
assert.equal(nband.props.content[0].props.items[1].props.id, "x-Band-1-content-0-items-1");
assert.doesNotThrow(() => validatePage("/", np.data));
assert.deepEqual(buildPage("x", { slug: "/", title: "T" }, nestedSpec()), np, "stable ids");
console.log("nested build ok");

// The editor's blank page must stay a valid structure for the builder too.
assert.doesNotThrow(() => validatePage("/", { root: { props: {} }, content: BLANK_PAGE as never, zones: {} }));
console.log("puck builder ok");
