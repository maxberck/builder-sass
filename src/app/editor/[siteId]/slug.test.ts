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

// Slots: the lock also covers blocks nested in slot props (Band.content, Grid.items, Split.main/aside).
{
  type N = { type: string; props: Record<string, unknown> & { id: string } };
  const B = { type: "Band", props: { id: "b", content: [{ type: "Grid", props: { id: "g", items: [{ type: "Prose", props: { id: "p1" } }, { type: "Media", props: { id: "m1" } }] } }] } };
  const S = { type: "Split", props: { id: "s", main: [{ type: "Prose", props: { id: "a" } }], aside: [{ type: "Quote", props: { id: "q" } }] } };
  const bandOf = (x: N) => ({ ...B, props: { ...B.props, content: [x] } });
  const tree = [page[0], B, page[2]] as N[];
  // immutable walk: apply f to the node with this id
  const mapNode = (n: unknown, id: string, f: (x: N) => N): unknown => {
    if (Array.isArray(n)) return n.map((c) => mapNode(c, id, f));
    const x = n as N;
    if (x.props.id === id) return f(x);
    const props: Record<string, unknown> = { ...x.props };
    for (const k of ["content", "items", "main", "aside"]) if (Array.isArray(props[k])) props[k] = mapNode(props[k], id, f);
    return { ...x, props };
  };
  const edit = (t: N[], id: string, p: object) => mapNode(t, id, (x) => ({ ...x, props: { ...x.props, ...p } }));
  const retype = (t: N[], id: string, type: string) => mapNode(t, id, (x) => ({ ...x, type }));
  const setSlot = (t: N[], id: string, slot: string, v: unknown) => edit(t, id, { [slot]: v });
  const items = (t: N[]) => ((t[1].props.content as N[])[0].props.items as N[]);
  const insertInGrid = (t: N[], n: N) => setSlot(t, "g", "items", [...items(t), n]);
  const dropFromGrid = (t: N[], id: string) => setSlot(t, "g", "items", items(t).filter((x) => x.props.id !== id));
  const swapInGrid = (t: N[]) => setSlot(t, "g", "items", [...items(t)].reverse());
  assert.ok(sameStructure(tree, structuredClone(tree)), "same tree");
  assert.ok(sameStructure(tree, edit(tree, "p1", { body: "neuf" })), "content edit inside slot");
  assert.ok(!sameStructure(tree, insertInGrid(tree, { type: "Prose", props: { id: "x" } })), "inserted in slot");
  assert.ok(!sameStructure(tree, dropFromGrid(tree, "m1")), "deleted in slot");
  assert.ok(!sameStructure(tree, swapInGrid(tree)), "reordered in slot");
  assert.ok(!sameStructure(tree, retype(tree, "m1", "Quote")), "type swapped in slot");
  assert.ok(!sameStructure([page[0], bandOf(S), page[2]], [page[0], bandOf({ ...S, props: { ...S.props, main: S.props.aside, aside: S.props.main } }), page[2]]), "moved across slots");
  assert.ok(sameStructure([page[0], bandOf({ type: "Grid", props: { id: "g" } }), page[2]], [page[0], bandOf({ type: "Grid", props: { id: "g", items: [] } }), page[2]]), "missing slot equals []");
  assert.ok(!sameStructure(tree, setSlot(tree, "g", "items", "nope")), "slot not an array");
}
console.log("slot structure ok");

// savePageAction refuses script-capable URL schemes anywhere in the Puck JSON (props, nested arrays, root).
import { unsafeUrl } from "./slug";
import { RESTAURANTS } from "../../../../prisma/restaurants";
import { puckConfig } from "../../../config/puck.config";
const linkPage = (href: unknown) => ({ root: { props: { title: "x" } }, content: [{ type: "Navbar", props: { id: "n", links: [{ label: "a", href }] } }] });
for (const bad of ["javascript:alert(1)", "  JavaScript:alert(1)", "java\tscript:alert(1)", "\njavascript:x", "vbscript:msgbox", "data:text/html,<script>alert(1)</script>", "DATA:text/html;base64,PHNjcmlwdD4="]) {
  assert.equal(unsafeUrl(linkPage(bad)), bad, `rejects ${JSON.stringify(bad)}`);
}
for (const ok of ["https://example.com", "/carte", "#contact", "mailto:a@b.be", "tel:+32", 42, null]) {
  assert.equal(unsafeUrl(linkPage(ok)), null, `accepts ${JSON.stringify(ok)}`);
}
const textPage = (label: string) => ({ root: { props: { title: "x" } }, content: [{ type: "Navbar", props: { id: "n", links: [{ label, href: "/" }] } }] });
for (const ok of ["data:image/png;base64,AAAA", "Le javascript: c'est pas pour ici"]) assert.equal(unsafeUrl(textPage(ok)), null, `text accepts ${JSON.stringify(ok)}`);
for (const bad of ["javascript:alert(1)", "data:text/html,x"]) assert.equal(unsafeUrl(textPage(bad)), bad, `text still refuses ${bad}`);
assert.equal(unsafeUrl({ root: { props: { image: "javascript:x" } }, content: [] }), "javascript:x", "root props are checked too");
// Allow-list on link/image keys (2026-12-16): anything not https:, mailto:, tel:, a site path or an #anchor is refused there.
const prop = (k: string, v: string) => ({ root: { props: {} }, content: [{ type: "Hero", props: { id: "h", [k]: v } }] });
for (const k of ["href", "ctaHref", "primaryHref", "mapUrl"]) {
  for (const bad of ["http://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "ftp://x", "evil.com", "data:image/png;base64,AAAA", "intent://x"]) assert.equal(unsafeUrl(prop(k, bad)), bad, `${k} refuses ${JSON.stringify(bad)}`);
  for (const ok of ["https://www.thefork.fr/r", "mailto:a@b.be", "tel:+3221234567", "/carte", "#contact", "#", ""]) assert.equal(unsafeUrl(prop(k, ok)), null, `${k} accepts ${JSON.stringify(ok)}`);
}
for (const k of ["image", "heroImage", "imageUrl", "url", "coverImage"]) {
  for (const bad of ["http://x.fr/a.jpg", "//evil.com/a.jpg", "mailto:a@b.be", "#x", "data:image/png;base64,AAAA"]) assert.equal(unsafeUrl(prop(k, bad)), bad, `${k} refuses ${JSON.stringify(bad)}`);
  for (const ok of ["https://images.unsplash.com/a", "/api/media/a.webp", ""]) assert.equal(unsafeUrl(prop(k, ok)), null, `${k} accepts ${JSON.stringify(ok)}`);
}
assert.equal(unsafeUrl(prop("title", "http://pas-un-lien.be")), null, "plain text keys keep the deny-list only");
// Render-time scrub (defence in depth): a refused value becomes "", everything else is kept as is.
import { safeUrls } from "./slug";
const dirty = { root: { props: { title: "t" } }, content: [{ type: "Navbar", props: { id: "n", links: [{ label: "a", href: "//evil.com" }, { label: "b", href: "/carte" }], e2e: "javascript:x" } }] };
assert.deepEqual(safeUrls(dirty), { root: { props: { title: "t" } }, content: [{ type: "Navbar", props: { id: "n", links: [{ label: "a", href: "" }, { label: "b", href: "/carte" }], e2e: "" } }] });
assert.equal(unsafeUrl(safeUrls(dirty)), null);
import { isImageLink } from "./slug";
for (const ok of ["https://x.fr/a.jpg", "/api/media/a.webp", "/photos/a.jpg"]) assert.ok(isImageLink(ok), `image link accepts ${ok}`);
for (const bad of ["//evil.com/a.jpg", "/\\evil.com/a.jpg", "/\t/evil.com/a.jpg", "http://x.fr/a.jpg", "javascript:alert(1)", "a.jpg"]) assert.ok(!isImageLink(bad), `image link refuses ${bad}`);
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
