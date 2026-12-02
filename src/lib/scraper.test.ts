// Run: npx tsx src/lib/scraper.test.ts
import assert from "node:assert/strict";
import { fetchHtml, isPrivateAddress, normalizeUrl, parsePage, scoreAudit } from "./scraper";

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

}

ssrf().then(() => console.log("scraper tests passed"), (e) => { console.error(e); process.exit(1); });
