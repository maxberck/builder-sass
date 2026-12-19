import assert from "node:assert/strict";
import { clampStep, GUIDE_DONE, GUIDE_STEPS, placeBubble, type Box } from "./guide";

assert.equal(GUIDE_STEPS.length, GUIDE_DONE);
assert.equal(new Set(GUIDE_STEPS.map((s) => s.id)).size, 10);
assert.equal(GUIDE_STEPS[0].where, "dashboard");
assert.ok(GUIDE_STEPS.slice(1).every((s) => s.where === "editor"));
assert.match(GUIDE_STEPS[3].text, /vous ne pouvez rien casser/);
for (const bad of [-1, 3.5, 11, NaN, "3", null, undefined]) assert.equal(clampStep(bad), null);
assert.equal(clampStep(0), 0);
assert.equal(clampStep(10), 10);

// Bubble placement: never over the target nor the dock, inside the window, else centred above the dock.
const view = { w: 1440, h: 900 }, size = { w: 320, h: 160 };
const hit = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const at = (p: { top: number; left: number }): Box => ({ top: p.top, left: p.left, bottom: p.top + size.h, right: p.left + size.w });
const dock: Box = { top: 840, bottom: 896, left: 400, right: 1040 };
for (const target of [
  { top: 60, bottom: 100, left: 1300, right: 1420 }, // Publier, top right
  { top: 850, bottom: 890, left: 700, right: 760 }, // a dock button
  { top: 400, bottom: 800, left: 300, right: 1140 }, // the carousel
]) {
  const p = at(placeBubble(size, view, target, [dock]));
  assert.ok(p.left >= 0 && p.right <= view.w && p.top >= 0 && p.bottom <= view.h, `inside the window ${JSON.stringify(p)}`);
  assert.ok(!hit(p, dock), `off the dock ${JSON.stringify(p)}`);
  assert.ok(!hit(p, target), `off the target ${JSON.stringify(p)}`);
}
// A target too tall for any side (whole screen; a phone section): centred, in the other half of the screen, off the dock.
const phone = { w: 390, h: 844 }, phoneDock: Box = { top: 780, bottom: 840, left: 10, right: 380 };
for (const [v, target, d] of [
  [view, { top: 0, bottom: 900, left: 0, right: 1440 }, dock],
  [phone, { top: 100, bottom: 700, left: 0, right: 390 }, phoneDock], // centre in the top half
  [phone, { top: 300, bottom: 770, left: 0, right: 390 }, phoneDock], // centre in the bottom half
] as const) {
  const p = at(placeBubble(size, v, target, [d]));
  assert.equal(p.left, (v.w - size.w) / 2, "centred");
  assert.ok(p.top >= 0 && p.bottom <= v.h && !hit(p, d), `inside, off the dock ${JSON.stringify(p)}`);
  assert.notEqual((p.top + p.bottom) / 2 < v.h / 2, (target.top + target.bottom) / 2 < v.h / 2, `the other half ${JSON.stringify(p)}`);
}
const lost = placeBubble(size, { w: 390, h: 844 }, null, [{ top: 780, bottom: 840, left: 10, right: 380 }]);
assert.equal(lost.left, (390 - 320) / 2, "no target: centred");
assert.ok(lost.top + size.h <= 780, "…above the dock");

console.log("guide ok");
