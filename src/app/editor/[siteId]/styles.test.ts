// Run: npx tsx "src/app/editor/[siteId]/styles.test.ts"
// Style carousel: every style has its own French name, every thumbnail renders, and nothing unconfirmed can reach Puck's data.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { puckConfig } from "@/config/puck.config";
import { RESTAURANTS } from "../../../../prisma/restaurants";
import { DEMO_TAGS } from "../../../../prisma/restaurants/tags";
import { LOOKS, aestheticOf } from "../../../components/puck-blocks/tokens/aesthetics";
import { TONES } from "../../../components/puck-blocks/tokens/tones";
import { BAND_PREVIEW_CHILDREN } from "../../../components/puck-blocks/layout/Band";
import { BandPreviewContent } from "./bandPreview";
import { STYLE_NAMES } from "./styleNames";
import { PAGE_FIELDS, pageFields, restrictStyles, styleCatalog, styleFields } from "./styles";
import { MOTIONS } from "../../../components/puck-blocks/tokens/motion";
import { themeField, THEMES } from "../../../components/puck-blocks/tokens/themes";
import { updateRoot } from "../../../components/puck-blocks/editing";

const types = Object.keys(puckConfig.components);
const used = new Set<string>();
for (const type of types)
  for (const { prop, options } of styleFields(type)) {
    for (const o of options) {
      used.add(o.value);
      assert.ok(STYLE_NAMES[o.value], `${type}.${prop} « ${o.value} » has a French name`);
    }
    const names = options.map((o) => o.name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${type}.${prop}: one name per style`);
  }
assert.deepEqual(Object.keys(STYLE_NAMES).filter((v) => !used.has(v)), [], "no name without a style");
assert.deepEqual(styleFields("ShowcaseHero").map((f) => f.prop), ["layout", "tone"]);
assert.deepEqual(styleFields("Navbar").map((f) => f.prop), ["variant"]);
assert.deepEqual(styleFields("Nope"), []);
assert.deepEqual(PAGE_FIELDS.map((f) => [f.prop, f.tab]), [["theme", "Thème"], ["motion", "Motion"]]);
assert.deepEqual(PAGE_FIELDS[0].options.map((o) => o.value).sort(), Object.keys(THEMES).sort());
assert.deepEqual(PAGE_FIELDS[1].options.map((o) => o.value), [...MOTIONS]);
for (const { prop, options } of PAGE_FIELDS) {
  assert.equal(new Set(options.map((o) => o.name)).size, options.length, `${prop}: one name per option`);
  for (const o of options) assert.ok(/^\p{Lu}[^()]*$/u.test(o.name), `${prop} « ${o.name} » reads as a name`);
}
// Catalog: every block has its own French name; every look (variant, single-look block, theme) has exactly one aesthetic.
const blocks = puckConfig.components as Record<string, { label?: string; fields?: Record<string, { label?: string; type?: string; options?: { value: string }[] }> }>;
const labels = types.map((t) => blocks[t].label ?? "");
for (const [i, label] of labels.entries()) assert.match(label, /^\p{Lu}[^()]*$/u, `${types[i]} has a French label`);
assert.equal(new Set(labels).size, labels.length, "one label per block");
const variantsOf = (t: string) => blocks[t].fields?.variant ?? blocks[t].fields?.layout;
const looks = types.flatMap((t) => variantsOf(t)?.options?.map((o) => `${t}:${o.value}`) ?? [t]);
const listed = LOOKS.flatMap((a) => a.looks);
assert.deepEqual(listed.filter((l, i) => listed.indexOf(l) !== i), [], "a look has one aesthetic");
assert.deepEqual([...listed].sort(), [...looks, ...Object.keys(THEMES).map((t) => `theme:${t}`)].sort(), "aesthetics.ts lists every look");
for (const t of types) if (variantsOf(t)) assert.deepEqual([variantsOf(t)!.label, variantsOf(t)!.type], ["Style", "select"], `${t}: one « Style » list`);
for (const type of types)
  for (const { prop, options } of styleFields(type)) {
    assert.equal(options[0].value, blocks[type].fields![prop].options![0].value, `${type}.${prop}: the default stays first`);
    const ranks = options.slice(1).map((o) => aestheticOf(type, o.value)?.rank ?? -1);
    assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b), `${type}.${prop}: grouped by aesthetic`);
  }
for (const r of RESTAURANTS) assert.match(themeField.options.find((o) => o.value === r.theme)!.label, new RegExp(` \\(${DEMO_TAGS[r.id].at(-1)}\\)$`), `theme ${r.theme} names its demo's style`);
console.log(`aesthetics ok (${looks.length} looks + ${Object.keys(THEMES).length} themes, ${LOOKS.length} aesthetics)`);

// style-inventory.md is written from the code: `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"`.
{
  const family = new Map(Object.entries(puckConfig.categories!).flatMap(([, c]) => (c.components ?? []).map((t) => [t as string, c.title!] as const)));
  const withVariants = types.filter(variantsOf), single = types.filter((t) => !variantsOf(t));
  const row = (...cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
  const inBlocks = (a: (typeof LOOKS)[number]) => a.looks.filter((l) => !l.startsWith("theme:"));
  const doc = [
    "# Style inventory", "",
    'Generated: `UPDATE=1 npx tsx "src/app/editor/[siteId]/styles.test.ts"`; the test fails when it is stale. Not auto-loaded. Classification: `src/components/puck-blocks/tokens/aesthetics.ts`; French names: `styleNames.ts` (variants), `label` (blocks).', "",
    `**${looks.length} looks** = ${looks.length - single.length} variants of ${withVariants.length} blocks + ${single.length} single-look blocks (${types.length} blocks). Page-wide: ${Object.keys(THEMES).length} themes, ${MOTIONS.length} motions. Per section: 3 tones.`, "",
    "## Per block family", "", row("Family", "Block", "Editor name", "Looks"), row("---", "---", "---", "---"),
    ...withVariants.map((t) => row(family.get(t)!, `\`${t}\``, blocks[t].label!, variantsOf(t)!.options!.length)),
    ...[...new Set(family.values())].flatMap((f) => {
      const own = single.filter((t) => family.get(t) === f);
      return own.length ? [row(f, own.map((t) => `\`${t}\``).join(" "), "single look each", own.length)] : [];
    }),
    row("**Total**", "", "", looks.length), "",
    "## Per aesthetic", "", row("Aesthetic", "Looks", "Themes", "Blocks and variants"), row("---", "---", "---", "---"),
    ...[...LOOKS].sort((a, b) => inBlocks(b).length - inBlocks(a).length).map((a) => {
      const by = new Map<string, string[]>();
      for (const l of inBlocks(a)) by.set(l.split(":")[0], [...(by.get(l.split(":")[0]) ?? []), ...l.split(":").slice(1)]);
      return row(a.name, inBlocks(a).length, a.looks.length - inBlocks(a).length || "", [...by].map(([b, v]) => `\`${b}\`${v.length ? `: ${v.join(", ")}` : ""}`).join(" · "));
    }),
    row("**Total**", looks.length, Object.keys(THEMES).length, ""), "",
  ].join("\n");
  const path = ".claude/skills/uxplanet-style-architect/references/style-inventory.md";
  if (process.env.UPDATE) writeFileSync(path, doc);
  assert.equal(readFileSync(path, "utf8"), doc, `${path} is stale: run this test with UPDATE=1`);
  const counts = [...withVariants].sort((a, b) => variantsOf(b)!.options!.length - variantsOf(a)!.options!.length).map((t) => `\`${t}\` ${variantsOf(t)!.options!.length}`).join(", ");
  assert.ok(
    readFileSync(".claude/rules/components-astryx.md", "utf8").includes(`- ${types.length} blocks, ${looks.length} looks: ${looks.length - single.length} variants of ${withVariants.length} blocks (${counts}) + ${single.length} single-look blocks. Page-wide: ${Object.keys(THEMES).length} themes, ${MOTIONS.length} motions;`),
    `components-astryx.md counts are stale: ${looks.length} looks (${counts})`,
  );
  console.log("style inventory ok");
}

const sent: unknown[] = [];
updateRoot({ dispatch: (a: unknown) => sent.push(a), appState: { data: { root: { props: { title: "T", theme: "clos" } } } } } as never, { theme: "rail" });
assert.deepEqual(sent, [{ type: "replaceRoot", root: { props: { title: "T", theme: "rail" } } }], "the page keeps its other props");
const css = readFileSync("src/app/globals.css", "utf8");
for (const m of MOTIONS) assert.ok(css.includes(`[data-motion-preview="${m}"]`), `motion ${m} has a preview`);
console.log(`style names ok (${used.size} values, ${types.filter((t) => styleFields(t).length).length}/${types.length} blocks)`);

// A thumbnail that throws would take the editor down with the unsaved edits: every style, with every demo's own content.
type Block = { type: string; props: Record<string, unknown> };
let n = 0;
for (const r of RESTAURANTS)
  for (const p of r.pages)
    for (const b of p.content as unknown as Block[]) {
      const c = (puckConfig.components as unknown as Record<string, { render: ComponentType<Record<string, unknown>>; defaultProps?: object }>)[b.type];
      for (const { prop, options } of styleFields(b.type))
        for (const o of options) {
          const out = renderToStaticMarkup(createElement(c.render, { ...c.defaultProps, ...b.props, [prop]: o.value, id: undefined, puck: { isEditing: true } }));
          assert.doesNotMatch(out, /data-editor-control/, `${r.id} ${b.type} ${o.value}: no item control in a thumbnail`);
          n++;
        }
    }
console.log(`thumbnails ok (${n} renders)`);

// Band's thumbnail: its slot is the static BAND_PREVIEW_CHILDREN, rendered by <Render>; every tone renders and shows their text.
{
  const band = (puckConfig.components as unknown as Record<string, { render: ComponentType<Record<string, unknown>>; defaultProps: object }>).Band;
  const tones = styleFields("Band").find((f) => f.prop === "tone")!.options;
  assert.equal(tones.length, 3);
  for (const o of tones) {
    const out = renderToStaticMarkup(createElement(band.render, { ...band.defaultProps, tone: o.value, id: undefined, content: BandPreviewContent, puck: { isEditing: true } }));
    assert.ok(out.includes(BAND_PREVIEW_CHILDREN[0].props.heading), `Band « ${o.value} » thumbnail shows the preview children`);
    const section = TONES[o.value as keyof typeof TONES].section;
    assert.ok(out.startsWith(`<section class="px-6 ${section} `), `Band « ${o.value} »: the tone is the outermost paint`);
    assert.doesNotMatch(out, /min-h-screen|site-theme/, `Band « ${o.value} »: no page root inside the thumbnail`);
    assert.equal(out.split("bg-background").length - 1, o.value === "default" ? 1 : 0, `Band « ${o.value} »: nothing repaints the tone`);
  }
  assert.match(readFileSync("src/app/editor/[siteId]/StyleCarousel.tsx", "utf8"), /type === "Band" \? \{ content: BandPreviewContent \}/, "the carousel passes the preview content");
}

const src = readFileSync("src/app/editor/[siteId]/StyleCarousel.tsx", "utf8");
assert.equal(src.match(/dispatch|updateProps\(|updateRoot\(/g)?.length, 2, "Puck's data is written in one place");
assert.match(src, /const apply = \(\) => \{\s*if [^\n]*updateProps\([^\n]*\n\s*if [^\n]*updateRoot\(/, "…« Appliquer »");
assert.match(readFileSync("src/app/editor/[siteId]/EditorClient.tsx", "utf8"), /setPending\(null\); void publish\(/, "publishing drops the preview");
assert.deepEqual(readFileSync("src/app/editor/[siteId]/SelectionFrame.tsx", "utf8").match(/dispatch\(\{\s*type: "\w+"|update(Props|Root)\(/g)?.map((m) => m.replace(/\s+/g, " ")), Array(2).fill('dispatch({ type: "setUi"'), "the frame, the dock and the tools only move Puck's selection and sidebars");
console.log("preview isolation ok");

// Allowed styles: the carousel and the sidebar offer only the allowed keys; null = everything.
{
  const values = styleFields("Navbar")[0].options.map((o) => o.value);
  assert.deepEqual(styleFields("Navbar", new Set([`Navbar.variant.${values[0]}`]))[0].options.map((o) => o.value), [values[0]]);
  assert.deepEqual(styleFields("Navbar", new Set())[0].options.map((o) => o.value), [values[0]], "the block's default survives an empty set");
  assert.ok(styleFields("Navbar", new Set([`Navbar.variant.${values[1]}`]))[0].options.map((o) => o.value).includes(values[0]), "default kept next to an allowed style");
  assert.deepEqual(styleFields("Navbar", null), styleFields("Navbar"));
  const motion = PAGE_FIELDS[1].options[0].value;
  assert.deepEqual(pageFields(new Set([`root.motion.${motion}`])).map((f) => [f.prop, f.options.map((o) => o.value)]), [["motion", [motion]]]);
  assert.deepEqual(pageFields(null), PAGE_FIELDS);
  assert.deepEqual(pageFields(new Set()), [], "page fields have no implicit default");
  // restrictStyles: the sidebar's config, same rules.
  const raw = puckConfig.components as unknown as Record<string, { fields: Record<string, { options?: { value: string }[] }> }>;
  const r = restrictStyles(raw, puckConfig.root as unknown as { fields?: Record<string, unknown> }, new Set([`Navbar.variant.${values[1]}`, `root.motion.${motion}`]));
  const vs = (f: unknown) => (f as { options: { value: string }[] }).options.map((o) => o.value);
  assert.deepEqual(vs(r.components.Navbar.fields.variant), [values[0], values[1]]);
  assert.deepEqual(vs(r.root.fields!.motion), [motion]);
  assert.deepEqual(vs(r.root.fields!.theme), [], "root theme: nothing allowed, no default");
  const sh = r.components.ShowcaseHero.fields;
  assert.equal(vs(sh.layout).length, 1);
  assert.equal(vs(sh.tone).length, 1);
  for (const [t, c] of Object.entries(raw)) for (const [prop, f] of Object.entries(c.fields))
    if (!["variant", "layout", "tone"].includes(prop)) assert.equal(r.components[t].fields[prop], f, `${t}.${prop} untouched`);
  const catalog = styleCatalog();
  assert.ok(catalog[0].type === "root" && catalog.every((g) => g.styles.every((s) => s.key.startsWith(`${g.type}.`) && s.name)));
  console.log("allowed styles ok");
}

// Server copy of every block's default style (`src/lib/default-style-keys.json`: the server cannot load the block config under react-server).
{
  const file = "src/lib/default-style-keys.json";
  const keys = types.flatMap((t) => styleFields(t).map((f) => `${t}.${f.prop}.${f.options[0].value}`)).sort();
  if (process.env.UPDATE_DEFAULTS) writeFileSync(file, JSON.stringify(keys, null, 1) + "\n");
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), keys, "default-style-keys.json is stale: UPDATE_DEFAULTS=1 npx tsx \"src/app/editor/[siteId]/styles.test.ts\"");
  console.log(`default style keys ok (${keys.length})`);
}
