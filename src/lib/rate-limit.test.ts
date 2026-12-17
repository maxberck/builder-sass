// Run: npx tsx --conditions=react-server --env-file=.env src/lib/rate-limit.test.ts  (hits the real database, random keys)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { allow, clientIp, hit, loginChecks, rateKey } from "./rate-limit";

const k = () => `test:${randomUUID()}`;
const keys: string[] = [];
const fresh = () => (keys.push(k()), keys.at(-1)!);

async function main() {
  const a = fresh();
  assert.deepEqual([await hit(a, 2, 60), await hit(a, 2, 60), await hit(a, 2, 60)], [true, true, false]);

  const b = fresh();
  assert.equal(await hit(b, 1, 1), true);
  assert.equal(await hit(b, 1, 1), false);
  await new Promise((r) => setTimeout(r, 1100));
  assert.equal(await hit(b, 1, 1), true, "window resets after expiry");

  const c = fresh();
  const results = await Promise.all(Array.from({ length: 10 }, () => hit(c, 5, 60)));
  assert.equal(results.filter(Boolean).length, 5, "atomic under concurrency");

  // allow() bumps every counter even when one is already over its limit.
  const d = fresh(), e = fresh();
  await hit(d, 1, 60);
  assert.equal(await allow([[d, 1, 60], [e, 5, 60]]), false);
  assert.equal((await prisma.rateLimit.findUnique({ where: { key: e } }))?.count, 1);

  assert.ok(!rateKey("login:email", "a@b.c").includes("a@b.c"), "values are hashed");
  assert.equal(rateKey("x", "v"), rateKey("x", "v"));
  assert.notEqual(rateKey("x", "v"), rateKey("y", "v"));

  // Last hop = the address our own proxy appended; the hops before it are whatever the client sent (forgeable).
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" })), "1.2.3.4", "forged first hop ignored");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4" })), "1.2.3.4");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, " })), "1.2.3.4", "empty trailing hop skipped");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4", "x-real-ip": "9.9.9.9" })), "1.2.3.4", "x-forwarded-for wins");
  assert.equal(clientIp(new Headers({ "x-real-ip": "5.6.7.8" })), "5.6.7.8");
  assert.equal(clientIp(new Headers()), null, "no shared 'unknown' bucket");

  // Lockout of a known email from one IP must not block the owner on another IP.
  const victim = `${randomUUID()}@example.test`;
  const attackerIp = `203.0.113.${Math.floor(Math.random() * 250)}`;
  const track = (cs: ReturnType<typeof loginChecks>) => (keys.push(...cs.map((c) => c[0])), cs);
  for (let i = 0; i < 10; i++) await allow(track(loginChecks(victim, attackerIp)));
  assert.equal(await allow(track(loginChecks(victim, attackerIp))), false, "attacker IP throttled");
  assert.equal(await allow(track(loginChecks(victim, "198.51.100.7"))), true, "owner on another IP still allowed");
  assert.equal(loginChecks(victim, null).length, 2, "IP-only bucket skipped when the IP is unknown");
  console.log("rate-limit tests passed");
}

// CJS output (no top-level await), so the test body runs inside main().
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } }).catch(() => {});
    await prisma.$disconnect();
  });
