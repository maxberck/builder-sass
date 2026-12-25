// Run: npx tsx src/lib/scraper.test.ts
import assert from "node:assert/strict";
import { byContact, mapsUrl, priorityOf, searchRank } from "../app/admin/scraper/statuses";
import { auditSite, fetchHtml, isPrivateAddress, normalizeUrl, notYetSaved, overpassQuery, parsePage, scoreAudit } from "./scraper";

// Overpass query: multilingual area name, country scope, capped limit, no quote break-out.
const oq = overpassQuery("restaurant", 'saint-gilles"];out;', "be", 99_999);
assert.ok(oq.includes('area["name:nl"="saint-gilles];out;"]') && oq.includes('area["name:fr"="Saint-Gilles];out;"]'), oq);
assert.ok(oq.includes('area["ISO3166-1"="BE"]'));
assert.ok(oq.endsWith("out tags center 5000;"));

// Already saved: same OSM object, same site (any path, www kept), or same name+city without a site.
const B = (companyName: string, websiteUrl: string | null, osmUrl: string | null, city = "Ixelles") => ({ companyName, websiteUrl, osmUrl, city, phone: null, email: null });
const found = [B("A", null, "osm/1"), B("B", "https://b.be/menu", "osm/2"), B("C", null, "osm/3"), B("C", null, "osm/4", "Namur"), B("D", "d.be", "osm/5")];
const known = [{ osmUrl: "osm/1", websiteUrl: null, companyName: "A", city: "Ixelles" }, { osmUrl: null, websiteUrl: "https://b.be", companyName: "B", city: null }, { osmUrl: null, websiteUrl: null, companyName: "C", city: "ixelles" }];
assert.deepEqual(notYetSaved(found, known).map((b) => b.osmUrl), ["osm/4", "osm/5"]);
assert.ok(overpassQuery("cafe", "Namur", "BE", 0).endsWith("out tags center 1;"));

// Buckets and order inside a bucket.
const L = (websiteUrl: string | null, techScore: number, email: string | null = null, phone: string | null = null) => ({ websiteUrl, techScore, email, phone });
assert.deepEqual([L(null, 0), L("a", 49), L("a", 50), L("a", 80)].map(priorityOf), ["none", "rebuild", "refresh", "ok"]);
assert.deepEqual([L("a", 10), L("a", 40, "x@y.be"), L("a", 20, null, "+32")].sort(byContact).map((l) => l.techScore), [40, 20, 10]);

const modern = parsePage(`<html><head><title>Boulangerie</title>
<meta name="viewport" content="width=device-width"><meta name="description" content="Pain frais"></head>
<body><a href="mailto:Contact@Boul.fr?subject=hi">mail</a> logo@2x.png <a href="tel:+33 1 23">tel</a>
<footer>© 2020-2026 Boulangerie</footer></body></html>`);
assert.deepEqual(modern.emails, ["contact@boul.fr"]);
assert.deepEqual(modern.phones, ["+33 1 23"]);
assert.equal(modern.copyrightYear, 2026);
assert.equal(scoreAudit(true, modern, 2026).techScore, 100);

const legacy = parsePage(`<html><body>Copyright 2014 Plombier info@plomb.fr</body></html>`);
const r = scoreAudit(false, legacy, 2026);
assert.equal(r.techScore, 0);
assert.ok(r.notes.includes("Outdated copyright (2014)"));
assert.deepEqual(legacy.emails, ["info@plomb.fr"]);

assert.equal(normalizeUrl("example.com/about"), "https://example.com");
assert.equal(normalizeUrl("http://Example.com"), "http://example.com");
assert.equal(normalizeUrl("localhost:3000"), null);
assert.equal(normalizeUrl("http://169.254.169.254/latest"), null);
assert.equal(normalizeUrl("ftp://example.com"), null);

// SSRF: private targets refused by IP, by DNS answer, and after a redirect (OSM website tags are attacker-editable).
for (const ip of ["127.0.0.1", "10.1.2.3", "172.31.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "::", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "::ffff:a9fe:a9fe", "64:ff9b::a9fe:a9fe", "2002:7f00:1::", "198.18.0.1", "192.0.0.8", "2001:db8::1", "100::1"]) {
  assert.ok(isPrivateAddress(ip), `${ip} is private`);
}
for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700::1111"]) assert.ok(!isPrivateAddress(ip), `${ip} is public`);

const dns: Record<string, string> = { "public.example": "93.184.216.34", "rebind.example": "10.0.0.5" };
const resolve = async (h: string) => [{ address: dns[h] ?? "93.184.216.34" }];
const hits: string[] = [];
const fake = (routes: Record<string, Response>) =>
  (async (input: string | URL | Request) => { hits.push(String(input)); return routes[String(input)] ?? new Response("nope", { status: 404 }); }) as typeof fetch;
const html = () => new Response("<title>ok</title>", { headers: { "content-type": "text/html" } });
const to = (location: string) => new Response(null, { status: 302, headers: { location } });

// CJS output (no top-level await), so the async checks run inside ssrf().
async function ssrf() {
  const ok = await fetchHtml("https://public.example/", resolve, fake({ "https://public.example/": to("/home"), "https://public.example/home": html() }));
  assert.equal(ok?.finalUrl, "https://public.example/home", "same-site redirect followed");
  for (const target of ["http://169.254.169.254/latest/meta-data/", "http://localhost:3100/admin", "https://rebind.example/", "file:///etc/passwd"]) {
    hits.length = 0;
    assert.equal(await fetchHtml("https://public.example/", resolve, fake({ "https://public.example/": to(target), [target]: html() })), null, `redirect to ${target} refused`);
    assert.deepEqual(hits, ["https://public.example/"], `${target} never requested`);
  }
  hits.length = 0;
  assert.equal(await fetchHtml("https://rebind.example/", resolve, fake({})), null, "DNS name pointing at a private IP refused");
  assert.equal(hits.length, 0);
  const loop = fake({ "https://public.example/": to("https://public.example/") });
  assert.equal(await fetchHtml("https://public.example/", resolve, loop), null, "redirect loop stops");
  const huge = new Response("x".repeat(3 * 1024 * 1024), { headers: { "content-type": "text/html" } });
  assert.equal(await fetchHtml("https://public.example/", resolve, fake({ "https://public.example/": huge })), null, "page over 2 MB dropped");

  // Hostile page: quadratic e-mail pattern (40 000 letters took 2.6 s), then nesting that overflows the parser's helpers.
  const start = performance.now();
  assert.deepEqual(parsePage(`<body>${"a".repeat(40_000)} info@plomb.fr`).emails, ["info@plomb.fr"]);
  assert.deepEqual(parsePage('<a href="mailto:a@b.be">x</a>'.repeat(40_000)).emails, ["a@b.be"]);
  const nested = `<body>${"<div>".repeat(20_000)}x`;
  assert.throws(() => parsePage(nested), /nested/);
  assert.ok(performance.now() - start < 1_000, "hostile pages stay cheap");
  const page = (body: string) => async (url: string) => ({ html: body, finalUrl: url });
  const bad = await auditSite("https://public.example", page(nested));
  assert.deepEqual([bad.reachable, bad.techScore, bad.auditNotes], [true, 0, "Page could not be analysed"], "one hostile site doesn't fail the run");
  const mixed = await auditSite("https://public.example", async (url) => ({ html: url.endsWith("/contact") ? nested : "<title>ok</title>a@b.be", finalUrl: url }));
  assert.deepEqual([mixed.techScore, mixed.emails], [40, ["a@b.be"]], "a hostile /contact page is ignored");
}

ssrf().then(() => console.log("scraper tests passed"), (e) => { console.error(e); process.exit(1); });

// Lead search: name first, then street; accents and case ignored.
const lead = { companyName: "Café Georgette", address: "Rue du Marché au Charbon 37, 1000 Bruxelles", city: "Bruxelles" };
assert.equal(searchRank(lead, "cafe georgette"), 0);
assert.equal(searchRank(lead, "Café"), 1);
assert.equal(searchRank(lead, "georg"), 2);
assert.equal(searchRank(lead, "marche au charbon"), 3);
assert.equal(searchRank(lead, "georgette charbon"), 4);
assert.equal(searchRank(lead, "pizza"), null);
assert.ok(mapsUrl(lead).endsWith(encodeURIComponent("Café Georgette, Rue du Marché au Charbon 37, 1000 Bruxelles")));
assert.ok(mapsUrl({ companyName: "Kline", address: "Rue Haute 2", city: "Bruxelles" }).endsWith(encodeURIComponent("Kline, Rue Haute 2, Bruxelles")));
