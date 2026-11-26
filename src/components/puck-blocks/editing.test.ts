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

const CONTROL = /data-editor-control|Supprimer|\+ Ajouter/;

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
    assert.equal(html.match(/<h1[\s>]/g)?.length ?? 0, 1, `${site.id}${page.slug}: exactly one h1`);
    pages++;
  }
}
assert.ok(pages >= 25);
console.log(`public demo renders ok (${pages} pages)`);

// --- Inline editing: which fields, and every block renders them as nodes ---
type AnyField = { type: string; contentEditable?: boolean; arrayFields?: Record<string, AnyField>; options?: { value: unknown }[] };
type AnyConfig = { fields?: Record<string, AnyField>; defaultProps?: Record<string, unknown>; render: (p: never) => unknown };
const configs = Object.entries(puckConfig.components) as unknown as [string, AnyConfig][];
// Structural / URL / enum / matched-as-string fields never go inline (they'd break links, layouts or « épuisé » checks).
const NEVER_INLINE = /href|url|image|alt$|anchor|layout|variant|frame|status|region|section|shelf|month|highlight|unit|points|email|phone/i;
let inline = 0;
for (const [name, c] of configs) {
  const walk = (fields: Record<string, AnyField>, at: string) => {
    for (const [k, f] of Object.entries(fields)) {
      if (f.contentEditable) {
        assert.ok(f.type === "text" || f.type === "textarea", `${at}${k}: inline only on text/textarea`);
        assert.doesNotMatch(k, NEVER_INLINE, `${at}${k} must stay a sidebar field`);
        inline++;
      }
      if (f.arrayFields) walk(f.arrayFields, `${at}${k}[].`);
    }
  };
  walk(c.fields ?? {}, `${name}.`);
}
assert.ok(inline >= 150, `inline fields rolled out (${inline})`);
console.log(`inline field policy ok (${inline} fields)`);

// Puck's editor turns every contentEditable value into a React element (InlineTextField). Mirror that: a block that
// still used such a prop as a string would crash or print "[object Object]".
const node = (v: unknown) => createElement("span", { "data-inline": "" }, (v as string) ?? "");
function asEditor(c: AnyConfig, props: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...props };
  for (const [k, f] of Object.entries(c.fields ?? {})) {
    if (f.contentEditable) out[k] = node(props[k]);
    else if (f.arrayFields && Array.isArray(props[k])) {
      const af = f.arrayFields;
      out[k] = (props[k] as Record<string, unknown>[]).map((item) => {
        const copy = { ...item };
        for (const [ik, sub] of Object.entries(af)) if (sub.contentEditable) copy[ik] = node(item[ik]);
        return copy;
      });
    }
  }
  return out;
}
const draw = (c: AnyConfig, props: Record<string, unknown>) => renderToStaticMarkup(createElement(c.render as never, props as never));
const samples: [string, AnyConfig, Record<string, unknown>][] = [];
for (const [name, c] of configs) {
  samples.push([name, c, c.defaultProps ?? {}]);
  for (const key of ["layout", "variant"]) for (const o of c.fields?.[key]?.options ?? []) samples.push([`${name}:${o.value}`, c, { ...c.defaultProps, [key]: o.value }]);
}
for (const site of RESTAURANTS)
  for (const page of site.pages)
    for (const b of page.content as { type: string; props: Record<string, unknown> }[]) {
      const c = (puckConfig.components as unknown as Record<string, AnyConfig>)[b.type];
      samples.push([`${site.id}${page.slug} ${b.type}`, c, b.props]);
    }
for (const [label, c, props] of samples) {
  // No `id`: inline nodes only (ItemActions needs a live <Puck> store, checked below and in Playwright).
  const html = draw(c, { ...asEditor(c, props), id: undefined, puck: { isEditing: true } });
  assert.doesNotMatch(html, /\[object Object\]/, `${label}: an inline field is used as a string`);
}
console.log(`editor inline render ok (${samples.length} block renders)`);

// --- Item controls: every block with a repeating list reaches ItemActions while editing (it needs <Puck>, so it throws here) ---
const NO_LIST_CONTROLS = new Set(["Hero", "Story", "Navbar"]); // no list, or links that map the site's pages (labels inline only)
for (const [name, c] of configs) {
  const props = { ...asEditor(c, c.defaultProps ?? {}), puck: { isEditing: true }, id: "b1" };
  if (NO_LIST_CONTROLS.has(name)) assert.doesNotThrow(() => draw(c, props), name);
  else assert.throws(() => draw(c, props), /inside <Puck>/, `${name}: no item controls while editing`);
  assert.doesNotMatch(draw(c, { ...c.defaultProps, puck: { isEditing: false }, id: "b1" }), CONTROL, `${name}: public render has no controls`);
}
console.log("item controls wired ok");

// --- Hostile save payloads stay inert on the public render (React escapes text and neutralises javascript: URLs) ---
const evil = "<script>alert(1)</script>";
const hostile = renderToStaticMarkup(
  createElement(Render, {
    config: puckConfig,
    data: {
      root: { props: { title: evil } },
      content: [
        {
          type: "ShowcaseHero",
          props: {
            id: "x1", layout: "split", heading: evil, subheading: '"><img src=x onerror=alert(1)>',
            primaryLabel: "Go", primaryHref: " JaVaScRiPt:alert(1)", secondaryLabel: "B", secondaryHref: "javascript:alert(2)",
            images: [{ url: "javascript:alert(3)", alt: '" onload="alert(4)' }],
          },
        },
      ],
    } as unknown as Data,
  }),
);
assert.doesNotMatch(hostile, /<script>|<img src=x|onload="alert|href=" ?javascript:alert|src="javascript:alert/i, hostile);
console.log("hostile payload inert ok");
