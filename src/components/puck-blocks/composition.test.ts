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
console.log("composition ok");
