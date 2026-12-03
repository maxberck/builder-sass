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

// savePageAction refuses script-capable URL schemes anywhere in the Puck JSON (props, nested arrays, root).
import { unsafeUrl } from "./slug";
import { RESTAURANTS } from "../../../../prisma/restaurants";
import { puckConfig } from "../../../config/puck.config";
const linkPage = (href: unknown) => ({ root: { props: { title: "x" } }, content: [{ type: "Navbar", props: { id: "n", links: [{ label: "a", href }] } }] });
for (const bad of ["javascript:alert(1)", "  JavaScript:alert(1)", "java\tscript:alert(1)", "\njavascript:x", "vbscript:msgbox", "data:text/html,<script>alert(1)</script>", "DATA:text/html;base64,PHNjcmlwdD4="]) {
  assert.equal(unsafeUrl(linkPage(bad)), bad, `rejects ${JSON.stringify(bad)}`);
}
for (const ok of ["https://example.com", "/carte", "#contact", "mailto:a@b.be", "tel:+32", "data:image/png;base64,AAAA", "Le javascript: c'est pas pour ici", 42, null]) {
  assert.equal(unsafeUrl(linkPage(ok)), null, `accepts ${JSON.stringify(ok)}`);
}
assert.equal(unsafeUrl({ root: { props: { image: "javascript:x" } }, content: [] }), "javascript:x", "root props are checked too");
import { isImageLink } from "./slug";
for (const ok of ["https://x.fr/a.jpg", "/api/media/a.webp", "/photos/a.jpg"]) assert.ok(isImageLink(ok), `image link accepts ${ok}`);
for (const bad of ["//evil.com/a.jpg", "/\\evil.com/a.jpg", "http://x.fr/a.jpg", "javascript:alert(1)", "a.jpg"]) assert.ok(!isImageLink(bad), `image link refuses ${bad}`);
console.log("image links ok");
assert.equal(unsafeUrl(RESTAURANTS), null, "no seeded demo would be refused");
assert.equal(unsafeUrl(Object.values(puckConfig.components).map((c) => c.defaultProps)), null, "no block default would be refused");
console.log("unsafe url ok");

// Page switcher: every stored page is listed once, home first, and its link opens that exact page.
import { editorHref, editorPages, pageLabel } from "./slug";
assert.deepEqual(editorPages(["/histoire", "/contact", "/", "/carte"], "/carte"), ["/", "/carte", "/contact", "/histoire"]);
assert.deepEqual(editorPages(["/"], "/menu/vins"), ["/", "/menu/vins"], "a page that isn't saved yet is listed while it is open");
assert.deepEqual(editorPages([], "/carte"), ["/", "/carte"], "home is always reachable");
assert.equal(editorHref("s1", "/"), "/editor/s1");
for (const slug of ["/", "/carte", "/menu/vins-2026"])
  assert.equal(editorSlug(new URL(editorHref("s1", slug), "http://x").searchParams.get("slug") ?? undefined), slug, `${slug}: link opens the page it names`);
assert.equal(pageLabel("/"), "accueil");
assert.equal(pageLabel("/carte"), "/carte");
for (const r of RESTAURANTS) {
  const slugs = r.pages.map((p) => p.slug);
  assert.deepEqual([...editorPages(slugs, "/")].sort(), [...slugs].sort(), `${r.id}: every page is in the switcher`);
  for (const s of slugs) assert.equal(editorSlug(s), s, `${r.id}${s}: editable`);
}
console.log("page switcher ok");

// Hard navigations only: a soft one keeps the previous editor hidden (Activity), and Puck finds its canvas by the
// document-wide id #preview-frame, so a second editor would drive the hidden one's iframe.
import { readFileSync } from "node:fs";
for (const f of ["src/components/app/PageLinks.tsx", "src/app/dashboard/page.tsx", "src/app/admin/sites/SitesCatalog.tsx", "src/components/app/AppShell.tsx", "src/app/editor/[siteId]/EditorClient.tsx"])
  assert.doesNotMatch(readFileSync(f, "utf8"), /<Link\b[^>]*(editorHref|\/editor\/)/, `${f}: plain <a> to the editor`);
console.log("hard editor links ok");
