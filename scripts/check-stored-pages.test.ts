// Run: npx tsx scripts/check-stored-pages.test.ts   (never touches Prisma)
import assert from "node:assert/strict";
import { auditStored } from "./check-stored-pages";
import { BLOCK_TYPES } from "../src/config/slots";
import { RESTAURANTS } from "../prisma/restaurants/index";

const demos = RESTAURANTS.flatMap((s) => s.pages.map((p) => ({ siteId: s.id, slug: p.slug, puckData: { root: { props: {} }, content: p.content } })));
assert.equal(demos.length, 264);
assert.deepEqual(auditStored(demos, [], BLOCK_TYPES), [], "every demo passes");

const bad = auditStored([{ siteId: "s1", slug: "/x", puckData: { content: [{ type: "Nope", props: { id: "a" } }] } }], [], BLOCK_TYPES);
assert.equal(bad.length, 1);
assert.match(bad[0], /^s1\/x: .*inconnu/);

const empty = auditStored([{ siteId: "s2", slug: "/", puckData: {} }], [], BLOCK_TYPES);
assert.deepEqual(empty, ["s2/: page vide (aucun content)"]);

const pages = JSON.parse('{"/": {"data": {"content": [{"type":"Navbar","props":{"id":"n","__proto__":{"x":1}}}]}, "base": ""}}');
const p = auditStored([], [{ siteId: "s3", pages }, { siteId: "s4", pages: "oops" }], BLOCK_TYPES);
assert.equal(p.length, 2);
assert.ok(p.every((e) => e.startsWith("proposal ")));
console.log("check-stored-pages ok");
