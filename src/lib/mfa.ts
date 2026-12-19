import "server-only"; // build fails if a client component imports this module (boundaries.test.ts)
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { challengeTtl, clearChallengeCookie, getChallenge, safeNext, setChallengeCookie, type Challenge } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { appUrl, sendMail } from "@/lib/mail";
import { emailCodeKey, hit, rateKey } from "@/lib/rate-limit";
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

/** DB half of issueChallenge: stores the nonce hash and, for enrollment, a fresh pending secret (plus `extra(nonce)` in the same update). Returns the nonce. */
export async function issueChallengeRow(user: MfaUser, purpose: Purpose, extra: (nonce: string) => Prisma.UserUpdateInput = () => ({})) {
  const nonce = randomBytes(32).toString("base64url");
  // Fresh secret on every enroll challenge: a password holder who opened /mfa/setup can't keep the secret the admin later scans.
  const pending = purpose === "enroll" ? { totpPendingEnc: encryptSecret(newTotpSecret(), user.id, mfaKey(process.env)) } : {};
  await prisma.user.update({ where: { id: user.id }, data: { ...extra(nonce), ...pending, mfaChallengeHash: sha(nonce), mfaChallengeExpiresAt: new Date(Date.now() + challengeTtl(purpose) * 1000) } });
  return nonce;
}

/** Server actions only (sets a cookie). */
export async function issueChallenge(user: MfaUser, purpose: Purpose, next: string | null) {
  const nonce = await issueChallengeRow(user, purpose);
  await setChallengeCookie({ uid: user.id, sv: user.sessionVersion, nonce, purpose, next: safeNext(next) });
}

export async function readChallenge(purpose: Purpose): Promise<{ user: MfaUser; challenge: Challenge } | null> {
  const challenge = await getChallenge();
  return challenge ? checkChallenge(challenge, purpose) : null;
}

/** DB half of readChallenge: the e-mail code is for clients only, TOTP for admins only. */
export async function checkChallenge(challenge: Challenge, purpose: Purpose): Promise<{ user: MfaUser; challenge: Challenge } | null> {
  if (challenge.purpose !== purpose) return null;
  const u = await prisma.user.findUnique({ where: { id: challenge.uid }, select: { ...select, mfaChallengeHash: true, mfaChallengeExpiresAt: true } });
  if (!u?.mfaChallengeHash || !u.mfaChallengeExpiresAt || u.mfaChallengeExpiresAt <= new Date()) return null;
  const a = Buffer.from(sha(challenge.nonce));
  const b = Buffer.from(u.mfaChallengeHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (challenge.sv !== u.sessionVersion || u.role !== (purpose === "email" ? "CLIENT" : "ADMIN")) return null;
  if (purpose !== "email" && (purpose === "enroll") !== (u.totpEnabledAt === null)) return null;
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

export async function consumeChallenge(uid: string, nonce: string, where: Prisma.UserWhereInput = {}, data: Prisma.UserUpdateManyMutationInput = {}) {
  const { count } = await prisma.user.updateMany({ where: { ...consumable(uid, nonce), ...where }, data: { ...spent, ...data } });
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

/** Runs `job` and logs a failure without the address. */
const logged = (what: string, job: () => Promise<boolean>) => () =>
  job().then(
    (sent) => void (sent || console.error(`[mfa] ${what} e-mail not sent`)),
    (e) => console.error(`[mfa] ${what} e-mail failed: ${e instanceof Error ? e.name : "unknown"}`),
  );

/** DB half of startEmailChallenge: new challenge, new 6-digit code (hashed with the nonce), mail sent through `later` (awaited by default). Returns the nonce. */
export async function issueEmailCode(user: MfaUser, later: (job: () => Promise<void>) => unknown = (job) => job()) {
  const code = String(randomInt(0, 1e6)).padStart(6, "0");
  // One update: a concurrent resend can't pair this challenge with another request's code.
  const nonce = await issueChallengeRow(user, "email", (n) => ({ emailCodeHash: sha(`${n}:${code}`) }));
  await later(logged("login code", () => sendMail({
    to: user.email,
    subject: "Votre code de connexion",
    text: `Bonjour,\n\nVotre code de connexion : ${code}\n\nIl est valable 10 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message et changez votre mot de passe.\n`,
    html: `<p>Bonjour,</p><p>Votre code de connexion :</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${code}</p><p>Il est valable 10 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message et changez votre mot de passe.</p>`,
  })));
  return nonce;
}

/** Server actions only (sets a cookie). The mail goes out after the response, so no answer waits on Resend. */
export async function startEmailChallenge(user: MfaUser, next: string | null) {
  const nonce = await issueEmailCode(user, after);
  await setChallengeCookie({ uid: user.id, sv: user.sessionVersion, nonce, purpose: "email", next: safeNext(next) });
}

/**
 * Dead challenge: a fresh nonce for `uid` (default: random, matching no user, for a taken-address signup; on a dead resend, the
 * cookie's uid, which may be a real user's when a newer login superseded the challenge). Same update shape as a real challenge, but
 * `mfaChallengeHash: "-"` (never a SHA-256 hex) matches no row, so even a real user's row is never written; it only evens out the timing.
 */
export async function issueDecoyChallenge(uid = randomBytes(16).toString("base64url")) {
  const nonce = randomBytes(32).toString("base64url");
  await prisma.user.updateMany({ where: { id: uid, mfaChallengeHash: "-" }, data: { emailCodeHash: sha(`${nonce}:000000`), mfaChallengeHash: sha(nonce), mfaChallengeExpiresAt: new Date(Date.now() + challengeTtl("email") * 1000) } });
  return { uid, nonce };
}

/** Server actions only (sets a cookie): the same `email` challenge cookie a new account or a resend gets; a renewal keeps uid and sv, so the rate buckets stay on one key. */
export async function startDecoyChallenge(next: string | null, renew?: { uid: string; sv: number }) {
  const { uid, nonce } = await issueDecoyChallenge(renew?.uid);
  await setChallengeCookie({ uid, sv: renew?.sv ?? 0, nonce, purpose: "email", next: safeNext(next) });
}

/** Mail to the owner of an address someone tried to sign up with (no link but the login page). */
export function warnSignupAttempt(to: string) {
  const login = appUrl("/login");
  const body = "Quelqu’un a tenté de créer un compte avec votre adresse. Si c’est vous, connectez-vous ; si vous avez oublié votre mot de passe, utilisez « Mot de passe oublié ». Sinon, ignorez ce message.";
  return sendMail({
    to,
    subject: "Tentative de création de compte",
    text: `Bonjour,\n\n${body}\n\nSe connecter :\n${login}\n`,
    html: `<p>Bonjour,</p><p>${body}</p><p><a href="${login}">Se connecter</a></p>`,
  });
}

/** Server actions only: the warning goes out after the response, like the code mail of a new account. */
export function warnSignupAttemptLater(to: string) {
  after(logged("signup warning", () => warnSignupAttempt(to)));
}

/** 5 tries per challenge; success spends code and challenge in one update and marks the address verified. */
export async function acceptEmailCode(uid: string, nonce: string, input: string) {
  if (!(await hit(emailCodeKey(nonce), 5, 600))) return false;
  const code = input.replace(/\s/g, "");
  const u = await prisma.user.findUnique({ where: { id: uid }, select: { emailCodeHash: true, emailVerifiedAt: true } });
  if (!u?.emailCodeHash || !/^\d{6}$/.test(code)) return false;
  const h = sha(`${nonce}:${code}`);
  const a = Buffer.from(h);
  const b = Buffer.from(u.emailCodeHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return consumeChallenge(uid, nonce, { emailCodeHash: h }, { emailCodeHash: null, ...(u.emailVerifiedAt ? {} : { emailVerifiedAt: new Date() }) });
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
