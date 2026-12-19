// Run: npx tsx --conditions=react-server src/lib/featured-styles.test.ts
import assert from "node:assert/strict";
import { featuredDemos } from "./demo";
import { FEATURED_STYLE_KEYS } from "./featured-styles";

assert.ok(FEATURED_STYLE_KEYS.size > 0);
for (const r of featuredDemos) assert.ok(FEATURED_STYLE_KEYS.has(`root.motion.${r.motion}`), r.id);
console.log("featured-styles OK");
