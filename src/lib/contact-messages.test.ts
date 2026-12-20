// Run: npx tsx --conditions=react-server --env-file=.env src/lib/contact-messages.test.ts  (hits the real database, temporary sites + domains)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { contactChecks, NOTIFY_PER_DAY, notifyChecks } from "./rate-limit";
import { listContactMessages, submitContact } from "./contact-messages";

const siteIds: string[] = [];
const rateKeys: string[] = [];

async function tmpSite(verified = true, domain = `tmp-${randomUUID()}.test`) {
  const site = await prisma.site.create({ data: { name: "tmp contact test", domains: { create: { domain, verified } } } });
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

  // Seeded *.localhost demo domains are dev-only: refused in production like an unknown host (isValidHost).
  const loc = await tmpSite(true, `tmp-${randomUUID()}.localhost`);
  const env = process.env as Record<string, string | undefined>, prevEnv = env.NODE_ENV;
  env.NODE_ENV = "production";
  assert.deepEqual(await submitContact(body(), loc.domain, ip()), { status: 404, body: { ok: false, error: "no-site" } });
  if (prevEnv === undefined) delete env.NODE_ENV; else env.NODE_ENV = prevEnv;

  // Unknown / missing host (e.g. the app domain or editor preview).
  assert.deepEqual(await submitContact(body(), "unknown-host.test", ip()), { status: 404, body: { ok: false, error: "no-site" } });
  assert.deepEqual(await submitContact(body(), null, ip()), { status: 404, body: { ok: false, error: "no-site" } });
  // A domain claimed but not proven by DNS TXT reaches no site.
  const unverified = await tmpSite(false);
  assert.deepEqual(await submitContact(body(), unverified.domain, ip()), { status: 404, body: { ok: false, error: "no-site" } });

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

  // Notification e-mails: capped per site per day, separately from storage. Past the cap the message is stored, nothing is sent.
  const c = await tmpSite();
  const sent: string[] = [];
  const notify = async (siteId: string) => void sent.push(siteId);
  rateKeys.push(notifyChecks(c.siteId)[0][0]);
  await prisma.rateLimit.create({ data: { key: notifyChecks(c.siteId)[0][0], count: NOTIFY_PER_DAY - 1, resetAt: new Date(Date.now() + 3600_000) } });
  for (let i = 0; i < 2; i++) {
    const m = body(), x = ip();
    track(c.siteId, m.email, x);
    assert.deepEqual(await submitContact(m, c.domain, x, notify), { status: 200, body: { ok: true } });
  }
  assert.deepEqual(sent, [c.siteId], "only the send under the cap goes out");
  assert.equal(await prisma.contactMessage.count({ where: { siteId: c.siteId } }), 2, "both messages stored");
  // A failing sender never loses the message nor fails the visitor's submission.
  const d = await tmpSite();
  rateKeys.push(notifyChecks(d.siteId)[0][0]);
  const m = body(), x = ip();
  track(d.siteId, m.email, x);
  assert.equal((await submitContact(m, d.domain, x, async () => { throw new Error("smtp down"); })).status, 200);
  assert.equal(await prisma.contactMessage.count({ where: { siteId: d.siteId } }), 1);
  // The honeypot and throttled submissions never reach the sender.
  const before = sent.length;
  await submitContact(body({ website: "x" }), c.domain, ip(), notify);
  assert.equal(sent.length, before);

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
