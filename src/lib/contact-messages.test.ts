// Run: npx tsx --conditions=react-server --env-file=.env src/lib/contact-messages.test.ts  (hits the real database, temporary sites + domains)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { contactChecks } from "./rate-limit";
import { listContactMessages, submitContact } from "./contact-messages";

const siteIds: string[] = [];
const rateKeys: string[] = [];

async function tmpSite() {
  const domain = `tmp-${randomUUID()}.test`;
  const site = await prisma.site.create({ data: { name: "tmp contact test", domains: { create: { domain } } } });
  siteIds.push(site.id);
  return { siteId: site.id, domain };
}

const body = (over: Record<string, unknown> = {}) => ({
  name: "Jeanne",
  email: `${randomUUID()}@example.test`,
  message: "Bonjour",
  sourcePath: "/contact",
  ...over,
});
// Random IP per call keeps the IP bucket out of tests that aren't about it.
const ip = () => `198.51.100.${Math.floor(Math.random() * 250)}`;
const track = (siteId: string, email: string, i: string | null) => rateKeys.push(...contactChecks(siteId, email, i).map((c) => c[0]));

async function main() {
  const a = await tmpSite();
  const b = await tmpSite();

  // Host is cleaned (case + port) before matching CustomDomain.domain.
  const ok = body();
  const ipA = ip();
  track(a.siteId, ok.email, ipA);
  assert.deepEqual(await submitContact(ok, `${a.domain.toUpperCase()}:3000`, ipA), { status: 200, body: { ok: true } });
  const rows = await prisma.contactMessage.findMany({ where: { siteId: a.siteId } });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].senderEmail, ok.email);
  assert.equal(rows[0].sourcePath, "/contact");

  // Honeypot: synthetic success, nothing stored, no rate bucket consumed.
  const bot = body({ website: "http://spam.example" });
  assert.deepEqual(await submitContact(bot, a.domain, ip()), { status: 200, body: { ok: true } });
  assert.equal(await prisma.contactMessage.count({ where: { siteId: a.siteId } }), 1);
  assert.equal(await prisma.rateLimit.count({ where: { key: contactChecks(a.siteId, bot.email, null)[0][0] } }), 0);

  // Unknown / missing host (e.g. the app domain or editor preview).
  assert.deepEqual(await submitContact(body(), "unknown-host.test", ip()), { status: 404, body: { ok: false, error: "no-site" } });
  assert.deepEqual(await submitContact(body(), null, ip()), { status: 404, body: { ok: false, error: "no-site" } });

  // Invalid body.
  assert.deepEqual(await submitContact(body({ email: "nope" }), a.domain, ip()), { status: 400, body: { ok: false, error: "invalid" } });
  assert.deepEqual(await submitContact(null, a.domain, ip()), { status: 400, body: { ok: false, error: "invalid" } });

  // Per (site, email): 3 per hour, the 4th is throttled even from another IP.
  const spam = body();
  for (let i = 0; i < 3; i++) {
    const x = ip();
    track(b.siteId, spam.email, x);
    assert.equal((await submitContact(spam, b.domain, x)).status, 200);
  }
  const last = ip();
  track(b.siteId, spam.email, last);
  assert.deepEqual(await submitContact(spam, b.domain, last), { status: 429, body: { ok: false, error: "rate" } });

  // Per IP: 5 per 10 min across emails.
  const flood = ip();
  for (let i = 0; i < 5; i++) {
    const m = body();
    track(a.siteId, m.email, flood);
    assert.equal((await submitContact(m, a.domain, flood)).status, 200);
  }
  const m6 = body();
  track(a.siteId, m6.email, flood);
  assert.equal((await submitContact(m6, a.domain, flood)).status, 429);
  assert.equal(contactChecks(a.siteId, "x@y.be", null).length, 2, "IP bucket skipped when IP is unknown");

  // Listing is scoped to one site, newest first.
  const listA = await listContactMessages(a.siteId);
  const listB = await listContactMessages(b.siteId);
  assert.equal(listA.length, 6);
  assert.equal(listB.length, 3);
  assert.ok(listA.every((r) => r.siteId === a.siteId));
  assert.ok(listB.every((r) => r.siteId === b.siteId));
  for (let i = 1; i < listA.length; i++) assert.ok(listA[i - 1].createdAt >= listA[i].createdAt, "newest first");

  // Deleting a site cascades to its messages.
  await prisma.site.delete({ where: { id: b.siteId } });
  assert.equal(await prisma.contactMessage.count({ where: { siteId: b.siteId } }), 0);

  console.log("contact-messages tests passed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } }).catch(() => {});
    rateKeys.push(...siteIds.map((id) => contactChecks(id, "", null)[1][0]));
    await prisma.rateLimit.deleteMany({ where: { key: { in: rateKeys } } }).catch(() => {});
    await prisma.$disconnect();
  });
