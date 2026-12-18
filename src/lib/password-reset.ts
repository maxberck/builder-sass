import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { hashPassword } from "@/lib/auth";
import { appUrl, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { mfaChecks } from "@/lib/rate-limit";

export const RESET_TTL_S = 1800;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Every password change: kills every session cookie and any reset link still in circulation. */
export const passwordChange = async (password: string) => ({
  passwordHash: await hashPassword(password),
  mustChangePassword: false,
  sessionVersion: { increment: 1 },
  resetTokenHash: null,
  resetExpiresAt: null,
});

/** Unknown address: nothing written, nothing sent. A new request overwrites the previous link. */
export async function requestPasswordReset(email: string): Promise<void> {
  const to = email.trim().toLowerCase();
  if (!to) return;
  const token = randomBytes(32).toString("base64url");
  const { count } = await prisma.user.updateMany({
    where: { email: to },
    data: { resetTokenHash: sha(token), resetExpiresAt: new Date(Date.now() + RESET_TTL_S * 1000) },
  });
  if (count !== 1) return;
  const link = appUrl(`/reset-password?token=${token}`);
  const warning = "Il est valable 30 minutes et ne sert qu’une fois. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message : votre mot de passe reste inchangé.";
  await sendMail({
    to,
    subject: "Réinitialiser votre mot de passe",
    text: `Bonjour,\n\nPour choisir un nouveau mot de passe, ouvrez ce lien :\n${link}\n\n${warning}`,
    html: `<p>Bonjour,</p><p>Pour choisir un nouveau mot de passe, ouvrez ce lien :</p><p><a href="${link}">Réinitialiser mon mot de passe</a></p><p>${warning}</p>`,
  });
}

/** Single use: the consuming WHERE re-checks the hash and expiry, so of two concurrent submits only one matches. Never opens a session. */
export async function consumePasswordReset(token: string, password: string): Promise<boolean> {
  if (!token) return false;
  const h = sha(token);
  const row = await prisma.user.findUnique({ where: { resetTokenHash: h }, select: { id: true, role: true, emailVerifiedAt: true } });
  if (!row) return false;
  const { count } = await prisma.user.updateMany({
    where: { resetTokenHash: h, resetExpiresAt: { gt: new Date() } },
    // Receiving the link proves the address.
    data: { ...(await passwordChange(password)), emailVerifiedAt: row.emailVerifiedAt ?? new Date() },
  });
  if (count !== 1) return false;
  // A password holder may have burnt a client's code-step buckets; never an admin's (it would raise the TOTP brute-force ceiling).
  if (row.role === "CLIENT") await prisma.rateLimit.deleteMany({ where: { key: { in: mfaChecks(row.id, null).map(([k]) => k) } } });
  return true;
}
