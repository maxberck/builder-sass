// Run: npx tsx src/components/puck-blocks/composition.test.ts
// Leaf blocks (Prose, Quote, Fact, Media): safe defaults, inline nodes, no client code.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Prose, ProseConfig } from "./leaf/Prose";
import { Quote, QuoteConfig } from "./leaf/Quote";
import { Fact, FactConfig } from "./leaf/Fact";
import { Media, MediaConfig, type MediaProps } from "./leaf/Media";
import { cellClass } from "./leaf/cell";
import { findImageProp } from "./image-props";
import { Render } from "@measured/puck/rsc";
import type { Data } from "@measured/puck";
import { puckConfig } from "@/config/puck.config";
import { SLOT_RULES } from "@/config/slots";
import { TONES } from "./tokens/tones";

const puck = { isEditing: false, dragRef: null };
const html = <P extends object>(C: FunctionComponent<P>, p: P) => renderToStaticMarkup(createElement(C, { ...p, puck } as P));

const m = { ...MediaConfig.defaultProps, image: "https://x.test/a.jpg", alt: "a" } as MediaProps;
assert.doesNotMatch(html(Prose, { ...ProseConfig.defaultProps, level: "h1" as never } as never), /<h1/, "never h1");
assert.match(html(Media, { ...m, loading: "eager" }), /loading="eager"[^>]*fetchPriority="high"|fetchPriority="high"[^>]*loading="eager"/i);
assert.match(html(Media, m), /loading="lazy"/);
assert.doesNotMatch(html(Media, m), /fetchpriority/i);
assert.match(html(Media, { ...m, ratio: "auto" as never }), /aspect-/, "unknown ratio falls back to a reserved one");
assert.match(html(Media, { ...m, image: "" }), /aspect-/, "no image keeps its box");

const withInlineNodes = (c: { fields?: object; defaultProps?: object }) =>
  Object.fromEntries(
    Object.entries({ ...c.defaultProps }).map(([k, v]) => [k, (c.fields as Record<string, { contentEditable?: boolean }>)[k]?.contentEditable ? createElement("span", null, "x") : v]),
  );
for (const [L, C] of [[Prose, ProseConfig], [Quote, QuoteConfig], [Fact, FactConfig]] as const) {
  assert.doesNotMatch(html(L as FunctionComponent<object>, withInlineNodes(C)), /\[object Object\]/, "inline nodes render");
}
assert.deepEqual(findImageProp(m as never, m.image)?.path, ["image"]);
assert.equal(cellClass(undefined), "");
assert.equal(cellClass({ span: "", align: "" }), "");
assert.match(cellClass({ span: "full", sticky: true }), /col-span-full.*sticky|sticky.*col-span-full/);
for (const C of [ProseConfig, QuoteConfig, FactConfig, MediaConfig]) assert.equal(C.inline, true);
for (const f of readdirSync("src/components/puck-blocks", { recursive: true, encoding: "utf8" }).filter((p) => /^(leaf|layout)[\\/][^\\/]+\.tsx$/.test(p)).map((p) => `src/components/puck-blocks/${p}`)) assert.doesNotMatch(readFileSync(f, "utf8"), /^["']use client["']/m, `${f}: Server Component`);


// --- Containers: slot fields match SLOT_RULES both ways ---
type SlotCfg = { fields?: Record<string, { type: string; allow?: string[] }> };
const comps = puckConfig.components as unknown as Record<string, SlotCfg>;
for (const [type, c] of Object.entries(comps)) {
  const slots = Object.entries(c.fields ?? {}).filter(([, f]) => f.type === "slot");
  if (!slots.length) continue;
  assert.deepEqual(slots.map(([k]) => k).sort(), Object.keys(SLOT_RULES[type] ?? {}).sort(), `${type}: slot names`);
  for (const [k, f] of slots) assert.deepEqual(f.allow, [...SLOT_RULES[type][k].allow], `${type}.${k}: allow`);
}
for (const type of Object.keys(SLOT_RULES)) assert.ok(comps[type], `${type}: registered`);

const leaf = (id: string) => ({ type: "Fact", props: { id, ...FactConfig.defaultProps } });
const items = [leaf("f1"), leaf("f2")];
const page = (type: string, props: object) =>
  renderToStaticMarkup(createElement(Render, { config: puckConfig, data: { root: { props: {} }, content: [{ type, props: { id: "c1", ...props } }] } as unknown as Data }));
const grid = (p: object) => page("Grid", { ratio: "1-1", align: "start", gap: "md", mobile: "stack", items, ...p });
const split = (p: object) => page("Split", { side: "left", asideWidth: "narrow", stickyAside: false, mobile: "main-first", main: [leaf("m1")], aside: [leaf("a1")], ...p });
assert.match(grid({ ratio: "1-2" }), /lg:grid-cols-\[1fr_2fr\]/);
assert.match(grid({ mobile: "reverse" }), /flex-col-reverse/);
for (const align of ["start", "center"]) {
  const c = /class="([^"]*flex-col-reverse[^"]*)"/.exec(grid({ mobile: "reverse", align }))?.[1].split(" ") ?? [];
  assert.ok(c.includes("items-stretch") && c.includes(`lg:items-${align}`) && !c.includes(`items-${align}`), `reverse + ${align}: leaves fill the row below lg`);
}
for (const align of ["start", "center"]) for (const mobile of ["two", "stack"]) {
  const c = /class="([^"]*grid[^"]*)"/.exec(grid({ mobile, align }))?.[1].split(" ") ?? [];
  assert.ok(c.includes(`items-${align}`), `${mobile} + ${align}: align applies on mobile too`);
}
assert.match(grid({ mobile: "two" }), /grid-cols-2/);
assert.match(grid({ ratio: "nope", gap: "nope", mobile: "nope", align: "nope" }), /grid/, "unknown choices fall back");
assert.match(split({ stickyAside: true }), /lg:sticky/);
assert.match(split({ stickyAside: true }), /lg:self-start/);
assert.doesNotMatch(split({}), /lg:sticky/);
assert.match(split({ mobile: "aside-first" }), /max-lg:order-/);
const sw = page("Switcher", { threshold: "md", items });
assert.match(sw, /@container|container-type/);
assert.doesNotMatch(sw, /<script/);
// Leaves are direct children of the layout element: no wrapper div between them.
assert.match(grid({}), /<div class="[^"]*grid[^"]*"><div class="min-w-0/, "no wrapper between grid and leaf");
const band = (p: object) => page("Band", { as: "section", tone: "default", space: "md", width: "content", content: items, ...p });
assert.match(band({ as: "aside" }), /<aside class=/);
assert.match(band({ as: "nope" }), /<section class=/, "unknown tag falls back");
for (const [tone, t] of Object.entries(TONES)) assert.ok(band({ tone }).includes(t.section), `Band tone ${tone} uses the measured pair`);
assert.match(band({ tone: "nope" }), /bg-background text-foreground/, "unknown tone falls back");
assert.doesNotMatch(band({}), /overflow-hidden/);
console.log("composition ok");
