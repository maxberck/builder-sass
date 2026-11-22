// Run: npx tsx src/components/puck-blocks/signatures.test.ts
// Signature layouts and blocks (docs/superpowers/specs/2026-11-22-restaurant-signatures-design.md):
// empty arrays, default props and old saved pages must all render cleanly.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ShowcaseHero, ShowcaseHeroConfig, type ShowcaseHeroProps } from "./ShowcaseHero";

const html = <P extends object>(C: FunctionComponent<P>, p: P) => renderToStaticMarkup(createElement(C, p));

// --- ShowcaseHero: board / spotlight / poster ---
const hero: ShowcaseHeroProps = {
  badge: "B", heading: "H", subheading: "S", primaryLabel: "P", primaryHref: "/p", secondaryLabel: "", secondaryHref: "",
  images: [{ url: "https://x/y.jpg", alt: "A" }], tone: "default",
};
const board = html(ShowcaseHero, { ...hero, layout: "board", board: [{ name: "Cacio e pepe", price: "16 €" }, { name: "Vitello tonnato", price: "14 €" }] });
for (const s of ["Cacio e pepe", "16 €", "Vitello tonnato", "14 €"]) assert.ok(board.includes(s), `board shows ${s}`);
const emptyBoard = html(ShowcaseHero, { ...hero, layout: "board", board: [] });
assert.ok(!emptyBoard.includes("<ul"), "empty board: no list");
assert.ok(emptyBoard.includes(">H</h1>"), "empty board: heading still shown");
assert.ok(html(ShowcaseHero, { ...hero, layout: "spotlight" }).includes("sm:[writing-mode:vertical-rl]"), "spotlight: vertical name");
assert.ok(html(ShowcaseHero, { ...hero, layout: "poster" }).includes("rounded-t-full"), "poster: arched photo");
for (const layout of ["board", "spotlight", "poster"] as const) html(ShowcaseHero, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
// Pages saved before this change (no `board`) render exactly as before.
const snap = JSON.parse(readFileSync(new URL("./hero.snap.json", import.meta.url), "utf8")) as Record<string, string>;
for (const layout of ["split", "overlay", "centered"] as const) assert.equal(html(ShowcaseHero, { ...hero, layout }), snap[layout], `${layout}: unchanged markup`);
console.log("hero signatures ok");
