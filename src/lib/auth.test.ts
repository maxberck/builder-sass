// Run: npx tsx --conditions=react-server src/lib/auth.test.ts
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";
import { scryptSync } from "node:crypto";
import { adminNeedsMfa, decodeChallenge, decodeDevice, encodeDevice, challengeTtl, encodeChallenge, MFA_COOKIE, authSecretProblem, canAccessSite, isSessionCurrent, credentialsError, passwordError, decodeSession, dummyHash, encodeSession, hashPassword, homePath, needsRehash, safeNext, SESSION_COOKIE, verifyPassword } from "./auth";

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
for (const bad of ["http://evil.com", "javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "evil.com", "https:/evil.com", "%2F%2Fevil.com", decodeURIComponent("%2F%2Fevil.com"), "JaVaScRiPt:alert(1)"]) {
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

assert.equal(credentialsError("a@b.co", "1234567890"), null, "10 chars is enough");
assert.equal(credentialsError("a@b.co", "123456789"), "length");
assert.equal(credentialsError("not-an-email", "1234567890"), "invalid");
assert.equal(credentialsError("a b@c.co", "1234567890"), "invalid", "no spaces");
assert.equal(credentialsError("", ""), "invalid", "email checked first");
assert.equal(credentialsError(`${"a".repeat(250)}@b.co`, "1234567890"), "invalid", "254 characters at most");
// Public signup: the pattern is quadratic on this input, so the length must be refused first (40 000 characters took 3 s).
const emailStart = performance.now();
assert.equal(credentialsError(`a@${".".repeat(40_000)}@`, "1234567890"), "invalid");
assert.ok(performance.now() - emailStart < 500, "oversized e-mail refused without running the pattern");
assert.equal(passwordError("x".repeat(9), "x".repeat(9)), "length");
assert.equal(passwordError("a".repeat(10), "b".repeat(10)), "confirm");
assert.equal(passwordError("a".repeat(10), "a".repeat(10)), null);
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
const entry = async (path: string, c: { session?: string; mfa?: string } = {}) => {
  const cookie = [c.session && `${SESSION_COOKIE}=${c.session}`, c.mfa && `${MFA_COOKIE}=${c.mfa}`].filter(Boolean).join("; ");
  const res = await proxy(new NextRequest(`http://localhost${path}`, { headers: cookie ? { host: "localhost", cookie } : { host: "localhost" } }));
  const loc = res.headers.get("location");
  if (!loc) return null;
  const { pathname, search } = new URL(loc);
  return pathname + search;
};
async function mfa() {
  const ch = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "verify", next: "/admin/clients" }, 0);
  assert.equal(decodeChallenge(ch, 299_000)?.purpose, "verify");
  assert.equal(decodeChallenge(ch, 301_000), null, "verify TTL 300 s");
  const en = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "enroll", next: null }, 0);
  assert.ok(decodeChallenge(en, 899_000));
  assert.equal(decodeChallenge(en, 901_000), null, "enroll TTL 900 s");
  const enNow = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "enroll", next: null }); // the proxy decodes with Date.now()
  assert.equal(decodeSession(ch), null, "a challenge is never a session");
  assert.equal(decodeChallenge(encodeSession({ uid: "u1", role: "ADMIN", mcp: false, sv: 0 })), null, "a session is never a challenge");
  assert.equal(decodeChallenge(undefined), null);
  const em = encodeChallenge({ uid: "u1", sv: 2, nonce: "n", purpose: "email", next: null }, 0);
  assert.equal(challengeTtl("email"), 600);
  assert.equal(decodeChallenge(em, 599_000)?.purpose, "email");
  assert.equal(decodeChallenge(em, 601_000), null, "email TTL 600 s");
  const dv = encodeDevice({ uid: "u1", sv: 2 }, 0);
  assert.deepEqual(decodeDevice(dv, 1000), { uid: "u1", sv: 2, exp: 30 * 86400 });
  assert.ok(decodeDevice(dv, 30 * 86400 * 1000 - 1000));
  assert.equal(decodeDevice(dv, (30 * 86400 + 1) * 1000), null, "device TTL 30 days");
  const [db, ds] = dv.split(".");
  assert.equal(decodeDevice(`${db}.${ds.slice(0, -1)}${ds.endsWith("A") ? "B" : "A"}`, 1000), null, "tampered signature");
  assert.equal(decodeDevice(ch, 1000), null, "a challenge is never a device");
  assert.equal(decodeDevice(encodeSession({ uid: "u1", role: "CLIENT", mcp: false, sv: 0 })), null, "a session is never a device");
  assert.equal(decodeSession(dv, 1000), null, "a device is never a session");
  assert.equal(decodeChallenge(dv, 1000), null, "a device is never a challenge");
  assert.equal(decodeDevice(undefined), null);
  assert.ok(adminNeedsMfa({ role: "ADMIN", totpEnabledAt: null }));
  assert.ok(!adminNeedsMfa({ role: "ADMIN", totpEnabledAt: new Date() }) && !adminNeedsMfa({ role: "CLIENT", totpEnabledAt: null }));
  assert.equal(await entry("/mfa/verify"), "/login");
  assert.equal(await entry("/mfa/setup", { mfa: enNow }), null);
  assert.equal(await entry("/mfa/verify", { mfa: "forged.sig" }), "/login");
  assert.equal(await entry("/mfa", { mfa: enNow }), null);
  assert.equal(await entry("/change-password", { mfa: enNow }), null);
  assert.equal(await entry("/change-password"), "/login");
  assert.equal(await entry("/change-password", { session: encodeSession({ uid: "u1", role: "ADMIN", mcp: true, sv: 0 }) }), null);
  assert.equal(await entry("/admin/sites", { mfa: enNow }), "/login?next=%2Fadmin%2Fsites", "a challenge opens nothing else");
  assert.equal(await entry("/commander?modele=kuro"), "/login?mode=signup&next=%2Fcommander%3Fmodele%3Dkuro", "the order form needs an account (sign-up tab first), then comes back");
  assert.equal(await entry("/commander"), "/login?mode=signup&next=%2Fcommander");
  assert.equal(await entry("/forgot-password"), null, "public without a session");
  assert.equal(await entry("/reset-password?token=t"), null);
  // With a session cookie the proxy reads the DB: those cases live in site-admin.test.ts.
  assert.equal(await entry("/forgot-password", { session: "forged.sig" }), null, "an invalid cookie is no session");
}
async function main() {
  await mfa();
  await passwords();
  assert.equal(await adminEntry("ADMIN"), "/admin/sites");
  assert.equal(await adminEntry("CLIENT"), "/dashboard", "a client never reaches /admin");
  assert.equal(await adminEntry("ADMIN", true), "/change-password");
  assert.equal(await adminEntry(), "/login?next=%2Fadmin");
  console.log("auth tests passed");
}
main();
