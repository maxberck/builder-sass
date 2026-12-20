import "server-only"; // admin-only DB logic; callers (src/app/admin/sites/actions.ts) run requireAdmin() first
import { randomBytes } from "node:crypto";
import { adminNeedsMfa, canAccessSite, credentialsError, hashPassword, isSessionCurrent, type Session } from "@/lib/auth";
import { normalizeTags, PREVIEW_DAYS, PREVIEW_TOKEN_RE } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export type CloneOwner = { kind: "none" } | { kind: "existing"; userId: string } | { kind: "new"; email: string; password: string };
export type CloneResult = { ok: true; siteId: string; clientEmail: string | null } | { ok: false; error: string };

/**
 * New site = copy of `sourceId`'s pages (Puck JSON incl. root theme/motion, navbar, footer) and tags, in one transaction.
 * The source is only read. Domains, contact messages and the preview token are never copied.
 */
export async function cloneSite(
  sourceId: string, name: string, owner: CloneOwner, opts: { trial?: true; tx?: Prisma.TransactionClient } = {},
): Promise<CloneResult> {
  name = name.trim().slice(0, 120);
  if (!name) return { ok: false, error: "Donnez un nom au nouveau site." };
  let email: string | null = null;
  if (owner.kind === "new") {
    email = owner.email.trim().toLowerCase();
    const invalid = credentialsError(email, owner.password);
    if (invalid === "invalid") return { ok: false, error: "Adresse e-mail invalide." };
    if (invalid === "length") return { ok: false, error: "Le mot de passe temporaire doit faire au moins 10 caractères." };
  }
  // Hashed before the transaction: scrypt must not hold a pooled connection open.
  const passwordHash = owner.kind === "new" ? await hashPassword(owner.password) : null;
  try {
    const body = async (tx: Prisma.TransactionClient): Promise<CloneResult> => {
      const source = await tx.site.findUnique({ where: { id: sourceId }, include: { pages: true } });
      if (!source) return { ok: false, error: "Site source introuvable." };
      let ownerId: string | null = null;
      if (owner.kind === "existing") {
        const user = await tx.user.findUnique({ where: { id: owner.userId }, select: { id: true, email: true } });
        if (!user) return { ok: false, error: "Compte client introuvable." };
        ownerId = user.id;
        email = user.email;
      } else if (owner.kind === "new") {
        // Same rules as createUser (src/lib/accounts.ts): CLIENT, temporary password, forced change at first login.
        const user = await tx.user.create({ data: { email: email!, passwordHash: passwordHash!, role: "CLIENT", mustChangePassword: true } });
        ownerId = user.id;
      }
      const site = await tx.site.create({ data: { name, tags: source.tags, sourceSiteId: source.id, ownerId, isTrial: opts.trial === true } });
      await tx.page.createMany({
        data: source.pages.map((p) => ({
          siteId: site.id,
          slug: p.slug,
          title: p.title,
          published: p.published,
          puckData: structuredClone(p.puckData) as Prisma.InputJsonValue,
          delivered: structuredClone(p.puckData) as Prisma.InputJsonValue, // what the client receives (not the template's later edits)
        })),
      });
      return { ok: true, siteId: site.id, clientEmail: email };
    };
    return opts.tx ? await body(opts.tx) : await prisma.$transaction(body); // opts.tx: the caller's transaction (trial.ts holds the user-row lock)
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, error: "Un compte existe déjà avec cette adresse." };
    throw e;
  }
}

export async function setSiteTags(siteId: string, tags: string | string[]) {
  return prisma.site.update({ where: { id: siteId }, data: { tags: normalizeTags(tags) }, select: { tags: true } });
}

/** Replaces any previous token, so regenerating also kills the old link. */
export async function issuePreviewToken(siteId: string, now = new Date()) {
  const previewToken = randomBytes(32).toString("base64url");
  const previewExpiresAt = new Date(now.getTime() + PREVIEW_DAYS * 86400_000);
  await prisma.site.update({ where: { id: siteId }, data: { previewToken, previewExpiresAt } });
  return { previewToken, previewExpiresAt };
}

export async function revokePreviewToken(siteId: string) {
  await prisma.site.update({ where: { id: siteId }, data: { previewToken: null, previewExpiresAt: null } });
}

/** Site + one page for a live token, else null (bad shape, unknown, revoked, expired or missing page). */
export async function findPreviewPage(token: string, slug: string, now = new Date()) {
  if (!PREVIEW_TOKEN_RE.test(token)) return null;
  const site = await prisma.site.findUnique({
    where: { previewToken: token },
    select: { name: true, previewExpiresAt: true, pages: { where: { slug }, select: { title: true, puckData: true } } },
  });
  if (!site || !site.previewExpiresAt || site.previewExpiresAt <= now || !site.pages[0]) return null;
  return { siteName: site.name, page: site.pages[0] };
}

/**
 * Proxy-side 404 check: true when requireSiteAccess() would call notFound() for this cookie (which comes too late for the
 * HTTP status). Not a guard. A stale cookie, a forced password change or an admin without TOTP is false: the page redirects those.
 */
export async function hidesSite(s: Session, siteId: string) {
  const [user, site] = await Promise.all([
    prisma.user.findUnique({ where: { id: s.uid }, select: { role: true, mustChangePassword: true, sessionVersion: true, totpEnabledAt: true } }),
    prisma.site.findUnique({ where: { id: siteId }, select: { ownerId: true } }),
  ]);
  if (!isSessionCurrent(s, user) || user.mustChangePassword || adminNeedsMfa(user)) return false;
  return !site || !canAccessSite({ uid: s.uid, role: user.role === "ADMIN" ? "ADMIN" : "CLIENT" }, site.ownerId);
}

/** Role of a session getCurrentSession() would accept (current sessionVersion, admin enrolled), else null: a revoked cookie must still reach the reset pages. */
export async function liveSessionRole(s: Session) {
  const user = await prisma.user.findUnique({ where: { id: s.uid }, select: { role: true, sessionVersion: true, totpEnabledAt: true } });
  if (!isSessionCurrent(s, user) || adminNeedsMfa(user)) return null;
  return user.role === "ADMIN" ? "ADMIN" : "CLIENT";
}

/** A template must stay admin-owned: a client owner could edit (and so mutate) the demo everyone clones. */
export async function assignableOwner(siteId: string, ownerId: string | null) {
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { isTemplate: true, isTrial: true } });
  if (!site || site.isTrial) return false; // a trial belongs to its client: moving it would give one user two
  if (!ownerId) return true;
  const user = await prisma.user.findUnique({ where: { id: ownerId }, select: { role: true } });
  return !!user && (!site.isTemplate || user.role === "ADMIN");
}
