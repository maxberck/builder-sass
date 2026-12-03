import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { challengeTtl, clearChallengeCookie, getChallenge, safeNext, setChallengeCookie, type Challenge } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateKey } from "@/lib/rate-limit";
import { decryptSecret, encryptSecret, hashBackupCode, matchTotp, mfaKey, newBackupCodes, newTotpSecret } from "@/lib/totp";

/** Server-only: carries the encrypted secret columns, never hand it to a client component. */
export type MfaUser = {
  id: string;
  email: string;
  role: string;
  sessionVersion: number;
  mustChangePassword: boolean;
  totpEnabledAt: Date | null;
  totpSecretEnc: string | null;
  totpPendingEnc: string | null;
};
type Purpose = Challenge["purpose"];

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const select = { id: true, email: true, role: true, sessionVersion: true, mustChangePassword: true, totpEnabledAt: true, totpSecretEnc: true, totpPendingEnc: true } as const;

/** DB half of issueChallenge: stores the nonce hash and, for enrollment, a fresh pending secret. Returns the nonce. */
export async function issueChallengeRow(user: MfaUser, purpose: Purpose) {
  const nonce = randomBytes(32).toString("base64url");
  // Fresh secret on every enroll challenge: a password holder who opened /mfa/setup can't keep the secret the admin later scans.
  const pending = purpose === "enroll" ? { totpPendingEnc: encryptSecret(newTotpSecret(), user.id, mfaKey(process.env)) } : {};
  await prisma.user.update({ where: { id: user.id }, data: { ...pending, mfaChallengeHash: sha(nonce), mfaChallengeExpiresAt: new Date(Date.now() + challengeTtl(purpose) * 1000) } });
  return nonce;
}

/** Server actions only (sets a cookie). */
export async function issueChallenge(user: MfaUser, purpose: Purpose, next: string | null) {
  const nonce = await issueChallengeRow(user, purpose);
  await setChallengeCookie({ uid: user.id, sv: user.sessionVersion, nonce, purpose, next: safeNext(next) });
}

export async function readChallenge(purpose: Purpose): Promise<{ user: MfaUser; challenge: Challenge } | null> {
  const challenge = await getChallenge();
  if (!challenge || challenge.purpose !== purpose) return null;
  const u = await prisma.user.findUnique({ where: { id: challenge.uid }, select: { ...select, mfaChallengeHash: true, mfaChallengeExpiresAt: true } });
  if (!u?.mfaChallengeHash || !u.mfaChallengeExpiresAt || u.mfaChallengeExpiresAt <= new Date()) return null;
  const a = Buffer.from(sha(challenge.nonce));
  const b = Buffer.from(u.mfaChallengeHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (challenge.sv !== u.sessionVersion || u.role !== "ADMIN" || (purpose === "enroll") !== (u.totpEnabledAt === null)) return null;
  return { user: { id: u.id, email: u.email, role: u.role, sessionVersion: u.sessionVersion, mustChangePassword: u.mustChangePassword, totpEnabledAt: u.totpEnabledAt, totpSecretEnc: u.totpSecretEnc, totpPendingEnc: u.totpPendingEnc }, challenge };
}

export function pendingSecret(user: MfaUser) {
  if (!user.totpPendingEnc) throw new Error("No pending MFA secret");
  return decryptSecret(user.totpPendingEnc, user.id, mfaKey(process.env));
}

/** True once per accepted step: a replayed or older code matches no row. */
export async function acceptTotp(uid: string, secretB32: string, code: string, now = Date.now()) {
  const step = matchTotp(secretB32, code, now);
  if (step === null) return false;
  const { count } = await prisma.user.updateMany({
    where: { id: uid, totpEnabledAt: { not: null }, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] },
    data: { totpLastStep: step },
  });
  return count === 1;
}

export async function consumeBackupCode(uid: string, input: string) {
  const h = hashBackupCode(input);
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    UPDATE "User" SET "mfaBackupCodes" = array_remove("mfaBackupCodes", ${h})
    WHERE id = ${uid} AND ${h} = ANY("mfaBackupCodes") RETURNING id`;
  return rows.length === 1;
}

const consumable = (uid: string, nonce: string) => ({ id: uid, mfaChallengeHash: sha(nonce), mfaChallengeExpiresAt: { gt: new Date() } });
const spent = { mfaChallengeHash: null, mfaChallengeExpiresAt: null };

export async function consumeChallenge(uid: string, nonce: string) {
  const { count } = await prisma.user.updateMany({ where: consumable(uid, nonce), data: spent });
  return count === 1;
}

/** One transaction: the challenge is consumed first, so two concurrent confirmations can't both enroll. Codes are returned once, only hashes stored. */
export async function completeEnrollment(user: MfaUser, nonce: string, step: number) {
  if (!user.totpPendingEnc) throw new Error("No pending MFA secret");
  const codes = newBackupCodes();
  const pending = user.totpPendingEnc;
  const sessionVersion = await prisma.$transaction(async (tx) => {
    const { count } = await tx.user.updateMany({ where: { ...consumable(user.id, nonce), totpEnabledAt: null }, data: spent });
    if (count !== 1) return null;
    const u = await tx.user.update({
      where: { id: user.id },
      data: { totpSecretEnc: pending, totpPendingEnc: null, totpEnabledAt: new Date(), totpLastStep: step, mfaBackupCodes: codes.map(hashBackupCode), sessionVersion: { increment: 1 } },
      select: { sessionVersion: true },
    });
    return u.sessionVersion;
  });
  return sessionVersion === null ? null : { codes, sessionVersion };
}

export async function dropChallenge(uid: string) {
  await prisma.user.updateMany({ where: { id: uid }, data: spent });
  await clearChallengeCookie();
}

/** Recovery path for a lost device or a locked 2nd factor (CLI, admins only): clears every MFA column and the uid attempt buckets, revokes sessions. */
export async function resetMfa(email: string) {
  const u = await prisma.user.findFirst({ where: { email: email.trim().toLowerCase(), role: "ADMIN" }, select: { id: true } });
  if (!u) return false;
  // mfa:uid-ip rows are keyed by sha(uid|ip): not enumerable, they expire in 15 min.
  await prisma.$transaction([
    prisma.user.update({
      where: { id: u.id },
      data: { totpSecretEnc: null, totpPendingEnc: null, totpEnabledAt: null, totpLastStep: null, mfaBackupCodes: [], ...spent, sessionVersion: { increment: 1 } },
    }),
    prisma.rateLimit.deleteMany({ where: { key: { in: [rateKey("mfa:uid", u.id), rateKey("mfa:uid-day", u.id)] } } }),
  ]);
  return true;
}
