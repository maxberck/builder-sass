// Run: npx tsx "src/app/editor/[siteId]/styles.test.ts"
// Style carousel: every style has its own French name, every thumbnail renders, and nothing unconfirmed can reach Puck's data.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { puckConfig } from "@/config/puck.config";
import { RESTAURANTS } from "../../../../prisma/restaurants";
import { STYLE_NAMES } from "./styleNames";
import { styleFields } from "./styles";

const types = Object.keys(puckConfig.components);
const used = new Set<string>();
for (const type of types)
  for (const { prop, options } of styleFields(type)) {
    for (const o of options) {
      used.add(o.value);
      assert.ok(STYLE_NAMES[o.value], `${type}.${prop} « ${o.value} » has a French name`);
    }
    const names = options.map((o) => o.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${type}.${prop}: one name per style`);
  }
assert.deepEqual(Object.keys(STYLE_NAMES).filter((v) => !used.has(v)), [], "no name without a style");
assert.deepEqual(styleFields("ShowcaseHero").map((f) => f.prop), ["layout", "tone"]);
assert.deepEqual(styleFields("Navbar").map((f) => f.prop), ["variant"]);
assert.deepEqual(styleFields("Nope"), []);
console.log(`style names ok (${used.size} values, ${types.filter((t) => styleFields(t).length).length}/${types.length} blocks)`);

// A thumbnail that throws would take the editor down with the unsaved edits: every style, with every demo's own content.
type Block = { type: string; props: Record<string, unknown> };
let n = 0;
for (const r of RESTAURANTS)
  for (const p of r.pages)
    for (const b of p.content as unknown as Block[]) {
      const c = (puckConfig.components as unknown as Record<string, { render: ComponentType<Record<string, unknown>>; defaultProps?: object }>)[b.type];
      for (const { prop, options } of styleFields(b.type))
        for (const o of options) {
          const out = renderToStaticMarkup(createElement(c.render, { ...c.defaultProps, ...b.props, [prop]: o.value, id: undefined, puck: { isEditing: true } }));
          assert.doesNotMatch(out, /data-editor-control/, `${r.id} ${b.type} ${o.value}: no item control in a thumbnail`);
          n++;
        }
    }
console.log(`thumbnails ok (${n} renders)`);

const src = readFileSync("src/app/editor/[siteId]/StyleCarousel.tsx", "utf8");
assert.equal(src.match(/dispatch|updateProps\(/g)?.length, 1, "Puck's data is written in one place");
assert.match(src, /const apply = \(\) => updateProps\(/, "…« Appliquer »");
assert.match(readFileSync("src/app/editor/[siteId]/EditorClient.tsx", "utf8"), /setPending\(null\); void publish\(/, "publishing drops the preview");
console.log("preview isolation ok");
