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
