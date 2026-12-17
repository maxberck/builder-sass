// Annotated fixture for `semgrep --test .semgrep/` (excluded from scans by .semgrepignore). Not compiled (outside src/).
"use server";
declare const prisma: any, requireAdmin: any, requireSiteAccess: any, getCurrentSession: any, getSession: any, OVERPASS_URL: string, input: string;

// ruleid: prisma-raw-unsafe
prisma.$queryRawUnsafe(`SELECT * FROM "User" WHERE email = '${input}'`);
// ok: prisma-raw-unsafe
prisma.$queryRaw`SELECT 1 WHERE ${input} = ${input}`;

// ruleid: dangerously-set-inner-html
const a = <div dangerouslySetInnerHTML={{ __html: input }} />;
// ok: dangerously-set-inner-html
const b = <div>{input}</div>;

// ruleid: server-action-guard-first
export async function unguarded(siteId: string) {
  await prisma.site.delete({ where: { id: siteId } });
}
// ruleid: server-action-guard-first
export async function guardTooLate(siteId: string) {
  await prisma.site.delete({ where: { id: siteId } });
  await requireSiteAccess(siteId);
}
// ok: server-action-guard-first
export async function guarded(siteId: string) {
  await requireSiteAccess(siteId);
  await prisma.site.delete({ where: { id: siteId } });
}
// ok: server-action-guard-first
export async function guardedSession() {
  const session = await getCurrentSession();
  return session;
}
// ok: server-action-guard-first
export async function guardedAdmin(id: string) {
  await requireAdmin();
  return id;
}

// ok: server-action-guard-first
export async function guardedMfa(code: string) {
  const { user, challenge } = await requireMfaChallenge("verify");
  return [user, challenge, code];
}
// ruleid: server-action-guard-first
export async function mfaTooLate(id: string) {
  await prisma.user.delete({ where: { id } });
  await requireMfaChallenge("verify");
}

// ruleid: direct-get-session
const s = getSession();

// ruleid: server-fetch-dynamic-url
fetch(input, { method: "GET" });
// ok: server-fetch-dynamic-url
fetch(OVERPASS_URL, { method: "POST" });
// ok: server-fetch-dynamic-url
fetch("https://overpass-api.de/api/interpreter");

// ruleid: site-child-write-by-id
await prisma.page.update({ where: { id: page.id }, data: { published: true } });
// ruleid: site-child-write-by-id
await tx.customDomain.deleteMany({ where: { id: domainId } });
// ok: site-child-write-by-id
await prisma.customDomain.deleteMany({ where: { id: domainId, siteId } });
// ok: site-child-write-by-id
await prisma.page.update({ where: { siteId_slug: { siteId, slug } }, data: { published: true } });
// ok: site-child-write-by-id
await prisma.lead.update({ where: { id }, data: { status } });
