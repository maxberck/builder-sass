import assert from "node:assert/strict";
import { clampStep, GUIDE_DONE, GUIDE_STEPS } from "./guide";

assert.equal(GUIDE_STEPS.length, GUIDE_DONE);
assert.equal(new Set(GUIDE_STEPS.map((s) => s.id)).size, 10);
assert.equal(GUIDE_STEPS[0].where, "dashboard");
assert.ok(GUIDE_STEPS.slice(1).every((s) => s.where === "editor"));
assert.match(GUIDE_STEPS[3].text, /vous ne pouvez rien casser/);
for (const bad of [-1, 3.5, 11, NaN, "3", null, undefined]) assert.equal(clampStep(bad), null);
assert.equal(clampStep(0), 0);
assert.equal(clampStep(10), 10);

console.log("guide ok");
