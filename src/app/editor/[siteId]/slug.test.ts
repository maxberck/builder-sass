// Run: npx tsx "src/app/editor/[siteId]/slug.test.ts"
import assert from "node:assert/strict";
import { editorSlug } from "./slug";

assert.equal(editorSlug(undefined), "/");
assert.equal(editorSlug(""), "/");
assert.equal(editorSlug("/carte"), "/carte");
assert.equal(editorSlug("/menu/vins-2026"), "/menu/vins-2026");
assert.equal(editorSlug(["/carte", "/x"]), "/carte", "repeated param: first wins");
assert.equal(editorSlug("carte"), "/", "must be absolute");
assert.equal(editorSlug("//evil.com"), "/", "no empty segments");
assert.equal(editorSlug("/carte/"), "/", "no trailing slash (would never match a rendered path)");
assert.equal(editorSlug("/Carte"), "/", "rendered paths are lowercase slugs");
assert.equal(editorSlug("/a b"), "/");
console.log("editor slug ok");

// A page that doesn't exist yet inherits the site theme from the home page (theme lives in root props per page).
import { newPageRoot } from "./slug";
assert.deepEqual(newPageRoot("/carte", { title: "Accueil", description: "x", theme: "izakaya" }), { title: "", theme: "izakaya" });
assert.deepEqual(newPageRoot("/carte", undefined), { title: "" });
assert.deepEqual(newPageRoot("/", undefined), { title: "Home" }, "blank home page keeps the old default");
console.log("new page root ok");

// Locked section order: same blocks, same order, nothing added, removed, moved or nested.
import { sameStructure, BLANK_PAGE } from "./slug";
const page = [
  { type: "Navbar", props: { id: "n" } },
  { type: "Menu", props: { id: "m" } },
  { type: "Footer", props: { id: "f" } },
];
const edited = page.map((b) => ({ ...b, props: { ...b.props, heading: "Nouveau titre" } }));
assert.ok(sameStructure(page, edited), "content edits keep the structure");
assert.ok(sameStructure(page, edited, {}), "empty zones are fine");
assert.ok(!sameStructure(page, [page[0], page[2], page[1]]), "moved below the footer");
assert.ok(!sameStructure(page, [page[1], page[0], page[2]]), "reordered");
assert.ok(!sameStructure(page, page.slice(0, 2)), "deleted");
assert.ok(!sameStructure(page, [...page, { type: "Menu", props: { id: "x" } }]), "inserted");
assert.ok(!sameStructure(page, [page[0], { type: "Gallery", props: { id: "m" } }, page[2]]), "type swapped");
assert.ok(!sameStructure(page, page, { "m:zone": [{ type: "Hero", props: { id: "h" } }] }), "nested drop zone");
assert.ok(!sameStructure(page, "nope"), "not an array");
assert.ok(!sameStructure(page, [null, null, null]), "junk items");
assert.ok(sameStructure(BLANK_PAGE, BLANK_PAGE.map((b) => ({ ...b, props: { ...b.props, brand: "x" } }))), "blank page");
console.log("locked structure ok");
// Crafted server-action payloads: type/id must be the exact stored strings, not values that stringify like them.
assert.ok(!sameStructure(page, page.map((b) => ({ ...b, type: [b.type] }))), "array type");
assert.ok(!sameStructure(page, page.map((b) => ({ ...b, props: { ...b.props, id: [b.props.id] } }))), "array id");
assert.ok(!sameStructure([{ type: "Hero", props: { id: "a:b" } }], [{ type: "Hero:a", props: { id: "b" } }]), "colon shift");
assert.ok(!sameStructure(page, page.map((b) => ({ type: b.type }))), "missing props");
assert.ok(!sameStructure([{ type: "Hero", props: {} }] as never, [{ type: "Hero", props: {} }]), "stored block without id");
console.log("crafted payloads ok");
