// Run: npx tsx scripts/slot-fixture.test.ts   (never touches Prisma)
import assert from "node:assert/strict";
import { buildPage, validatePage } from "../src/lib/puck-builder";
import { assertNoDomain, assertNotTemplate, fixtureItems, FIXTURE_PREFIX, FIXTURE_SLUG, safeHost, siteArg } from "./slot-fixture";

assert.equal(siteArg(["node", "x", "--site", "abc"]), "abc");
assert.throws(() => siteArg(["node", "x"]), /--site/);
assert.throws(() => siteArg(["node", "x", "--site"]), /--site/);
assert.throws(() => siteArg(["node", "x", "--site", "--other"]), /--site/);

assert.throws(() => assertNotTemplate({ isTemplate: true }, "s"), /modèle/);
assert.doesNotThrow(() => assertNotTemplate({ isTemplate: false }, "s"));
assert.throws(() => assertNoDomain({ domains: [{ id: "d" }] }, "s"), /domaine/);
assert.doesNotThrow(() => assertNoDomain({ domains: [] }, "s"));

assert.equal(safeHost("postgresql://u:p@aws-0-eu.pooler.supabase.com:5432/postgres"), "aws-0-eu.pooler.supabase.com");
assert.equal(safeHost("postgresql://u:p@localhost:5432/db"), "localhost");
for (const bad of ["db.prod.example.com", "my-prod-db.example.com", "x.production.example.com", "PROD.example.com", "a_prod.example.com"]) {
  assert.throws(() => safeHost(`postgresql://u:p@${bad}:5432/db`), /prod/, bad);
}
assert.equal(safeHost("postgresql://u:p@product.example.com/db"), "product.example.com"); // a segment, not a substring
assert.throws(() => safeHost(undefined), /manquante/);
assert.throws(() => safeHost("not a url"), /illisible/);

// The page the fixture writes passes the strict gate and has the ids the e2e reads.
const { slug, data } = buildPage(FIXTURE_PREFIX, { slug: FIXTURE_SLUG, title: "Composition" }, fixtureItems());
validatePage(slug, data);
const json = JSON.stringify(data);
for (const id of ["slotfx-Band-1-content-0-items-0", "slotfx-Band-1-content-0-items-1", "slotfx-Band-2-content-0-main-0", "slotfx-Band-2-content-0-aside-0"]) assert.ok(json.includes(`"${id}"`), id);
console.log("slot-fixture.test.ts OK");
