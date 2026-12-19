// Run: npx tsx src/lib/catalog.test.ts
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { matchesDomain } from "../components/admin/catalog-domain-deferred";
import { filterSites, matchesText, MAX_TAGS, normalizeTags, PREVIEW_TOKEN_RE, previewMessage } from "./catalog";

assert.deepEqual(normalizeTags("Bistrot,  italien ,, bistrot, Street   food"), ["Bistrot", "italien", "Street food"]);
assert.deepEqual(normalizeTags([" Végétarien", "VÉGÉTARIEN"]), ["Végétarien"]);
assert.equal(normalizeTags(Array.from({ length: 40 }, (_, i) => `t${i}`)).length, MAX_TAGS);
assert.equal(normalizeTags("x".repeat(100))[0].length, 32);
assert.deepEqual(normalizeTags(""), []);

const sites = [
  { id: "demo-resto-kuro", name: "Kuro Izakaya", tags: ["Asiatique", "Sombre"], isTemplate: true, ownerEmail: "admin@x.test" },
  { id: "c1", name: "Chez Léa", tags: ["Bistrot", "Végétarien"], isTemplate: false, ownerEmail: "lea@client.test" },
  { id: "c2", name: "Brasserie Nord", tags: ["Brasserie"], isTemplate: false, ownerEmail: null },
];
const ids = (r: typeof sites) => r.map((s) => s.id);
assert.deepEqual(ids(filterSites(sites, {})), ["demo-resto-kuro", "c1", "c2"]);
assert.deepEqual(ids(filterSites(sites, { kind: "template" })), ["demo-resto-kuro"]);
assert.deepEqual(ids(filterSites(sites, { kind: "client" })), ["c1", "c2"]);
assert.deepEqual(ids(filterSites(sites, { tags: ["vegetarien"] })), ["c1"], "tag filter folds case and accents");
assert.deepEqual(ids(filterSites(sites, { tags: ["Bistrot", "Asiatique"] })), [], "every selected tag must match");
assert.deepEqual(ids(filterSites(sites, { q: "LEA" })), ["c1"], "name, accent-insensitive");
assert.deepEqual(ids(filterSites(sites, { q: "client.test" })), ["c1"], "owner email");
assert.deepEqual(ids(filterSites(sites, { q: "sombre" })), ["demo-resto-kuro"], "tag text");
assert.deepEqual(ids(filterSites(sites, { q: "kuro", kind: "client" })), []);

// Site images: the home page itself, behind the site's guard, in a frame that can run nothing.
{
  const image = readFileSync("src/app/dashboard/sites/[siteId]/apercu/page.tsx", "utf8");
  assert.ok(image.indexOf("await requireSiteAccess(siteId);") > 0 && image.indexOf("await requireSiteAccess(siteId);") < image.indexOf("prisma.page"), "site image: access is checked before the page is read");
  const preview = readFileSync("src/components/app/SitePreview.tsx", "utf8");
  assert.match(preview, /sandbox="allow-same-origin"/, "site image: no allow-scripts");
  assert.match(preview, /querySelectorAll\("script,/, "…and no script in it");
  for (const f of ["src/app/admin/sites/SitesCatalog.tsx", "src/app/dashboard/page.tsx"]) assert.match(readFileSync(f, "utf8"), /<SitePreview siteId=\{s\.id\}/, `${f} shows it`);
}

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

// matchesText: the accounts list search (same folding as filterSites).
assert.equal(matchesText(["Léa Roy", "lea@x.be"], "LEA"), true);
assert.equal(matchesText(["Léa Roy"], "roy lea"), false);
assert.equal(matchesText(["Léa Roy"], "  "), true);
assert.equal(matchesText(["Léa Roy"], "max"), false);

// RBAC: every admin server action (a public POST endpoint) checks the admin session before anything else.
// Site-scoped actions (IDOR) check ownership of the siteId argument first.
const guards: [string, string | RegExp][] = [
  ["src/app/admin/sites/actions.ts", "await requireAdmin();"],
  ["src/app/admin/clients/actions.ts", /^(const session = )?await requireAdmin\(\);$/],
  ["src/app/admin/scraper/actions.ts", "await requireAdmin();"],
  ["src/app/admin/styles/actions.ts", "await requireAdmin();"],
  ["src/app/editor/[siteId]/actions.ts", /^(const access = )?await requireSiteAccess\(siteId\);$/],
  ["src/app/dashboard/sites/[siteId]/proposition/actions.ts", "const access = await requireSiteAccess(siteId);"],
  ["src/app/dashboard/profil/actions.ts", "const session = await requireUser();"],
  ["src/app/dashboard/actions.ts", "const session = await requireUser();"],
  ["src/app/dashboard/guide-actions.ts", "const session = await requireUser();"],
  ["src/app/commander/actions.ts", "const session = await requireUser();"],
  ["src/app/dashboard/sites/[siteId]/domains/actions.ts", "await requireSiteAccess(siteId);"],
  ["src/app/mfa/actions.ts", /^const \{ user, challenge \} = await requireMfaChallenge\("(verify|email)"\);$/],
  ["src/app/mfa/setup/actions.ts", /^const \{ user, challenge \} = await requireMfaChallenge\("enroll"\);$/],
  // Public by design (semgrep-excluded): the rate limit comes first instead of a session guard.
  ["src/app/forgot-password/actions.ts", /^if \(await allow\(resetChecks\(emailOf\(formData\), clientIp\(await headers\(\)\)\)\)\) \{$/],
  ["src/app/reset-password/actions.ts", /^if \(!\(await allow\(resetSubmitChecks\(clientIp\(await headers\(\)\)\)\)\)\) return "rate";$/],
];
for (const [file, guard] of guards) {
  const src = readFileSync(file, "utf8");
  const bodies = [...src.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{\s*([^\n]*)/g)];
  assert.ok(bodies.length >= 1, `${file}: actions found`);
  for (const [, name, first] of bodies)
    if (typeof guard === "string") assert.equal(first.trim(), guard, `${file}: ${name} starts with ${guard}`);
    else assert.match(first.trim(), guard, `${file}: ${name} starts with ${guard}`);
  assert.ok(!/^export (?!async function)/m.test(src.replace(/^export type .*$/gm, "")), `${file}: only async actions exported`);
}

// Deferred domain parts: still working, imported by nothing in the app (see the file's header before wiring them back).
assert.ok(matchesDomain(["nord.be"], " NORD.be ") && !matchesDomain(["nord.be"], "lea") && !matchesDomain(["nord.be"], ""));
for (const f of readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && f !== "lib/catalog.test.ts"))
  assert.doesNotMatch(readFileSync(`src/${f}`, "utf8"), /from "[^"]*catalog-domain-deferred"/, `${f}: catalog-domain-deferred is unused on purpose`);

console.log("catalog ok");
