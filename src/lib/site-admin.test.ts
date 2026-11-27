// Run: npx tsx --conditions=react-server --env-file=.env src/lib/site-admin.test.ts  (hits the real database, temporary sites + users)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";
import { canAccessSite } from "./auth";
import { prisma } from "./prisma";
import { assignableOwner, cloneSite, findPreviewPage, issuePreviewToken, revokePreviewToken, setSiteTags } from "./site-admin";

const userIds: string[] = [];
const tmpEmail = () => `tmp-${randomUUID()}@example.test`;

/** Everything a clone could conceivably touch on its source, timestamps included. */
const snapshot = (id: string) =>
  prisma.site.findUniqueOrThrow({ where: { id }, include: { pages: { orderBy: { slug: "asc" } }, domains: true, messages: true } }).then((s) => JSON.stringify(s));

async function main() {
  const admin = await prisma.user.create({ data: { email: tmpEmail(), passwordHash: "x", role: "ADMIN", mustChangePassword: false } });
  const client = await prisma.user.create({ data: { email: tmpEmail(), passwordHash: "x", role: "CLIENT", mustChangePassword: false } });
  userIds.push(admin.id, client.id);

  const home = { root: { props: { title: "Accueil", theme: "izakaya", motion: "dramatic" } }, content: [{ type: "Navbar", props: { id: "n-0", links: [{ label: "Carte", href: "/carte" }] } }] };
  const source = await prisma.site.create({
    data: {
      name: "tmp template",
      isTemplate: true,
      tags: ["Asiatique", "Sombre"],
      ownerId: admin.id,
      domains: { create: { domain: `tmp-${randomUUID()}.test` } },
      pages: { create: [{ slug: "/", title: "Accueil", puckData: home, published: true }, { slug: "/carte", title: "Carte", puckData: { root: { props: {} }, content: [] }, published: true }] },
      messages: { create: { senderName: "x", senderEmail: "x@example.test", message: "x", sourcePath: "/" } },
    },
  });
  const sourceToken = (await issuePreviewToken(source.id)).previewToken;
  const before = await snapshot(source.id);

  try {
    // Unassigned clone: pages, Puck JSON and tags copied; domains, messages and preview token are not.
    const a = await cloneSite(source.id, "  Chez Léa  ", { kind: "none" });
    assert.ok(a.ok);
    const clone = await prisma.site.findUniqueOrThrow({ where: { id: a.siteId }, include: { pages: { orderBy: { slug: "asc" } }, domains: true, messages: true } });
    assert.equal(clone.name, "Chez Léa");
    assert.deepEqual(clone.tags, ["Asiatique", "Sombre"]);
    assert.equal(clone.sourceSiteId, source.id);
    assert.equal(clone.isTemplate, false);
    assert.equal(clone.ownerId, null);
    assert.equal(clone.previewToken, null);
    assert.deepEqual([clone.domains.length, clone.messages.length], [0, 0]);
    assert.deepEqual(clone.pages.map((p) => [p.slug, p.title, p.published, p.puckData]), [["/", "Accueil", true, home], ["/carte", "Carte", true, { root: { props: {} }, content: [] }]]);

    // Mutating the clone in every way the admin UI can leaves the source byte-identical.
    await prisma.page.update({ where: { siteId_slug: { siteId: clone.id, slug: "/" } }, data: { puckData: { root: { props: { title: "changé" } }, content: [] } } });
    assert.deepEqual(await setSiteTags(clone.id, "Bistrot, bistrot , Végétarien"), { tags: ["Bistrot", "Végétarien"] });
    await issuePreviewToken(clone.id);
    await prisma.site.update({ where: { id: clone.id }, data: { ownerId: client.id } });
    await prisma.site.delete({ where: { id: clone.id } });
    assert.equal(await snapshot(source.id), before, "source untouched after editing, re-tagging and deleting its clone");

    // Clone for an existing client: only that client reaches it, never the template.
    const b = await cloneSite(source.id, "Copie client", { kind: "existing", userId: client.id });
    assert.ok(b.ok && b.clientEmail === client.email);
    const owned = await prisma.site.findUniqueOrThrow({ where: { id: b.siteId } });
    const session = { uid: client.id, role: "CLIENT" } as const;
    assert.ok(canAccessSite(session, owned.ownerId), "client edits its clone");
    assert.ok(!canAccessSite(session, source.ownerId), "client never reaches the template");
    assert.ok(!canAccessSite({ uid: randomUUID(), role: "CLIENT" }, owned.ownerId), "other clients don't reach it");
    assert.deepEqual(await cloneSite(source.id, "x", { kind: "existing", userId: "missing" }), { ok: false, error: "Compte client introuvable." });

    // New client account: CLIENT, forced password change.
    const email = tmpEmail().toUpperCase();
    const c = await cloneSite(source.id, "Nouveau client", { kind: "new", email, password: "temporaire1" });
    assert.ok(c.ok);
    const created = await prisma.user.findUniqueOrThrow({ where: { email: email.toLowerCase() } });
    userIds.push(created.id);
    assert.deepEqual([created.role, created.mustChangePassword], ["CLIENT", true]);
    assert.equal((await prisma.site.findUniqueOrThrow({ where: { id: c.siteId } })).ownerId, created.id);

    // Atomic: a taken e-mail leaves no site behind; bad input never reaches the DB.
    const clones = () => prisma.site.count({ where: { sourceSiteId: source.id } });
    const n = await clones();
    assert.deepEqual(await cloneSite(source.id, "Doublon", { kind: "new", email: client.email, password: "temporaire1" }), { ok: false, error: "Un compte existe déjà avec cette adresse." });
    assert.equal(await clones(), n, "no orphan site when the client insert fails");
    assert.equal((await cloneSite(source.id, "x", { kind: "new", email: "nope", password: "temporaire1" })).ok, false);
    assert.equal((await cloneSite(source.id, "x", { kind: "new", email: tmpEmail(), password: "short" })).ok, false);
    assert.equal((await cloneSite(source.id, "   ", { kind: "none" })).ok, false);
    assert.equal((await cloneSite("missing", "x", { kind: "none" })).ok, false);
    assert.equal(await clones(), n);

    // Templates stay admin-owned; clones can go to clients.
    assert.equal(await assignableOwner(source.id, client.id), false, "no client on a template");
    assert.equal(await assignableOwner(source.id, admin.id), true);
    assert.equal(await assignableOwner(source.id, null), true);
    assert.equal(await assignableOwner(b.siteId, client.id), true);
    assert.equal(await assignableOwner(b.siteId, "missing"), false);
    assert.equal(await assignableOwner("missing", null), false);

    // Preview tokens: any page of the site, 404 on junk, unknown slug, expiry, regeneration and revocation.
    const found = await findPreviewPage(sourceToken, "/");
    assert.equal(found?.siteName, "tmp template");
    assert.deepEqual(found?.page.puckData, home);
    assert.equal((await findPreviewPage(sourceToken, "/carte"))?.page.title, "Carte");
    assert.equal(await findPreviewPage(sourceToken, "/nope"), null);
    assert.equal(await findPreviewPage(sourceToken, "/", new Date(Date.now() + 31 * 86400_000)), null, "expired after 30 days");
    assert.equal(await findPreviewPage("x".repeat(43), "/"), null);
    assert.equal(await findPreviewPage(`${sourceToken}'`, "/"), null);
    const fresh = (await issuePreviewToken(source.id)).previewToken;
    assert.notEqual(fresh, sourceToken);
    assert.equal(await findPreviewPage(sourceToken, "/"), null, "regenerating kills the old link");
    assert.ok(await findPreviewPage(fresh, "/"));
    // The proxy must answer misses itself: under cacheComponents the page flushes a 200 shell before its notFound().
    const passes = async (path: string) => !(await proxy(new NextRequest(`http://localhost${path}`, { headers: { host: "localhost" } }))).headers.get("x-middleware-rewrite");
    assert.ok(await passes(`/preview/${fresh}`));
    assert.ok(await passes(`/preview/${fresh}/carte`));
    assert.equal(await passes(`/preview/${fresh}/nope`), false, "unknown page");
    assert.equal(await passes("/preview/invalid-token-does-not-exist"), false, "made-up token");
    assert.equal(await passes(`/preview/${sourceToken}`), false, "regenerated token");
    await prisma.site.update({ where: { id: source.id }, data: { previewExpiresAt: new Date(Date.now() - 1000) } });
    assert.equal(await passes(`/preview/${fresh}`), false, "expired token");
    await revokePreviewToken(source.id);
    assert.equal(await passes(`/preview/${fresh}`), false, "revoked token");
    assert.ok(await passes("/demos"), "other routes untouched");
    assert.equal(await findPreviewPage(fresh, "/"), null, "revoked");
  } finally {
    await prisma.site.deleteMany({ where: { OR: [{ id: source.id }, { sourceSiteId: source.id }] } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
  console.log("site-admin ok");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
