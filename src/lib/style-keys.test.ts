// Run: npx tsx src/lib/style-keys.test.ts
import assert from "node:assert/strict";
import type { Data } from "@measured/puck";
import { firstForbidden, styleKeys } from "./style-keys";

const page = {
  root: { props: { theme: "t" } },
  content: [
    { type: "Hero", props: { id: "a", variant: "v" } },
    { type: "Band", props: { id: "b", content: [{ type: "Grid", props: { id: "g", items: [{ type: "Media", props: { id: "c", layout: "l" } }] } }] } },
  ],
} as unknown as Data;
assert.deepEqual(styleKeys(page), new Set(["root.theme.t", "Hero.variant.v", "Media.layout.l"]));
assert.equal(firstForbidden(page, new Set(["root.theme.t", "Hero.variant.v"])), "Media.layout.l");
assert.equal(firstForbidden(page, styleKeys(page)), null);
assert.deepEqual(styleKeys(undefined), new Set());
// Non-string values are never skipped.
const odd = { root: { props: {} }, content: [{ type: "Hero", props: { id: "a", variant: 3 } }, { type: "Hero", props: { id: "b", layout: { x: 1 } } }] } as unknown as Data;
assert.deepEqual(styleKeys(odd), new Set(["Hero.variant.3", 'Hero.layout.{"x":1}']));
assert.equal(firstForbidden(odd, new Set(["root.theme.t"])), "Hero.variant.3");
console.log("style-keys OK");
