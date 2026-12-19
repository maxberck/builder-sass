// Run: npx tsx src/lib/style-keys.test.ts
import assert from "node:assert/strict";
import type { Data } from "@measured/puck";
import { featuredDemos } from "./demo";
import { FEATURED_STYLE_KEYS, firstForbidden, styleKeys } from "./style-keys";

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
assert.ok(FEATURED_STYLE_KEYS.size > 0);
for (const r of featuredDemos) assert.ok(FEATURED_STYLE_KEYS.has(`root.motion.${r.motion}`), r.id);
console.log("style-keys OK");
