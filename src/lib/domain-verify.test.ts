// Run: npx tsx --conditions=react-server src/lib/domain-verify.test.ts
import assert from "node:assert/strict";
import { domainToken, hasToken, txtName } from "./domain-verify";

const t = domainToken("site1", "exemple.be");
assert.equal(t, domainToken("site1", "exemple.be"), "stable across re-claims");
assert.notEqual(t, domainToken("site2", "exemple.be"), "a rival site gets another value");
assert.notEqual(t, domainToken("site1", "www.exemple.be"));
assert.equal(txtName("exemple.be"), "_socle-verification.exemple.be");
assert.ok(hasToken([["v=spf1 -all"], [t.slice(0, 10), t.slice(10)]], t), "chunked record");
assert.ok(!hasToken([["v=spf1 -all"], [t + "x"]], t));
assert.ok(!hasToken([], t));
console.log("domain-verify OK");
