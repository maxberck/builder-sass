// Run: npx tsx src/lib/security-headers.test.ts
// Production response headers from next.config.ts (live check: curl -sI on the running app).
import assert from "node:assert/strict";

async function main() {
  (process.env as Record<string, string>).NODE_ENV = "production"; // before the import: the CSP is computed at load time
  process.env.SUPABASE_URL = "https://x.supabase.co/rest/v1/";
  const config = (await import("../../next.config")).default;
  const rules = await config.headers!();
  const cspRule = rules.find((r) => r.source.startsWith("/(("));
  const all = rules.find((r) => r.source === "/:path*");
  assert.ok(cspRule && all, "CSP rule and global rule exist");
  assert.ok(!all.headers.some((x) => x.key === "Content-Security-Policy"), "global rule has no CSP (it would override the media sandbox)");
  const re = new RegExp(`^${cspRule.source}$`);
  assert.ok(re.test("/") && re.test("/carte") && re.test("/api/contact"), "CSP covers pages and other APIs");
  assert.ok(!re.test("/api/media/x.png"), "/api/media/* keeps the route's own sandbox CSP");
  const h = Object.fromEntries([...cspRule.headers, ...all.headers].map((x) => [x.key.toLowerCase(), x.value]));

  const csp = h["content-security-policy"];
  assert.ok(csp, "CSP set");
  assert.ok(!csp.includes("unsafe-eval"), "no 'unsafe-eval' in production");
  assert.ok(!/\bwss?:/.test(csp), "no ws:/wss: in production");
  for (const d of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'", "connect-src 'self'"]) {
    assert.ok(csp.includes(d), `CSP has ${d}`);
  }
  assert.ok(csp.includes("connect-src 'self' https://x.supabase.co;"), "connect-src opens to the Storage origin only (SUPABASE_URL path dropped)");
  assert.equal(h["x-content-type-options"], "nosniff");
  assert.equal(h["x-frame-options"], "SAMEORIGIN");
  assert.equal(h["referrer-policy"], "strict-origin-when-cross-origin");
  assert.match(h["strict-transport-security"] ?? "", /max-age=(\d{8,})/, "HSTS >= 1 year");
  assert.ok(!/includeSubDomains/i.test(h["strict-transport-security"]), "HSTS must not cover client domains' subdomains");
  for (const f of ["camera=()", "microphone=()", "geolocation=()"]) assert.ok(h["permissions-policy"]?.includes(f), `Permissions-Policy ${f}`);
  assert.ok(!rules.some((r) => r.source.startsWith("/_next/")), "dev-only no-store: production chunks stay immutable");
  console.log("security headers ok");
}

// CJS output (no top-level await), so the test body runs inside main().
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
