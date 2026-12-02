// Run: npx tsx --conditions=react-server src/lib/auth.test.ts
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";
import { scryptSync } from "node:crypto";
import { authSecretProblem, canAccessSite, isSessionCurrent, credentialsError, decodeSession, dummyHash, encodeSession, hashPassword, homePath, needsRehash, safeNext, SESSION_COOKIE, verifyPassword } from "./auth";

async function passwords() {
  const h = await hashPassword("password");
  assert.match(h, /^scrypt\$14\$8\$5\$[0-9a-f]{32}\$[0-9a-f]{128}$/, "versioned OWASP scrypt (N=2^14, r=8, p=5)");
  assert.ok(await verifyPassword("password", h));
  assert.ok(!(await verifyPassword("Password", h)));
  assert.notEqual(await hashPassword("password"), h, "salt must differ per hash");
  assert.ok(!needsRehash(h));
  for (const bad of ["garbage", "scrypt$", "scrypt$zz$zz", "scrypt$99$8$5$00$00", "scrypt$x$8$5$00$00", ""]) assert.ok(!(await verifyPassword("password", bad)), bad);
  // Rows written before the upgrade (N=2^14, r=8, p=1, no parameters) still log in, then get rehashed.
  const salt = Buffer.from("0123456789abcdef0123456789abcdef", "hex");
  const legacy = `scrypt$${salt.toString("hex")}$${scryptSync("password", salt, 64).toString("hex")}`;
  assert.ok(await verifyPassword("password", legacy));
  assert.ok(!(await verifyPassword("nope", legacy)));
  assert.ok(needsRehash(legacy));
  assert.equal(await dummyHash(), await dummyHash(), "one dummy hash per process");
  assert.ok(!needsRehash(await dummyHash()), "unknown emails cost the same as current hashes");
}

const token = encodeSession({ uid: "u1", role: "ADMIN", mcp: true, sv: 3 });
assert.equal(decodeSession(token)?.uid, "u1");
assert.equal(decodeSession(token)?.sv, 3, "token carries the session version");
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
for (const bad of ["http://evil.com", "javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "evil.com", "https:/evil.com"]) {
  assert.equal(safeNext(bad), null, JSON.stringify(bad));
}
assert.equal(safeNext("/%2F/evil.com"), "/%2F/evil.com", "encoded slash stays a same-origin path");
// Browsers strip tab/CR/LF from URLs, so "/\t/evil.com" would become "//evil.com".
for (const bad of ["/\t/evil.com", "/\n/evil.com", "/\r//evil.com", "/\x00/evil.com", "/\\/evil.com"]) {
  assert.equal(safeNext(bad), null, JSON.stringify(bad));
}
assert.equal(safeNext("/dashboard?x=1"), "/dashboard?x=1");
assert.equal(safeNext(""), null);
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
const s0 = decodeSession(token)!;
assert.ok(isSessionCurrent(s0, { sessionVersion: 3 }), "matching version");
assert.ok(!isSessionCurrent(s0, { sessionVersion: 4 }), "bumped version revokes the cookie");
assert.ok(!isSessionCurrent(s0, null), "deleted user");
const legacy = { uid: "u1", role: "ADMIN", mcp: false, exp: 9e9 } as unknown as typeof s0; // cookie issued before `sv` existed
assert.ok(!isSessionCurrent(legacy, { sessionVersion: 0 }), "pre-sv cookies are rejected");

// Production refuses missing, short or placeholder secrets.
assert.ok(authSecretProblem(undefined));
assert.ok(authSecretProblem("short"));
assert.ok(authSecretProblem("change-me-32-random-bytes-xxxxxxxxxx"), ".env.example placeholder rejected");
assert.ok(authSecretProblem("dev-only-insecure-auth-secret-padding"));
assert.equal(authSecretProblem("q3Zr9f0kL2xV8bN1mC4tY7uP6sA5dE0hJ+wR/iO="), null);

// Landing views: admins on the catalog, clients on their sites. The proxy answers /admin itself (there is no /admin page).
assert.equal(homePath("ADMIN"), "/admin/sites");
assert.equal(homePath("CLIENT"), "/dashboard");
const adminEntry = async (role?: "ADMIN" | "CLIENT", mcp = false) => {
  const headers: Record<string, string> = { host: "localhost" };
  if (role) headers.cookie = `${SESSION_COOKIE}=${encodeSession({ uid: "u1", role, mcp, sv: 0 })}`;
  const loc = (await proxy(new NextRequest("http://localhost/admin", { headers }))).headers.get("location")!;
  const { pathname, search } = new URL(loc);
  return pathname + search;
};
async function main() {
  await passwords();
  assert.equal(await adminEntry("ADMIN"), "/admin/sites");
  assert.equal(await adminEntry("CLIENT"), "/dashboard", "a client never reaches /admin");
  assert.equal(await adminEntry("ADMIN", true), "/change-password");
  assert.equal(await adminEntry(), "/login?next=%2Fadmin");
  console.log("auth tests passed");
}
main();
