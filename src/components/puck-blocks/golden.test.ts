// Run: npx tsx src/components/puck-blocks/golden.test.ts   (UPDATE_GOLDEN=1 rewrites golden.json)
// Pins the public HTML (sha256) of every demo page, so a refactor of the render path cannot change a byte unnoticed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Render } from "@measured/puck/rsc";
import type { Data } from "@measured/puck";

// Freeze the clock BEFORE the imports: Footer.defaultProps.text reads the year at import time.
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a: []) { super(...((a.length ? a : [Date.UTC(2026, 0, 1)]) as [])); }
  static now() { return Date.UTC(2026, 0, 1); }
} as DateConstructor;
const file = join(__dirname, "golden.json");

async function main() {
const { puckConfig } = await import("@/config/puck.config");
const { RESTAURANTS } = await import("@/../prisma/restaurants/index");
const actual: Record<string, string> = {};
for (const site of RESTAURANTS) {
  for (const page of site.pages) {
    const data = { root: { props: { title: page.title, theme: site.theme, motion: site.motion } }, content: page.content } as unknown as Data;
    const html = renderToStaticMarkup(createElement(Render, { config: puckConfig, data }));
    actual[`${site.id}${page.slug}`] = createHash("sha256").update(html).digest("hex");
  }
}
if (process.env.UPDATE_GOLDEN) writeFileSync(file, JSON.stringify(actual, null, 1) + "\n");
const golden = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>;
assert.equal(Object.keys(golden).length, 276, "276 demo pages");
assert.deepEqual(Object.keys(actual).sort(), Object.keys(golden).sort(), "same set of pages");
for (const [k, h] of Object.entries(actual)) assert.equal(h, golden[k], `${k}: public HTML changed`);
console.log(`golden ok (${Object.keys(golden).length} pages)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
