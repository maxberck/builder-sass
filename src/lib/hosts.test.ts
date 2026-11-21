// Run: npx tsx src/lib/hosts.test.ts
import assert from "node:assert/strict";
import { cleanHost, isReservedDomain } from "./hosts";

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
