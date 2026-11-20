// Run: npx tsx src/lib/auth.test.ts
import assert from "node:assert/strict";
import { decodeSession, encodeSession, hashPassword, safeNext, verifyPassword } from "./auth";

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
console.log("auth tests passed");
