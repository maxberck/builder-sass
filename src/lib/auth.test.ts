// Run: npx tsx src/lib/auth.test.ts
import assert from "node:assert/strict";
import { canAccessSite, credentialsError, decodeSession, encodeSession, hashPassword, safeNext, verifyPassword } from "./auth";

const h = hashPassword("password");
assert.ok(verifyPassword("password", h));
assert.ok(!verifyPassword("Password", h));
assert.notEqual(hashPassword("password"), h, "salt must differ per hash");
assert.ok(!verifyPassword("password", "garbage"));

const token = encodeSession({ uid: "u1", role: "ADMIN", mcp: true });
assert.equal(decodeSession(token)?.uid, "u1");
const [body, sig] = token.split(".");
const forged = Buffer.from(JSON.stringify({ uid: "u1", role: "ADMIN", mcp: false, exp: 9e9 })).toString("base64url");
assert.equal(decodeSession(`${forged}.${sig}`), null, "tampered payload rejected");
assert.equal(decodeSession(`${body}.x${sig}`), null);
assert.equal(decodeSession(token, Date.now() + 8 * 86400_000), null, "expired rejected");
assert.equal(decodeSession(undefined), null);

assert.equal(safeNext("/admin/scraper"), "/admin/scraper");
assert.equal(safeNext("//evil.com"), null);
assert.equal(safeNext("/\\evil.com"), null);
assert.equal(safeNext("https://evil.com"), null);
const client = { uid: "c1", role: "CLIENT" } as const;
assert.ok(canAccessSite({ uid: "a1", role: "ADMIN" }, "c1"), "admin reaches any site");
assert.ok(canAccessSite({ uid: "a1", role: "ADMIN" }, null), "admin reaches unowned site");
assert.ok(canAccessSite(client, "c1"), "owner reaches own site");
assert.ok(!canAccessSite(client, "c2"), "client blocked from another client's site");
assert.ok(!canAccessSite(client, null), "client blocked from unowned site");

assert.equal(credentialsError("a@b.co", "12345678"), null, "8 chars is enough");
assert.equal(credentialsError("a@b.co", "1234567"), "length");
assert.equal(credentialsError("not-an-email", "12345678"), "invalid");
assert.equal(credentialsError("a b@c.co", "12345678"), "invalid", "no spaces");
assert.equal(credentialsError("", ""), "invalid", "email checked first");
console.log("auth tests passed");
