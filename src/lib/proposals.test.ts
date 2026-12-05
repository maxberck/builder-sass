// Run: npx tsx --conditions=react-server --env-file=.env src/lib/proposals.test.ts  (real database, temporary users and sites)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import {
  acceptProposal, discardProposal, loadProposal, pageHash, proposalMode, rejectProposal, saveProposalPage,
} from "./proposals";

const run = randomUUID().slice(0, 8);
const data = (slug: string, title: string): Data => ({
  root: { props: { title } as { title: string } },
  content: [
    { type: "Navbar", props: { id: `${slug}-nav`, brand: title } },
    { type: "Footer", props: { id: `${slug}-foot`, brand: title } },
  ],
});
// A page with no row yet compares to BLANK_PAGE (Navbar-initial / Footer-initial).
const blank = (title: string): Data => ({
  root: { props: { title } as { title: string } },
  content: [{ type: "Navbar", props: { id: "Navbar-initial" } }, { type: "Footer", props: { id: "Footer-initial" } }],
});
const json = (d: Data) => JSON.parse(JSON.stringify(d));
const pages = (siteId: string) => prisma.page.findMany({ where: { siteId }, orderBy: { slug: "asc" } });
const userIds: string[] = [], siteIds: string[] = [];
/** The proposal version the client last saw (0 when there is none). */
const seen = async (siteId: string) => (await loadProposal(siteId))?.updatedAt.getTime() ?? 0;

async function user(role: "ADMIN" | "CLIENT") {
  const u = await prisma.user.create({ data: { email: `e2e-${run}-${userIds.length}@test.invalid`, passwordHash: "x", role } });
  userIds.push(u.id);
  return u;
}
async function site(ownerId: string | null, extra: { isTemplate?: boolean } = {}) {
  const s = await prisma.site.create({
    data: {
      name: `e2e-${run}`, ownerId, ...extra,
      domains: { create: { domain: `e2e-${run}-${siteIds.length}.test` } },
      pages: { create: ["/", "/carte"].map((slug) => ({ slug, title: slug, published: true, puckData: json(data(slug, `live ${slug}`)) })) },
    },
  });
  siteIds.push(s.id);
  return s;
}

async function main() {
  const admin = await user("ADMIN"), client = await user("CLIENT");
  const s = await site(client.id);

  // proposalMode: only an admin on a client-owned site.
  assert.equal(await proposalMode(s.id, "ADMIN"), true);
  assert.equal(await proposalMode(s.id, "CLIENT"), false);
  assert.equal(await proposalMode((await site(null)).id, "ADMIN"), false, "unowned site");
  assert.equal(await proposalMode((await site(admin.id, { isTemplate: true })).id, "ADMIN"), false, "template");
  assert.equal(await proposalMode((await site(admin.id)).id, "ADMIN"), false, "admin-owned site");
  assert.equal(await proposalMode("missing", "ADMIN"), false);

  assert.equal(pageHash(undefined), "");
  assert.equal(pageHash(null), "");
  assert.match(pageHash({ a: 1 }), /^[0-9a-f]{64}$/);

  // admin save leaves Page untouched
  const before = await pages(s.id);
  await saveProposalPage(s.id, "/", data("/", "proposé /"), admin.id);
  await saveProposalPage(s.id, "/carte", data("/carte", "proposé carte"), admin.id);
  assert.deepEqual(await pages(s.id), before, "Page rows unchanged by a proposal");
  let p = await loadProposal(s.id);
  assert.equal(p?.status, "PENDING");
  assert.deepEqual(Object.keys(p!.pages).sort(), ["/", "/carte"]);
  assert.deepEqual(p!.stale, []);
  assert.equal(p!.authorName, admin.email);
  assert.equal((p!.pages["/"].data.root.props as { title: string }).title, "proposé /");

  // base kept on resave: a live change in between stays visible
  await prisma.page.update({ where: { siteId_slug: { siteId: s.id, slug: "/" } }, data: { puckData: json(data("/", "client a publié")) } });
  await saveProposalPage(s.id, "/", data("/", "proposé / bis"), admin.id);
  p = await loadProposal(s.id);
  assert.deepEqual(p!.stale, ["/"]);

  // refused payloads write nothing
  const s2 = await site(client.id);
  const hostile = data("/", "x");
  (hostile.content[0].props as Record<string, unknown>).href = "javascript:alert(1)";
  await assert.rejects(saveProposalPage(s2.id, "/", hostile, admin.id));
  const moved = data("/", "x");
  moved.content.reverse();
  await assert.rejects(saveProposalPage(s2.id, "/", moved, admin.id), /verrouillée/);
  const leaf = data("/", "x");
  leaf.content.splice(1, 0, { type: "Prose", props: { id: "inj" } } as never);
  await assert.rejects(saveProposalPage(s2.id, "/", leaf, admin.id), /racine|inconnu/, "leaf at root");
  await assert.rejects(saveProposalPage(s2.id, "/../x", data("/", "x"), admin.id));
  assert.equal(await prisma.siteProposal.count({ where: { siteId: s2.id } }), 0);
  assert.equal(await loadProposal(s2.id), null);

  // ---- decisions ----
  // accept without pending
  assert.deepEqual(await acceptProposal(s2.id, await seen(s2.id)), { ok: false, reason: "none" });
  assert.equal(await rejectProposal(s2.id), false);

  // stale accept writes nothing (s: "/" was published by the client after the proposal)
  const staleBefore = await pages(s.id);
  assert.deepEqual(await acceptProposal(s.id, await seen(s.id)), { ok: false, reason: "stale" });
  assert.deepEqual(await pages(s.id), staleBefore, "stale accept writes nothing");
  assert.equal((await loadProposal(s.id))!.status, "PENDING");

  // reject keeps site intact
  assert.equal(await rejectProposal(s.id), true);
  assert.deepEqual(await pages(s.id), staleBefore, "reject writes no Page");
  p = await loadProposal(s.id);
  assert.equal(p!.status, "REJECTED");
  assert.ok(p!.decidedAt instanceof Date);
  assert.equal(await rejectProposal(s.id), false, "already decided");
  assert.deepEqual(await acceptProposal(s.id, await seen(s.id)), { ok: false, reason: "none" }, "decided proposals are closed");

  // save after decision restarts from an empty proposal, with a fresh base
  await saveProposalPage(s.id, "/carte", data("/carte", "nouvelle carte"), admin.id);
  p = await loadProposal(s.id);
  assert.equal(p!.status, "PENDING");
  assert.equal(p!.decidedAt, null);
  assert.deepEqual(Object.keys(p!.pages), ["/carte"]);
  assert.deepEqual(p!.stale, []);

  // accept applies every page, published
  await saveProposalPage(s.id, "/", data("/", "nouvel accueil"), admin.id);
  const domain = (await prisma.customDomain.findFirstOrThrow({ where: { siteId: s.id } })).domain;
  assert.deepEqual(await acceptProposal(s.id, await seen(s.id)), { ok: true, domains: [domain], slugs: ["/", "/carte"] });
  const after = await pages(s.id);
  assert.deepEqual(after.map((r) => [r.slug, (r.puckData as unknown as Data).root.props!.title, r.published]), [["/", "nouvel accueil", true], ["/carte", "nouvelle carte", true]]);
  p = await loadProposal(s.id);
  assert.equal(p!.status, "ACCEPTED");
  assert.ok(p!.decidedAt instanceof Date);

  // new page proposal: base "" holds only while the page still does not exist
  await saveProposalPage(s2.id, "/nouveau", blank("neuve"), admin.id);
  assert.equal((await loadProposal(s2.id))!.pages["/nouveau"].base, "");
  assert.deepEqual((await acceptProposal(s2.id, await seen(s2.id))).ok, true);
  assert.equal((await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: s2.id, slug: "/nouveau" } } })).published, true);
  await saveProposalPage(s2.id, "/autre", blank("autre"), admin.id);
  await prisma.page.create({ data: { siteId: s2.id, slug: "/autre", title: "autre", published: true, puckData: json(blank("client")) } });
  assert.deepEqual(await acceptProposal(s2.id, await seen(s2.id)), { ok: false, reason: "stale" }, "page created live since the proposal");
  assert.equal((await prisma.page.findUniqueOrThrow({ where: { siteId_slug: { siteId: s2.id, slug: "/autre" } } })).title, "autre");

  // I1: a proposal changed after the client looked at it is not accepted (the client never saw the new version)
  await discardProposal(s2.id); // drop the stale /autre proposal above
  await saveProposalPage(s2.id, "/carte", data("/carte", "vue"), admin.id);
  const looked = await seen(s2.id);
  await saveProposalPage(s2.id, "/carte", data("/carte", "changée après coup"), admin.id);
  const beforeChanged = await pages(s2.id);
  assert.deepEqual(await acceptProposal(s2.id, looked), { ok: false, reason: "changed" });
  assert.deepEqual(await pages(s2.id), beforeChanged, "changed proposal: nothing written");
  assert.equal((await acceptProposal(s2.id, await seen(s2.id))).ok, true, "accepted once seen");

  // M2: a proposal is only ever written for a client-owned site (owner re-checked under the lock)
  const adminSite = await site(admin.id);
  await assert.rejects(saveProposalPage(adminSite.id, "/", data("/", "x"), admin.id), /propriétaire/);
  assert.equal(await loadProposal(adminSite.id), null);

  // discard removes the row
  await discardProposal(s2.id);
  assert.equal(await loadProposal(s2.id), null);
  console.log("proposals: ok");
}

main()
  .finally(async () => {
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
