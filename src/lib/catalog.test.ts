// Run: npx tsx src/lib/catalog.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filterSites, firstImage, MAX_TAGS, normalizeTags, PREVIEW_TOKEN_RE, previewMessage } from "./catalog";

assert.deepEqual(normalizeTags("Bistrot,  italien ,, bistrot, Street   food"), ["Bistrot", "italien", "Street food"]);
assert.deepEqual(normalizeTags([" Végétarien", "VÉGÉTARIEN"]), ["Végétarien"]);
assert.equal(normalizeTags(Array.from({ length: 40 }, (_, i) => `t${i}`)).length, MAX_TAGS);
assert.equal(normalizeTags("x".repeat(100))[0].length, 32);
assert.deepEqual(normalizeTags(""), []);

const sites = [
  { id: "demo-resto-kuro", name: "Kuro Izakaya", tags: ["Asiatique", "Sombre"], isTemplate: true, ownerEmail: "admin@x.test", domains: ["kuro-izakaya.localhost"] },
  { id: "c1", name: "Chez Léa", tags: ["Bistrot", "Végétarien"], isTemplate: false, ownerEmail: "lea@client.test", domains: [] },
  { id: "c2", name: "Brasserie Nord", tags: ["Brasserie"], isTemplate: false, ownerEmail: null, domains: ["nord.be"] },
];
const ids = (r: typeof sites) => r.map((s) => s.id);
assert.deepEqual(ids(filterSites(sites, {})), ["demo-resto-kuro", "c1", "c2"]);
assert.deepEqual(ids(filterSites(sites, { kind: "template" })), ["demo-resto-kuro"]);
assert.deepEqual(ids(filterSites(sites, { kind: "client" })), ["c1", "c2"]);
assert.deepEqual(ids(filterSites(sites, { tags: ["vegetarien"] })), ["c1"], "tag filter folds case and accents");
assert.deepEqual(ids(filterSites(sites, { tags: ["Bistrot", "Asiatique"] })), [], "every selected tag must match");
assert.deepEqual(ids(filterSites(sites, { q: "LEA" })), ["c1"], "name, accent-insensitive");
assert.deepEqual(ids(filterSites(sites, { q: "client.test" })), ["c1"], "owner email");
assert.deepEqual(ids(filterSites(sites, { q: "nord.be" })), ["c2"], "domain");
assert.deepEqual(ids(filterSites(sites, { q: "sombre" })), ["demo-resto-kuro"], "tag text");
assert.deepEqual(ids(filterSites(sites, { q: "kuro", kind: "client" })), []);

const page = { root: { props: {} }, content: [{ type: "Navbar", props: { links: [{ href: "https://x.test" }] } }, { type: "ShowcaseHero", props: { images: [{ url: "", alt: "" }, { url: "https://img.test/a.jpg", alt: "" }] } }] };
assert.equal(firstImage(page), "https://img.test/a.jpg", "skips hrefs and empty urls");
assert.equal(firstImage({ content: [{ props: { image: "http://insecure.test/a.jpg" } }] }), null, "https only");
assert.equal(firstImage({ content: [{ props: { imageUrl: "https://img.test/b.jpg" } }] }), "https://img.test/b.jpg", "Story / ProductGrid imageUrl");
assert.equal(firstImage(null), null);

assert.ok(PREVIEW_TOKEN_RE.test("a".repeat(43)));
assert.ok(!PREVIEW_TOKEN_RE.test("a".repeat(42)) && !PREVIEW_TOKEN_RE.test(`${"a".repeat(42)}/`));

const m = previewMessage({ siteName: "Chez Léa", url: "https://app.test/preview/tok", loginUrl: "https://app.test/login", clientEmail: "lea@client.test" });
assert.equal(m.subject, "Aperçu de votre site : Chez Léa");
assert.ok(m.body.includes("https://app.test/preview/tok") && m.body.includes("lea@client.test") && m.body.includes("https://app.test/login"));
assert.ok(!/mot de passe\s*:/i.test(m.body), "never a password in the mail");
assert.ok(m.mailto.startsWith("mailto:lea%40client.test?subject=Aper%C3%A7u"));
assert.equal(decodeURIComponent(m.mailto.split("&body=")[1]), m.body);
const prospect = previewMessage({ siteName: "Kuro", url: "https://app.test/preview/t" });
assert.ok(!prospect.body.includes("connectez-vous") && prospect.mailto.startsWith("mailto:?subject="), "no login part without a client");

// RBAC: every admin server action (a public POST endpoint) checks the admin session before anything else.
// Site-scoped actions (IDOR) check ownership of the siteId argument first.
const guards: [string, string][] = [
  ["src/app/admin/sites/actions.ts", "await requireAdmin();"],
  ["src/app/admin/clients/actions.ts", "await requireAdmin();"],
  ["src/app/admin/scraper/actions.ts", "await requireAdmin();"],
  ["src/app/editor/[siteId]/actions.ts", "await requireSiteAccess(siteId);"],
  ["src/app/dashboard/sites/[siteId]/domains/actions.ts", "await requireSiteAccess(siteId);"],
];
for (const [file, guard] of guards) {
  const src = readFileSync(file, "utf8");
  const bodies = [...src.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{\s*([^\n]*)/g)];
  assert.ok(bodies.length >= 1, `${file}: actions found`);
  for (const [, name, first] of bodies) assert.equal(first.trim(), guard, `${file}: ${name} starts with ${guard}`);
  assert.ok(!/^export (?!async function)/m.test(src.replace(/^export type .*$/gm, "")), `${file}: only async actions exported`);
}

console.log("catalog ok");
