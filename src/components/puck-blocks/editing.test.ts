// Run: npx tsx src/components/puck-blocks/editing.test.ts
// Locked editor: no structural permission anywhere, item controls only while editing, public renders untouched.
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Render } from "@measured/puck/rsc";
import type { Data } from "@measured/puck";
import { addItem, removeItem, updateList } from "./editing";
import { Menu, MenuConfig, type MenuProps } from "./Menu";
import { puckConfig } from "../../config/puck.config";
import { LOCKED_LAYOUT, puckPermissions } from "../../app/editor/[siteId]/slug";
import { RESTAURANTS } from "../../../prisma/restaurants";

const CONTROL = /data-editor-control|Supprimer|Ajouter un plat/;

// --- Pure list helpers never mutate the saved array ---
const list = ["a", "b", "c"];
assert.deepEqual(addItem(list, "x"), ["a", "b", "c", "x"]);
assert.deepEqual(addItem(list, "x", 1), ["a", "x", "b", "c"]);
assert.deepEqual(removeItem(list, 1), ["a", "c"]);
assert.deepEqual(removeItem(list, 9), list, "out of range is a no-op");
assert.deepEqual(list, ["a", "b", "c"]);

// --- updateList: one "replace" on the block's own slot, built from the store's raw props ---
const raw = { type: "Menu", props: { id: "m1", heading: "Carte", items: [{ name: "Velouté" }, { name: "Tarte" }] } };
const sent: unknown[] = [];
const fake = {
  getItemById: (id: string) => (id === "m1" ? raw : undefined),
  getSelectorForId: (id: string) => (id === "m1" ? { index: 2, zone: "root:default-zone" } : undefined),
  dispatch: (a: unknown) => void sent.push(a),
} as unknown as Parameters<typeof updateList>[0];
updateList(fake, "m1", "items", (l) => addItem(l, { name: "Nouveau plat" }, 1));
assert.deepEqual(sent.pop(), {
  type: "replace",
  data: { type: "Menu", props: { id: "m1", heading: "Carte", items: [{ name: "Velouté" }, { name: "Nouveau plat" }, { name: "Tarte" }] } },
  destinationIndex: 2,
  destinationZone: "root:default-zone",
});
updateList(fake, "m1", "items", (l) => removeItem(l, 0));
assert.deepEqual((sent.pop() as { data: typeof raw }).data.props.items, [{ name: "Tarte" }]);
assert.equal(raw.props.items.length, 2, "store data is not mutated (undo keeps the old version)");
updateList(fake, "gone", "items", (l) => l);
assert.equal(sent.length, 0, "unknown block: nothing dispatched");
console.log("editing helpers ok");

// --- Structure locked: global permissions and no component re-enables a structural action ---
assert.deepEqual(puckPermissions(LOCKED_LAYOUT), { insert: false, duplicate: false, delete: false, drag: false });
for (const [name, c] of Object.entries(puckConfig.components)) {
  const p = (c as { permissions?: Record<string, boolean> }).permissions ?? {};
  for (const k of ["drag", "insert", "duplicate", "delete"]) assert.notEqual(p[k], true, `${name} re-enables ${k}`);
}
console.log("locked permissions ok");

// --- Menu: controls only while editing, every layout ---
const menu = (layout: MenuProps["layout"], isEditing?: boolean) =>
  renderToStaticMarkup(createElement(Menu, { ...MenuConfig.defaultProps, layout, id: "m1", puck: { isEditing } } as MenuProps));
for (const layout of ["list", "columns", "cards", "ticket", "accordion"] as const) {
  assert.doesNotMatch(menu(layout), CONTROL, `${layout}: public render has no controls`);
  assert.doesNotMatch(menu(layout, false), CONTROL);
}
console.log("menu public render ok");

// --- All 25 demos, every page, as the public route renders them: zero editor controls ---
let pages = 0;
for (const site of RESTAURANTS) {
  for (const page of site.pages) {
    const data = { root: { props: { title: page.title, theme: site.theme, motion: site.motion } }, content: page.content } as unknown as Data;
    const html = renderToStaticMarkup(createElement(Render, { config: puckConfig, data }));
    assert.match(html, /<section/, `${site.id}${page.slug} rendered`);
    assert.doesNotMatch(html, CONTROL, `${site.id}${page.slug}`);
    assert.doesNotMatch(html, /contenteditable|data-editing/i, `${site.id}${page.slug}: no inline-edit markup`);
    pages++;
  }
}
assert.ok(pages >= 25);
console.log(`public demo renders ok (${pages} pages)`);
