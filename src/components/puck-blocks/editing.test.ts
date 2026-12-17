// Run: npx tsx src/components/puck-blocks/editing.test.ts
// Locked editor: no structural permission anywhere, item controls only while editing, public renders untouched.
import { LEAVES } from "@/config/slots";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Render } from "@measured/puck/rsc";
import type { Data } from "@measured/puck";
import { addItem, removeItem, updateList, updatePath } from "./editing";
import { ctaClass } from "./tokens/buttons";
import { Menu, MenuConfig, type MenuProps } from "./menu/Menu";
import { puckConfig } from "@/config/puck.config";
import { LOCKED_LAYOUT, puckPermissions } from "@/app/editor/[siteId]/slug";
import { RESTAURANTS } from "@/../prisma/restaurants/index";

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
updatePath(fake, "m1", [[["items", 1, "name"], "X"], [["heading"], "H"]]);
assert.equal(sent.length, 1, "updatePath: one dispatch");
const up = (sent.pop() as { type: string; data: typeof raw }).data.props;
assert.equal(up.items[1].name, "X");
assert.equal(up.heading, "H");
assert.equal(raw.props.items[1].name, "Tarte", "updatePath: raw intact");
updatePath(fake, "gone", [[["heading"], "H"]]);
assert.equal(sent.length, 0, "updatePath unknown block: nothing dispatched");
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
// A slot prop is a component in render (Puck builds it); an empty stub stands in for it here.
const stubSlots = (c: AnyConfig, props: Record<string, unknown>) =>
  ({ ...props, ...Object.fromEntries(Object.entries(c.fields ?? {}).filter(([, f]) => f.type === "slot").map(([k]) => [k, () => null])) });
const draw = (c: AnyConfig, props: Record<string, unknown>) => renderToStaticMarkup(createElement(c.render as never, stubSlots(c, props) as never));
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
const NO_LIST_CONTROLS = new Set(["Hero", "Story", "Navbar", "Prose", "Media", "Quote", "Fact", "Grid", "Split", "Switcher", "Band"]); // no list (leaves, slot containers), or links that map the site's pages (labels inline only)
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

// --- Per-button styles: a set style reaches every button of every look, an unset one changes nothing ---
{
  const PILL = { look: "outline", size: "lg", radius: "pill" } as const;
  const STYLED = ctaClass(PILL, "");
  const count = (html: string) => html.split(`class="${STYLED}`).length - 1 + html.split(` ${STYLED}"`).length - 1;
  const C = puckConfig.components as unknown as Record<string, { defaultProps?: Record<string, unknown>; fields?: Record<string, { options?: { value: string }[] }>; render: (p: never) => unknown }>;
  const html = (name: string, props: Record<string, unknown>) => renderToStaticMarkup(createElement(C[name].render as never, stubSlots(C[name] as never, { ...C[name].defaultProps, ...props, id: "b1", puck: { isEditing: false } }) as never));
  const looks = (name: string, key = "layout") => C[name].fields?.[key]?.options?.map((o) => o.value) ?? [];
  const check = (what: string, name: string, base: Record<string, unknown>, styles: string[], n: number, align: boolean) => {
    const set = { ...base, ...Object.fromEntries(styles.map((s) => [s, PILL])), ...(align ? { ctaAlign: "end" } : {}) };
    const before = html(name, base), after = html(name, set);
    assert.equal(count(before), 0, `${what}: unset style leaves the button as it was`);
    assert.equal(count(after), n, `${what}: every button takes the style`);
    // The aligned row must span its container (w-full), else a row in an items-center column shrinks and justify moves nothing.
    if (align) assert.ok(rows(after) > rows(before), `${what}: alignment applied on a full-width row`);
    assert.equal(html(name, { ...base, ...Object.fromEntries(styles.map((s) => [s, { look: "", size: "bogus" }])), ctaAlign: "nope" }), before, `${what}: empty or unknown values render byte-identical`);
  };
  const rows = (h: string) => (h.match(/class="[^"]*"/g) ?? []).filter((c) => /\bjustify-end\b/.test(c) && /\bw-full\b/.test(c)).length;
  const imgs = [{ url: "/a.jpg", alt: "a" }, { url: "/b.jpg", alt: "b" }, { url: "/c.jpg", alt: "c" }];
  const board = [{ name: "Plat", price: "12 €" }];
  for (const layout of looks("ShowcaseHero")) {
    for (const images of [imgs, [{ url: "", alt: "" }]]) {
      // `diptych` with photos puts each button on its own photo: no row to align.
      const align = !(layout === "diptych" && images[0].url);
      check(`ShowcaseHero ${layout}${images[0].url ? "" : " (no photo)"}`, "ShowcaseHero", { layout, images, board, badge: "B", note: "N" }, ["primaryStyle", "secondaryStyle"], 2, align);
    }
  }
  for (const tone of ["default", "primary"]) check(`Hero ${tone}`, "Hero", { tone }, ["ctaStyle"], 1, true);
  for (const name of ["Manifesto", "SplitScene", "ProductGrid"]) check(name, name, {}, ["ctaStyle"], 1, true);
  for (const layout of looks("Coda")) check(`Coda ${layout}`, "Coda", { layout, ctaLabel: "Venir", items: [{ label: "Lundi", value: "12 h", note: "", level: 40 }] }, ["ctaStyle"], 1, true);
  for (const variant of looks("Navbar", "variant")) {
    const base = { variant, actionLabel: "Réserver", actionHref: "/contact", tagline: "T" };
    const n = (html("Navbar", base).match(/>Réserver</g) ?? []).length;
    check(`Navbar ${variant}`, "Navbar", base, ["actionStyle"], n, false);
  }
  const parties = (C.Convives.defaultProps!.parties as Record<string, unknown>[]);
  const styledParties = parties.map((p) => ({ ...p, actionStyle: PILL }));
  assert.equal(count(html("Convives", {})), 0);
  assert.equal(count(html("Convives", { parties: styledParties })), parties.filter((p) => p.actionLabel).length, "Convives: each item's button takes its style");
  for (const layout of looks("ContactForm")) {
    for (const tone of ["default", "primary"]) {
      const before = html("ContactForm", { layout, tone });
      const after = html("ContactForm", { layout, tone, submitStyle: PILL });
      assert.ok(after.includes(` ${STYLED}">`), `ContactForm ${layout}: submit takes the style`);
      assert.doesNotMatch(after, /<button[^>]*class="[^"]*px-5 py-2.5/, `ContactForm ${layout}: own padding dropped`);
      assert.equal(html("ContactForm", { layout, tone, submitStyle: { look: "" } }), before, `ContactForm ${layout}: unset is byte-identical`);
    }
  }
  // A solid style on a primary surface inverts (else the button vanishes into the panel).
  const SOLID = { look: "solid" } as const;
  const onBrand = ctaClass(SOLID, "", true), plain = ctaClass(SOLID, "");
  const surfaces: [string, Record<string, unknown>][] = [
    ["Ctas on tone primary", { layout: "split", tone: "primary", images: imgs }],
    ["centered on tone primary", { layout: "centered", tone: "primary", images: imgs }],
    ...["field", "panelright", "block"].map((layout): [string, Record<string, unknown>] => [`bold ${layout} panel`, { layout, images: imgs, board }]),
  ];
  for (const [what, props] of surfaces) {
    const h = html("ShowcaseHero", { ...props, primaryStyle: SOLID, secondaryStyle: SOLID });
    assert.equal(h.split(onBrand).length - 1, 2, `${what}: both solid buttons invert`);
    assert.ok(!h.includes(`"${plain}"`) && !h.includes(` ${plain}"`), `${what}: no bg-primary button on the brand surface`);
  }
  // Rows on a fixed light panel keep the plain solid look even on tone primary (inverting would vanish into the card).
  for (const layout of ["utility", "sheetorder", "scan", "flash"]) {
    const h = html("ShowcaseHero", { layout, tone: "primary", images: imgs, board, primaryStyle: SOLID, secondaryStyle: SOLID });
    assert.equal(h.split(onBrand).length - 1, 0, `${layout} light panel: no inverted button`);
    assert.equal(h.split(`"${plain}"`).length - 1 + h.split(` ${plain}"`).length - 1, 2, `${layout} light panel: both buttons plain solid`);
  }
  console.log("button styles ok");
}

// --- Per-block fonts: a known key wraps the block in [data-font], unset or unknown renders it untouched ---
{
  const C = puckConfig.components as unknown as Record<string, { defaultProps?: Record<string, unknown>; fields?: Record<string, { type: string; label?: string }>; render: (p: never) => unknown }>;
  const html = (name: string, props: Record<string, unknown>) => renderToStaticMarkup(createElement(C[name].render as never, stubSlots(C[name] as never, { ...C[name].defaultProps, ...props, id: "b1", puck: { isEditing: false } }) as never));
  // Leaves are registered outside withFonts (its wrapper would become the grid item): no font fields, no wrapper.
  for (const l of LEAVES) assert.equal(C[l].fields?.headingFont, undefined, `${l}: leaf has no font wrapper`);
  for (const [name, c] of Object.entries(C).filter(([n]) => !(LEAVES as readonly string[]).includes(n))) {
    assert.equal(c.fields?.headingFont?.label, "Police des titres", `${name}: headingFont field`);
    assert.equal(c.fields?.bodyFont?.label, "Police du texte", `${name}: bodyFont field`);
  }
  const story = html("Story", { headingFont: "playfair" });
  assert.match(story, /^<div data-font=""/);
  assert.ok(story.includes("--site-heading:var(--font-playfair)"), "picked heading face reaches the block");
  assert.equal(html("Story", { headingFont: "<script>", bodyFont: "constructor" }), html("Story", {}), "unknown keys render byte-identical");
  assert.doesNotMatch(html("Story", { headingFont: "<script>" }), /data-font/);

  // The reveal counts `.site-theme > :is(section, [data-font]):nth-child(n + 3)`: each block must be one element.
  const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
  // React's image preload hints (`<link rel="preload">`) are hoisted to <head> in a real document: not block roots.
  const roots = (h: string) => {
    let depth = 0, n = 0;
    for (const [, close, tag, self] of h.replace(/<link rel="preload"[^>]*>/g, "").matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*?(\/?)>/g)) {
      if (close) depth--;
      else {
        if (depth === 0) n++;
        if (!self && !VOID.test(tag)) depth++;
      }
    }
    return n;
  };
  let blocks = 0;
  for (const site of RESTAURANTS)
    for (const page of site.pages) {
      const data = { root: { props: { theme: site.theme } }, content: page.content } as unknown as Data;
      assert.doesNotMatch(renderToStaticMarkup(createElement(Render, { config: puckConfig, data })), /data-font/, `${site.id}${page.slug}: no font wrapper`);
      for (const b of page.content as { type: string; props: Record<string, unknown> }[]) {
        const h = renderToStaticMarkup(createElement(C[b.type].render as never, { ...b.props, puck: { isEditing: false } }));
        assert.equal(roots(h), 1, `${site.id}${page.slug} ${b.type}: one root element`);
        blocks++;
      }
    }
  console.log(`block fonts ok (${blocks} demo blocks, one root each)`);

  // A font wrapper moves the block's root one level down: every globals.css selector that reaches a block root through a
  // child or sibling combinator (`.site-theme > …`, `+ .root`, `.root:has(+ …)`) must also name [data-font]. Roots are read
  // from real renders (each block's defaults, every layout/variant, every demo block), so a new root hook is covered too.
  const markers = new Set<string>();
  const addRoot = (h: string) => {
    const open = /^<([a-zA-Z][\w-]*)([^>]*)>/.exec(h.replace(/<link rel="preload"[^>]*>/g, ""));
    if (!open) return;
    for (const cls of /class="([^"]*)"/.exec(open[2])?.[1].split(/\s+/) ?? []) if (cls) markers.add(`.${cls}`);
    for (const [, attr] of open[2].matchAll(/\s([\w-]+)=/g)) if (attr !== "class" && attr !== "style") markers.add(`[${attr}`);
  };
  for (const [name, c] of Object.entries(C)) {
    addRoot(html(name, {}));
    for (const key of ["layout", "variant"]) for (const o of (c.fields?.[key] as { options?: { value: string }[] } | undefined)?.options ?? []) addRoot(html(name, { [key]: o.value }));
  }
  for (const site of RESTAURANTS)
    for (const page of site.pages)
      for (const b of page.content as { type: string; props: Record<string, unknown> }[])
        addRoot(renderToStaticMarkup(createElement(C[b.type].render as never, { ...b.props, puck: { isEditing: false } })));
  const esc = (m: string) => m.replace(/[.[\]-]/g, "\\$&");
  const hooks = [...markers].map((m) => `${esc(m)}${m.startsWith("[") ? "[=\\]]" : "(?![\\w-])"}`).join("|");
  const reaches = new RegExp(`\\.site-theme[^\\s,{]*\\s*(>|:has\\(\\s*>)|[+~]\\s*(${hooks})|(${hooks})[^\\s,{]*?(\\s*[+~]|:has\\(\\s*[+~])`);
  const css = readFileSync("src/app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{};]+)\{/g)].map((m) => m[1].trim()).filter((r) => !r.startsWith("@") && reaches.test(r));
  for (const r of rules) assert.match(r, /\[data-font\]/, `globals.css: "${r}" reaches a block root, so it must also match it inside [data-font]`);
  assert.ok(rules.length >= 10, `block-root selectors found (${rules.length})`);
  console.log(`block-root selectors handle [data-font] (${rules.length} rules, ${markers.size} root hooks)`);
}

// --- Slot containers: leaves with inline-node props render clean in the public Render ---
{
  const node = (t: string) => createElement("span", null, t);
  const leaves = [
    { type: "Prose", props: { id: "l1", eyebrow: node("e"), heading: node("h"), level: "h2", body: node("b"), cta: { label: "", href: "#" } } },
    { type: "Quote", props: { id: "l2", quote: node("q"), cite: node("a") } },
    { type: "Fact", props: { id: "l3", value: node("1"), label: node("l") } },
  ];
  const content = [{ type: "Navbar", props: { id: "n", ...puckConfig.components.Navbar.defaultProps } }, { type: "Grid", props: { id: "g", ratio: "1-1", align: "start", gap: "md", mobile: "stack", items: leaves } }, { type: "Footer", props: { id: "f", ...puckConfig.components.Footer.defaultProps } }];
  const out = renderToStaticMarkup(createElement(Render, { config: puckConfig, data: { root: { props: {} }, content } as unknown as Data }));
  assert.match(out, /lg:grid-cols-2/, "Grid rendered");
  assert.doesNotMatch(out, /\[object Object\]/, "slot leaves render inline nodes");
  assert.doesNotMatch(out, /contenteditable/i, "no inline-edit markup in the public render");
  console.log("slot containers public render ok");
}
