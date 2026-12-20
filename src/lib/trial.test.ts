// Run: npx tsx --conditions=react-server --env-file=.env src/lib/trial.test.ts  (real database, temporary users; needs the seeded featured demos)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { FEATURED_DEMO_IDS } from "@/lib/demo";
import { storeMedia } from "@/lib/media-store";
import { setOrderStatus } from "@/lib/order-store";
import { prisma } from "@/lib/prisma";
import { proposalMode, saveProposalPage } from "./proposals";
import { ensureTrial, replaceTrial, trialFor, trialOf } from "./trial";

const run = randomUUID().slice(0, 8);
const userIds: string[] = [];

async function client(restaurantName = "Chez Test") {
  const u = await prisma.user.create({ data: { email: `trial-${run}-${userIds.length}@test.invalid`, passwordHash: "x", role: "CLIENT", restaurantName } });
  userIds.push(u.id);
  return u;
}
const trials = (uid: string) => prisma.site.findMany({ where: { ownerId: uid, isTrial: true }, select: { id: true, name: true, sourceSiteId: true } });

async function main() {
  const u = await client();
  const t = await ensureTrial(u.id);
  assert.ok(t);
  const rows = await trials(u.id);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "Essai — Chez Test");
  assert.equal(rows[0].sourceSiteId, FEATURED_DEMO_IDS[0]);
  assert.equal(await trialOf(t.id), true);
  assert.equal((await ensureTrial(u.id))?.id, t.id, "idempotent");

  const c = await client("Concurrent");
  await Promise.all([ensureTrial(c.id), ensureTrial(c.id)]);
  assert.equal((await trials(c.id)).length, 1, "two concurrent creations make one trial");

  const o = await client("Kuro");
  await prisma.order.create({ data: { userId: o.id, demoId: "demo-resto-kuro", cuisine: "x", clientele: "", ambiance: "", styleWish: "", notes: "", files: [] } });
  await ensureTrial(o.id);
  assert.equal((await trials(o.id))[0].sourceSiteId, "demo-resto-kuro");

  await replaceTrial(u.id, "demo-resto-braise");
  const r = await trials(u.id);
  assert.equal(r.length, 1);
  assert.equal(r[0].sourceSiteId, "demo-resto-braise");
  await replaceTrial(u.id, "demo-hors-des-cinq");
  assert.equal((await trials(u.id))[0].sourceSiteId, FEATURED_DEMO_IDS[0]);

  const [a, b] = await Promise.all([replaceTrial(c.id, "demo-resto-canal"), replaceTrial(c.id, "demo-resto-marais")]);
  assert.ok(a && b);
  assert.equal((await trials(c.id)).length, 1, "two concurrent replacements leave one trial");

  // A failed clone (missing template) rolls back: the existing trial survives.
  const before = (await trials(u.id))[0].id;
  await assert.rejects(trialFor(u.id, `no-such-template-${run}`, true));
  assert.deepEqual((await trials(u.id)).map((x) => x.id), [before]);

  const real = await client("Réel");
  await prisma.site.create({ data: { name: "Vrai", ownerId: real.id } });
  assert.equal(await ensureTrial(real.id), null);
  assert.equal(await replaceTrial(real.id, FEATURED_DEMO_IDS[1]), null);

  const media = await storeMedia({ session: { uid: u.id, role: "CLIENT", mcp: false }, origin: "http://x", host: "x", siteId: t.id, file: null });
  assert.deepEqual(media.body, { ok: false, error: "not-found" });

  // A trial is the client's sandbox: no proposal, no domain, no sharing. The domain and share actions call trialOf()
  // (the shared helper, tested here: the actions need a Next request context) and notFound() on true.
  const [{ id: tid }] = await trials(u.id); // the first trial was replaced above
  const page = await prisma.page.findFirstOrThrow({ where: { siteId: tid } });
  assert.equal(await proposalMode(tid, "ADMIN"), false, "an admin publishes straight on a trial");
  await assert.rejects(saveProposalPage(tid, page.slug, page.puckData as never, u.id), /propriétaire/, "no proposal on a trial");
  const realSite = await prisma.site.findFirstOrThrow({ where: { ownerId: real.id } });
  assert.equal(await trialOf(realSite.id), false, "trialOf is false for a real site");
  assert.equal(await proposalMode(realSite.id, "ADMIN"), true, "a real client site still gets proposals");
  assert.equal(await trialOf(tid), true, "domains and sharing refuse a trial through trialOf");

  // Delivery: only a trial -> refused; with a real site -> delivered and the trial deleted.
  const d = await client("Livraison");
  await ensureTrial(d.id);
  const order = await prisma.order.create({ data: { userId: d.id, status: "IN_PROGRESS", cuisine: "x", clientele: "", ambiance: "", styleWish: "", notes: "", files: [] } });
  assert.deepEqual(await setOrderStatus(order.id, "IN_PROGRESS", "DELIVERED"), { error: "Attribuez d'abord un site à ce client." });
  assert.equal((await trials(d.id)).length, 1);
  await prisma.site.create({ data: { name: "Livré", ownerId: d.id } });
  assert.deepEqual(await setOrderStatus(order.id, "IN_PROGRESS", "DELIVERED"), { value: null });
  assert.equal((await trials(d.id)).length, 0);
  assert.equal((await prisma.order.findUnique({ where: { id: order.id } }))?.status, "DELIVERED");
  console.log("trial.test.ts: OK");
}
main().finally(async () => {
  await prisma.site.deleteMany({ where: { ownerId: { in: userIds } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } }); // orders cascade
  await prisma.$disconnect();
});
