import "server-only"; // callers: admin actions (requireAdmin first) and the profile action (requireUser, own id only)
import { Prisma } from "@/generated/prisma/client";
import { credentialsError, hashPassword } from "@/lib/auth";
import { EMAIL_RE } from "@/lib/contact";
import { cleanName, cleanSiteName, parseCreatedAt, parseProfile, type Profile } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { assignableOwner } from "@/lib/site-admin";

type Result = { ok: true } | { error: string };
type Role = "ADMIN" | "CLIENT";
const DUPLICATE = "Un compte existe déjà avec cette adresse.";
const isRole = (r: string): r is Role => r === "ADMIN" || r === "CLIENT";
const duplicate = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

function names(input: { firstName: string; lastName: string }): { firstName: string; lastName: string } | { error: string } {
  const first = cleanName(input.firstName), last = cleanName(input.lastName);
  if ("error" in first) return first;
  if ("error" in last) return last;
  return { firstName: first.value, lastName: last.value };
}

/** Why an admin may not become a client, else null. `otherEnrolledAdmins` excludes the target. */
export function canDemote(otherEnrolledAdmins: number, isSelf: boolean, ownsTemplate: boolean): string | null {
  if (isSelf) return "Vous ne pouvez pas retirer votre propre rôle d’administrateur.";
  if (otherEnrolledAdmins < 1) return "Impossible de rétrograder le dernier administrateur.";
  if (ownsTemplate) return "Réattribuez d’abord ses modèles à un autre administrateur.";
  return null;
}

/** New account with a temporary password (forced change at first login; an admin also enrols TOTP then). */
export async function createUser(input: { email: string; password: string; firstName: string; lastName: string; role: string }): Promise<Result> {
  const email = input.email.trim().toLowerCase();
  const invalid = credentialsError(email, input.password);
  if (invalid === "invalid") return { error: "Adresse e-mail invalide." };
  if (invalid === "length") return { error: "Le mot de passe temporaire doit faire au moins 10 caractères." };
  if (!isRole(input.role)) return { error: "Rôle invalide." };
  const n = names(input);
  if ("error" in n) return n;
  try {
    await prisma.user.create({ data: { email, ...n, role: input.role, passwordHash: await hashPassword(input.password), mustChangePassword: true } });
    return { ok: true };
  } catch (e) {
    if (duplicate(e)) return { error: DUPLICATE };
    throw e;
  }
}

/** Identity and role. A role or e-mail change revokes every session; a demoted admin loses its MFA state. */
export async function updateUser(actorId: string, userId: string, input: { email: string; firstName: string; lastName: string; role: string }): Promise<Result> {
  const email = input.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Adresse e-mail invalide." };
  if (!isRole(input.role)) return { error: "Rôle invalide." };
  const n = names(input);
  if ("error" in n) return n;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, role: true } });
  if (!user) return { error: "Compte introuvable." };

  const demoted = user.role === "ADMIN" && input.role === "CLIENT";
  if (demoted) {
    const [others, templates] = await Promise.all([
      prisma.user.count({ where: { role: "ADMIN", totpEnabledAt: { not: null }, id: { not: userId } } }),
      prisma.site.count({ where: { ownerId: userId, isTemplate: true } }),
    ]);
    const refused = canDemote(others, actorId === userId, templates > 0);
    if (refused) return { error: refused };
  }
  const revoke = user.role !== input.role || user.email !== email;
  const mfaReset = { totpSecretEnc: null, totpPendingEnc: null, totpEnabledAt: null, totpLastStep: null, mfaBackupCodes: [], mfaChallengeHash: null, mfaChallengeExpiresAt: null };
  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { email, ...n, role: input.role, ...(user.email !== email && { emailVerifiedAt: null, resetTokenHash: null, resetExpiresAt: null }), ...(revoke && { sessionVersion: { increment: 1 } }), ...(demoted && mfaReset) },
      });
      // A promoted client's sites become admin-owned: their pending proposals would have no one left to decide them.
      if (user.role === "CLIENT" && input.role === "ADMIN") await tx.siteProposal.deleteMany({ where: { status: "PENDING", site: { ownerId: userId } } });
    });
    return { ok: true };
  } catch (e) {
    if (duplicate(e)) return { error: DUPLICATE };
    throw e;
  }
}

/** Links (ownerId) or unlinks (null) a site. A new owner never inherits a proposal made for the previous one. */
export async function setSiteOwner(siteId: string, ownerId: string | null): Promise<Result> {
  // Unknown site or user, or a client on a template (would let them edit the demo every clone starts from).
  if (!(await assignableOwner(siteId, ownerId))) return { error: "Ce site ne peut pas être attribué à ce compte." };
  await prisma.$transaction(async (tx) => {
    const site = await tx.site.findUniqueOrThrow({ where: { id: siteId }, select: { ownerId: true } });
    if (site.ownerId === ownerId) return;
    await tx.site.update({ where: { id: siteId }, data: { ownerId } });
    await tx.siteProposal.deleteMany({ where: { siteId, status: "PENDING" } });
  });
  return { ok: true };
}

export async function updateSiteMeta(siteId: string, input: { name: string; createdAt: string }): Promise<Result> {
  const name = cleanSiteName(input.name), createdAt = parseCreatedAt(input.createdAt);
  if ("error" in name) return name;
  if ("error" in createdAt) return createdAt;
  const { count } = await prisma.site.updateMany({ where: { id: siteId }, data: { name: name.value, createdAt: createdAt.value } });
  return count ? { ok: true } : { error: "Site introuvable." };
}

/** The signed-in user's own profile (the caller passes session.uid, never an id from the form). */
export async function updateProfile(userId: string, profile: Profile): Promise<Result> {
  const p = parseProfile(profile);
  if ("error" in p) return p;
  await prisma.user.update({ where: { id: userId }, data: p.value });
  return { ok: true };
}
