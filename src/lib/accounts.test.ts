// Run: npx tsx --conditions=react-server --env-file=.env src/lib/accounts.test.ts  (real database, temporary users and sites)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import { canDemote, createUser, setSiteOwner, updateProfile, updateSiteMeta, updateUser } from "./accounts";
import { loadProposal, rejectProposal, saveProposalPage } from "./proposals";

const run = randomUUID().slice(0, 8);
const mail = (n: string) => `e2e-${run}-${n}@test.invalid`;
const page: Data = {
  root: { props: { title: "x" } as { title: string } },
  content: [{ type: "Navbar", props: { id: "Navbar-initial" } }, { type: "Footer", props: { id: "Footer-initial" } }],
};
const siteIds: string[] = [];
const site = async (ownerId: string | null, isTemplate = false) => {
  const s = await prisma.site.create({ data: { name: `e2e-${run}`, ownerId, isTemplate } });
  siteIds.push(s.id);
  return s;
};
const byEmail = (n: string) => prisma.user.findUniqueOrThrow({ where: { email: mail(n) } });

async function main() {
  // createUser
  assert.deepEqual(await createUser({ email: ` ${mail("admin").toUpperCase()} `, password: "temporaire1", firstName: "Ana", lastName: "Lys", role: "ADMIN" }), { ok: true });
  const admin = await byEmail("admin");
  assert.equal(admin.role, "ADMIN");
  assert.equal(admin.mustChangePassword, true);
  assert.equal(admin.totpEnabledAt, null);
  assert.equal(admin.firstName, "Ana");
  assert.ok("error" in (await createUser({ email: mail("root"), password: "temporaire1", firstName: "", lastName: "", role: "ROOT" })));
  assert.deepEqual(await createUser({ email: mail("admin"), password: "temporaire1", firstName: "", lastName: "", role: "CLIENT" }), { error: "Un compte existe déjà avec cette adresse." });
  assert.ok("error" in (await createUser({ email: mail("bad"), password: "temporaire1", firstName: "<b>", lastName: "", role: "CLIENT" })));
  assert.ok("error" in (await createUser({ email: mail("short"), password: "court", firstName: "", lastName: "", role: "CLIENT" })));
  assert.equal(await prisma.user.count({ where: { email: { in: [mail("root"), mail("bad"), mail("short")] } } }), 0);
  await createUser({ email: mail("lea"), password: "temporaire1", firstName: "Léa", lastName: "Roy", role: "CLIENT" });
  await createUser({ email: mail("max"), password: "temporaire1", firstName: "", lastName: "", role: "CLIENT" });
  const lea = await byEmail("lea"), max = await byEmail("max");
  assert.equal(lea.role, "CLIENT");

  // updateUser: names only keep the sessions
  assert.deepEqual(await updateUser(admin.id, lea.id, { email: lea.email, firstName: "Léa", lastName: "Martin", role: "CLIENT" }), { ok: true });
  let u = await byEmail("lea");
  assert.equal(u.lastName, "Martin");
  assert.equal(u.sessionVersion, lea.sessionVersion);
  // role or email change revokes them
  await prisma.user.update({ where: { id: lea.id }, data: { resetTokenHash: `pending-${lea.id}`, resetExpiresAt: new Date(Date.now() + 60_000) } });
  await updateUser(admin.id, lea.id, { email: mail("lea2"), firstName: "Léa", lastName: "Martin", role: "CLIENT" });
  u = await byEmail("lea2");
  assert.equal(u.sessionVersion, lea.sessionVersion + 1);
  assert.ok(u.resetTokenHash === null && u.resetExpiresAt === null, "an e-mail change kills a pending reset link");
  await updateUser(admin.id, lea.id, { email: mail("lea2"), firstName: "Léa", lastName: "Martin", role: "ADMIN" });
  u = await byEmail("lea2");
  assert.equal(u.role, "ADMIN");
  assert.equal(u.sessionVersion, lea.sessionVersion + 2);
  assert.equal(u.totpEnabledAt, null, "promoted admin must enrol");
  assert.deepEqual(await updateUser(admin.id, max.id, { email: mail("lea2"), firstName: "", lastName: "", role: "CLIENT" }), { error: "Un compte existe déjà avec cette adresse." });
  assert.ok("error" in (await updateUser(admin.id, max.id, { email: mail("max"), firstName: "", lastName: "", role: "SUPER" })));
  assert.ok("error" in (await updateUser(admin.id, "missing", { email: mail("x"), firstName: "", lastName: "", role: "CLIENT" })));

  // demotion clears MFA state
  await prisma.user.update({ where: { id: lea.id }, data: { totpSecretEnc: "v1.x", totpEnabledAt: new Date(), totpLastStep: 5, mfaBackupCodes: ["a"] } });
  assert.deepEqual(await updateUser(admin.id, lea.id, { email: mail("lea2"), firstName: "Léa", lastName: "Martin", role: "CLIENT" }), { ok: true });
  u = await byEmail("lea2");
  assert.deepEqual([u.role, u.totpSecretEnc, u.totpEnabledAt, u.totpLastStep, u.mfaBackupCodes], ["CLIENT", null, null, null, []]);

  // demotion guards
  assert.ok("error" in (await updateUser(admin.id, admin.id, { email: admin.email, firstName: "", lastName: "", role: "CLIENT" })), "not oneself");
  const tpl = await site(admin.id, true);
  const other = await prisma.user.create({ data: { email: mail("other"), passwordHash: "x", role: "ADMIN" } });
  assert.ok("error" in (await updateUser(other.id, admin.id, { email: admin.email, firstName: "", lastName: "", role: "CLIENT" })), "owns a template");
  assert.equal((await byEmail("admin")).role, "ADMIN");
  assert.equal(canDemote(0, false, false), "Impossible de rétrograder le dernier administrateur.");
  assert.equal(canDemote(2, true, false), "Vous ne pouvez pas retirer votre propre rôle d’administrateur.");
  assert.equal(canDemote(2, false, true), "Réattribuez d’abord ses modèles à un autre administrateur.");
  assert.equal(canDemote(2, false, false), null);

  // setSiteOwner: link, move (drops the pending proposal), unlink; templates stay admin-owned
  const s = await site(null);
  assert.deepEqual(await setSiteOwner(s.id, max.id), { ok: true });
  await saveProposalPage(s.id, "/", page, admin.id);
  assert.equal((await loadProposal(s.id))!.status, "PENDING");
  assert.deepEqual(await setSiteOwner(s.id, max.id), { ok: true });
  assert.equal((await loadProposal(s.id))!.status, "PENDING", "same owner: proposal kept");
  await setSiteOwner(s.id, lea.id);
  assert.equal(await loadProposal(s.id), null, "owner change drops pending proposal");
  await saveProposalPage(s.id, "/", page, admin.id);
  await rejectProposal(s.id);
  await setSiteOwner(s.id, null);
  assert.equal((await prisma.site.findUniqueOrThrow({ where: { id: s.id } })).ownerId, null);
  assert.equal((await loadProposal(s.id))!.status, "REJECTED", "decided proposals stay");
  assert.ok("error" in (await setSiteOwner(tpl.id, max.id)), "template -> client refused");
  assert.ok("error" in (await setSiteOwner("missing", max.id)));
  assert.ok("error" in (await setSiteOwner(s.id, "missing")));

  // M3: promoting a client to admin drops the pending proposals of its sites (nobody could decide them any more)
  const promoted = await site(max.id);
  await saveProposalPage(promoted.id, "/", page, admin.id);
  assert.deepEqual(await updateUser(admin.id, max.id, { email: mail("max"), firstName: "", lastName: "", role: "ADMIN" }), { ok: true });
  assert.equal(await loadProposal(promoted.id), null, "promotion drops pending proposals");
  await updateUser(admin.id, max.id, { email: mail("max"), firstName: "", lastName: "", role: "CLIENT" });

  // updateSiteMeta
  assert.deepEqual(await updateSiteMeta(s.id, { name: " Chez Léa ", createdAt: "2021-03-04T05:06" }), { ok: true });
  const meta = await prisma.site.findUniqueOrThrow({ where: { id: s.id } });
  assert.equal(meta.name, "Chez Léa");
  assert.equal(meta.createdAt.getTime(), new Date(2021, 2, 4, 5, 6).getTime());
  assert.ok("error" in (await updateSiteMeta(s.id, { name: "x", createdAt: "2999-01-01T00:00" })));
  assert.ok("error" in (await updateSiteMeta(s.id, { name: "", createdAt: "2021-03-04T05:06" })));
  assert.equal((await prisma.site.findUniqueOrThrow({ where: { id: s.id } })).name, "Chez Léa");

  // updateProfile saves the 7 profile fields and nothing else
  const others = (u: Record<string, unknown>) => Object.fromEntries(Object.entries(u).filter(([k]) => !["updatedAt", "firstName", "lastName", "restaurantName", "companyName", "legalForm", "vatNumber", "phone"].includes(k)));
  const rest = others(await byEmail("max"));
  const profile = { firstName: " Max ", lastName: "Berck", restaurantName: "Chez Max", companyName: "Max SRL", legalForm: "SRL", vatNumber: "be 0123.456.789", phone: "+32 470 12 34 56" };
  assert.deepEqual(await updateProfile(max.id, profile), { ok: true });
  const maxAfter = await byEmail("max");
  assert.deepEqual(
    [maxAfter.firstName, maxAfter.lastName, maxAfter.restaurantName, maxAfter.companyName, maxAfter.legalForm, maxAfter.vatNumber, maxAfter.phone],
    ["Max", "Berck", "Chez Max", "Max SRL", "SRL", "BE0123456789", "+32 470 12 34 56"],
  );
  assert.deepEqual(others(maxAfter), rest);
  assert.ok("error" in (await updateProfile(max.id, { ...profile, firstName: "<x>" })));
  assert.ok("error" in (await updateProfile(max.id, { ...profile, vatNumber: "BE2123456789" })), "invalid BCE");
  assert.equal((await byEmail("max")).vatNumber, "BE0123456789", "refused update changes nothing");

  // an e-mail change makes the new address unverified again
  await prisma.user.update({ where: { id: max.id }, data: { emailVerifiedAt: new Date() } });
  await updateUser(admin.id, max.id, { email: mail("max"), firstName: "Max", lastName: "Berck", role: "CLIENT" });
  assert.ok((await byEmail("max")).emailVerifiedAt, "same e-mail keeps the verification");
  await updateUser(admin.id, max.id, { email: mail("max2"), firstName: "Max", lastName: "Berck", role: "CLIENT" });
  assert.equal((await byEmail("max2")).emailVerifiedAt, null);
  console.log("accounts: ok");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.site.deleteMany({ where: { id: { in: siteIds } } });
    await prisma.user.deleteMany({ where: { email: { startsWith: `e2e-${run}-` } } });
    await prisma.$disconnect();
  });
