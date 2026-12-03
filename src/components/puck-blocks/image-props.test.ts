// Run: npx tsx src/components/puck-blocks/image-props.test.ts
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Render } from "@measured/puck/rsc";
import type { Data } from "@measured/puck";
import { findImageProp, setPath } from "./image-props";
import { puckConfig } from "@/config/puck.config";
import { RESTAURANTS } from "@/../prisma/restaurants/index";

assert.deepEqual(findImageProp({ imageUrl: "a.jpg", imageUrlAlt: "x" }, "a.jpg"), { path: ["imageUrl"], altPath: ["imageUrlAlt"] });
assert.deepEqual(findImageProp({ image: "a.jpg", imageAlt: "x" }, "a.jpg"), { path: ["image"], altPath: ["imageAlt"] });
assert.deepEqual(findImageProp({ imageUrl: "a.jpg", imageAlt: "x" }, "a.jpg"), { path: ["imageUrl"], altPath: ["imageAlt"] });
assert.deepEqual(findImageProp({ images: [{ url: "b", alt: "" }, { url: "a", alt: "" }] }, "a"), { path: ["images", 1, "url"], altPath: ["images", 1, "alt"] });
assert.deepEqual(findImageProp({ items: [{ image: "d" }, { image: "d" }] }, "d", 1)!.path, ["items", 1, "image"]);
assert.equal(findImageProp({ items: [{ image: "d" }] }, "d", 1), null);
assert.deepEqual(findImageProp({ imageUrl: "a" }, "a")!.altPath, null);
assert.equal(findImageProp({ title: "a" }, "zzz"), null);
assert.equal(findImageProp({ id: "a" }, "a"), null, "id is skipped");
assert.deepEqual(setPath({ a: 1 }, ["__proto__", "x"], 1), { a: 1 }, "no prototype pollution");
assert.equal(({} as Record<string, unknown>).x, undefined);
const o = { items: [{ image: "a" }] };
assert.deepEqual(setPath(o, ["items", 0, "image"], "b"), { items: [{ image: "b" }] });
assert.equal(o.items[0].image, "a");
console.log("findImageProp / setPath ok");

// Block types whose <img> src is not a prop: type -> precise reason.
// Only the repeats (n >= 1) of a src may fail; the first copy must always resolve.
const UNRESOLVED: Record<string, string> = {
  Facets: "FacetPhoto draws one prop 4 times (shards, copies 2-4 aria-hidden): the top shard is rank 3 of one src",
  ShowcaseHero: "its facette layout uses FacetPhoto: one prop drawn as 4 shard imgs",
};

const unescape = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const VOID = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "col"]);

/** src of every <img> outside a data-ornament subtree (tag-stack scan of static HTML). */
function imgSrcs(html: string): string[] {
  const out: string[] = [];
  const stack: { tag: string; orn: boolean }[] = [];
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
    const [raw, close, tag, attrs] = m;
    const name = tag.toLowerCase();
    if (close) {
      const i = stack.map((s) => s.tag).lastIndexOf(name);
      if (i >= 0) stack.length = i;
      continue;
    }
    const orn = stack.some((s) => s.orn) || /\sdata-ornament[\s=>/]|\sdata-ornament$/.test(attrs);
    if (name === "img") {
      const src = /\ssrc="([^"]*)"/.exec(attrs)?.[1];
      if (!orn && src) out.push(unescape(src));
    } else if (!VOID.has(name) && !raw.endsWith("/>")) stack.push({ tag: name, orn });
  }
  return out;
}

let imgs = 0;
const bad: string[] = [];
for (const site of RESTAURANTS) {
  for (const page of site.pages) {
    for (const block of page.content as { type: string; props: Record<string, unknown> }[]) {
      const data = { root: { props: { title: page.title, theme: site.theme, motion: site.motion } }, content: [block] } as unknown as Data;
      const seen = new Map<string, number>();
      for (const src of imgSrcs(renderToStaticMarkup(createElement(Render, { config: puckConfig, data })))) {
        const n = seen.get(src) ?? 0;
        seen.set(src, n + 1);
        if (findImageProp(block.props, src, n)) imgs++;
        else if (!(n >= 1 && UNRESOLVED[block.type])) bad.push(`${site.id}${page.slug} ${block.type}: ${src}`);
      }
    }
  }
}
assert.deepEqual(bad, [], "demo <img> not found in block props");
assert.ok(imgs > 0);
console.log(`demo images resolved ok (${imgs} imgs)`);
