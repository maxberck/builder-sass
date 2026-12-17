// Run: npx tsx src/lib/slot-tree.test.ts
import assert from "node:assert/strict";
import { validateSlotTree } from "./slot-tree";
import { buildPage } from "./puck-builder";
import { puckConfig } from "../config/puck.config";
import { RESTAURANTS } from "@/../prisma/restaurants/index";

// The slot blocks don't exist yet: their names are added to the known types by hand.
const types = [...Object.keys(puckConfig.components), "Band", "Grid", "Split", "Switcher", "Prose", "Media", "Quote", "Fact"];
let seq = 0;
const n = (type: string, props: Record<string, unknown> = {}, id = `${type}-${seq++}`) => ({ type, props: { ...props, id } });
const page = (...content: unknown[]) => ({ root: { props: {} }, content: [n("Navbar"), ...content, n("Footer")] });
const ok = (d: unknown, m: string) => assert.doesNotThrow(() => validateSlotTree(d, types), m);
const bad = (d: unknown, re: RegExp | ((e: Error) => boolean), m: string) => assert.throws(() => validateSlotTree(d, types), re, m);

ok(page(n("Band", { content: [n("Grid", { items: [n("Media"), n("Prose")] })] })), "Band > Grid > leaves");
for (const site of RESTAURANTS) for (const p of site.pages) ok({ root: { props: {} }, content: p.content }, `${site.id}${p.slug}`);
ok(buildPage("t", { slug: "/", title: "T", theme: "nope" }, []).data, "buildPage output (zones {}, theme undefined)");
console.log("valid trees ok");

bad(page(n("Band", { content: [n("Navbar")] })), /interdit/, "Navbar in slot");
bad(page(n("Band", { content: [n("Band", { content: [n("Prose")] })] })), /interdit/, "Band in Band");
bad(page(n("Grid", { items: [n("Prose")] })), /racine/, "Grid at root");
bad(page(n("Prose")), /racine/, "leaf at root");
bad(page(n("Band", { content: "x" })), /slot/, "slot not an array");
bad(page(n("Band", { content: [] })), /slot/, "below min");
bad(page(n("Band", { content: [n("Grid", { items: Array.from({ length: 7 }, () => n("Prose")) })] })), /slot/, "above max");
bad(page(n("Band", { content: [n("Grid", { items: [n("Band")] })] })), /interdit|profondeur/, "depth 3");
console.log("grammar ok");

bad({ root: { props: {} }, content: Array.from({ length: 121 }, (_, i) => n("Hero", {}, `h${i}`)) }, /trop de blocs/, "121 nodes");
bad(page(n("Hero", {}, "dup"), n("Band", { content: [n("Prose", {}, "dup")] })), /dupliqué/, "dup id root vs slot");
bad(page(n("Hero", {}, "x".repeat(101))), /id/, "id too long");
bad(JSON.parse('{"root":{"props":{"__proto__":{"x":1}}},"content":[]}'), /clé interdite/, "proto in root");
bad(page(n("Hero", { deep: JSON.parse('{"a":{"constructor":1}}') })), /clé interdite/, "constructor deep");
bad(page({ type: "Hero", props: { id: "h" }, extra: 1 }), /clé/, "unknown node key");
bad(page(n("Nope")), /inconnu/, "unknown type");
bad(page(n("constructor")), /inconnu/, "prototype-named type");
bad({ root: { props: {} }, content: [], zones: { "a:b": [] } }, /zones/, "zones");
let deep: unknown = "x";
for (let i = 0; i < 40; i++) deep = [deep];
bad(page(n("Hero", { deep })), /profond/, "json depth 40");
bad({ root: { props: {} }, content: "x" }, /content/, "content not array");
bad({ root: { props: {} }, content: [n("Band", { content: [n("Prose")] }), n("Navbar"), n("Footer")] }, /position/, "Band first");
bad({ root: { props: {} }, content: [n("Navbar"), n("Footer"), n("Band", { content: [n("Prose")] })] }, /position/, "Band last");
bad({ root: { props: {} }, content: [n("Hero"), n("Band", { content: [n("Prose")] }), n("Hero")] }, /position/, "Band between non Navbar/Footer");
ok({ root: { props: {} }, content: [n("Navbar"), n("Band", { content: [n("Prose")] }), n("Footer")] }, "Band between Navbar and Footer");
bad(page({ type: "Hero", props: { id: "k" }, ["k".repeat(10_000)]: 1 }), (e: Error) => e.message.length < 200, "long block key not echoed");
let deepId: unknown = "x";
for (let i = 0; i < 200_000; i++) deepId = [deepId];
bad(page({ type: Object.create(null), props: { id: "o" } }), /inconnu/, "null-prototype object type");
bad(page({ type: "Hero", props: { id: deepId } }), /id manquant/, "deeply nested array id");
bad(page({ type: "x".repeat(1_000_000), props: { id: "l" } }), (e: Error) => e.message.length < 200, "long type not echoed");
bad(page(n("Hero", { m: new Map([["__proto__", 1]]) })), /objet non autorisé/, "Map in a prop");
bad(page(n("Hero", { d: new Date(0) })), /objet non autorisé/, "Date in a prop");
bad(page({ type: "Hero", props: new Map([["id", "m"]]) }), /props invalides/, "Map as props");
console.log("limits ok");
