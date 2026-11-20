// Run: npx tsx src/lib/scraper.test.ts
import assert from "node:assert/strict";
import { normalizeUrl, parsePage, scoreAudit } from "./scraper";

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
console.log("scraper tests passed");
