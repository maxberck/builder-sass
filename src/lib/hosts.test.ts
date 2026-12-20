// Run: npx tsx src/lib/hosts.test.ts
import assert from "node:assert/strict";
import { cleanHost, isReservedDomain, isValidHost, servesDomain } from "./hosts";

// Hosts the proxy may rewrite into /_sites/<host>: a "/" or ".." would escape that folder (URL normalisation).
{
  const env = process.env as Record<string, string | undefined>, prev = env.NODE_ENV;
  env.NODE_ENV = "development";
  assert.ok(isValidHost("kuro.localhost"), "*.localhost routed in dev");
  env.NODE_ENV = "production";
  assert.ok(!isValidHost("kuro.localhost"), "*.localhost refused in production");
  assert.ok(isValidHost("exemple.be"), "real domains unaffected in production");
  assert.ok(!servesDomain("kuro.localhost", "kuro.localhost"), "/_sites/*.localhost refused in production");
  assert.ok(servesDomain("exemple.be", "Exemple.BE"), "host must equal the domain param");
  assert.ok(!servesDomain("exemple.be", "autre.be"), "other host refused");
  if (prev === undefined) delete env.NODE_ENV; else env.NODE_ENV = prev;
  assert.ok(servesDomain("kuro.localhost", "kuro.localhost") === (env.NODE_ENV !== "production"));
}
for (const h of ["exemple.be", "www.chez-marie.fr", "a.b.c.restaurant"]) assert.ok(isValidHost(h), h);
for (const h of ["x/../../editor/abc", "x/../admin", "a.com/b", "a.com?b", "a.com#b", "..", "localhost", "1.2.3.4", "-a.com", "a..com", "", `${"a".repeat(64)}.com`]) {
  assert.ok(!isValidHost(h), JSON.stringify(h));
}

assert.equal(cleanHost("Foo.COM:3000"), "foo.com");
assert.equal(cleanHost("localhost:3100"), "localhost");
assert.equal(cleanHost(null), "");
assert.equal(cleanHost(undefined), "");

assert.ok(isReservedDomain("app.com", "app.com"), "app domain itself");
assert.ok(isReservedDomain("www.app.com", "app.com"), "subdomain");
assert.ok(isReservedDomain("a.b.app.com", "App.com:3000"), "deep subdomain, appDomain normalised");
assert.ok(!isReservedDomain("myapp.com", "app.com"), "suffix without a dot is a different domain");
assert.ok(!isReservedDomain("app.com.evil.io", "app.com"));
assert.ok(!isReservedDomain("app.com", undefined), "no app domain configured");
assert.ok(!isReservedDomain("app.com", ""));
console.log("hosts tests passed");
