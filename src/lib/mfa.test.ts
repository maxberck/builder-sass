// Run: MFA_ENCRYPTION_KEY=<base64 32 bytes> npx tsx --conditions=react-server --env-file=.env src/lib/mfa.test.ts  (real database, temporary users)
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { enrolledAdmin } from "../../e2e/mfa-fixture";
import { appUrl } from "./mail";
import { prisma } from "./prisma";
import { allow, emailCodeKey, mfaChecks, rateKey } from "./rate-limit";
import { acceptEmailCode, acceptTotp, checkChallenge, completeEnrollment, consumeBackupCode, consumeChallenge, issueChallengeRow, issueDecoyChallenge, issueEmailCode, pendingSecret, resetMfa, warnSignupAttempt, type MfaUser } from "./mfa";
import { base32Decode, decryptSecret, hashBackupCode, hotp, mfaKey, newBackupCodes, totpStep } from "./totp";

// Mails go to a temp outbox, never to Resend.
const outbox = join(tmpdir(), `mfa-test-${randomUUID()}.jsonl`);
process.env.MAIL_OUTBOX = outbox;
delete process.env.RESEND_API_KEY;
const lastMail = (to: string) => readFileSync(outbox, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { to: string; subject: string; text: string }).filter((x) => x.to === to).at(-1)!;
const lastCode = (to: string) => {
  const m = lastMail(to);
  assert.equal(m.subject, "Votre code de connexion");
  return /\b(\d{6})\b/.exec(m.text)![1];
};

const ids: string[] = [];
const rateKeys: string[] = [];
const key = mfaKey(process.env);
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const email = () => `tmp-${randomUUID()}@example.test`;
const row = (id: string) => prisma.user.findUniqueOrThrow({ where: { id } });
const asMfaUser = (u: Awaited<ReturnType<typeof row>>): MfaUser => u;

async function admin(extra: Record<string, unknown> = {}) {
  const { data, secret } = enrolledAdmin(email());
  const u = await prisma.user.create({ data: { ...data, ...extra } });
  ids.push(u.id);
  return { u, secret };
}
const checks = (uid: string, ip: string | null) => {
  const c = mfaChecks(uid, ip);
  rateKeys.push(...c.map((x) => x[0]));
  return c;
};

async function main() {
  const now = Date.now();
  const step = totpStep(now);
  const k = (s: string) => base32Decode(s);

  // TOTP anti-replay
  const a = await admin();
  const code = hotp(k(a.secret), step);
  assert.deepEqual((await Promise.all([acceptTotp(a.u.id, a.secret, code, now), acceptTotp(a.u.id, a.secret, code, now)])).sort(), [false, true]);
  assert.equal(await acceptTotp(a.u.id, a.secret, hotp(k(a.secret), step - 1), now), false, "step <= lastStep");
  assert.equal(await acceptTotp(a.u.id, a.secret, "000000", now), false, "wrong code");
  assert.equal(await acceptTotp(a.u.id, a.secret, hotp(k(a.secret), step + 1), now), true, "later step");

  // Backup codes
  const codes = newBackupCodes();
  await prisma.user.update({ where: { id: a.u.id }, data: { mfaBackupCodes: codes.map(hashBackupCode) } });
  assert.equal(await consumeBackupCode(a.u.id, codes[0].toLowerCase().replaceAll("-", "")), true);
  assert.equal(await consumeBackupCode(a.u.id, codes[0]), false);
  assert.deepEqual((await Promise.all([consumeBackupCode(a.u.id, codes[1]), consumeBackupCode(a.u.id, codes[1])])).sort(), [false, true]);
  assert.equal((await row(a.u.id)).mfaBackupCodes.length, 8);

  // Challenge: single use, expiry, refused for unknown nonce
  const nonce = await issueChallengeRow(asMfaUser(await row(a.u.id)), "verify");
  assert.equal(await consumeChallenge(a.u.id, "nope"), false);
  assert.equal(await consumeChallenge(a.u.id, nonce), true);
  assert.equal(await consumeChallenge(a.u.id, nonce), false);
  const np = await issueChallengeRow(asMfaUser(await row(a.u.id)), "verify");
  assert.deepEqual((await Promise.all([consumeChallenge(a.u.id, np), consumeChallenge(a.u.id, np)])).sort(), [false, true]);
  const n2 = await issueChallengeRow(asMfaUser(await row(a.u.id)), "verify");
  await prisma.user.update({ where: { id: a.u.id }, data: { mfaChallengeExpiresAt: new Date(now - 1000) } });
  assert.equal(await consumeChallenge(a.u.id, n2), false, "expired");
  const n3 = await issueChallengeRow(asMfaUser(await row(a.u.id)), "verify");
  const r3 = await row(a.u.id);
  assert.equal(r3.mfaChallengeHash, sha(n3));
  assert.ok(r3.mfaChallengeExpiresAt!.getTime() > Date.now() && r3.mfaChallengeExpiresAt!.getTime() <= Date.now() + 301_000);

  // Enrollment: pending rotated on every challenge, then pending -> active
  const e = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "ADMIN" } });
  ids.push(e.id);
  const en1 = await issueChallengeRow(asMfaUser(e), "enroll");
  const e1 = asMfaUser(await row(e.id));
  assert.ok(e1.totpPendingEnc);
  const s1 = pendingSecret(e1);
  assert.equal(s1, decryptSecret(e1.totpPendingEnc, e.id, key));
  const en2 = await issueChallengeRow(e1, "enroll");
  const s2 = pendingSecret(asMfaUser(await row(e.id)));
  assert.notEqual(s2, s1, "pending rotated: a password holder can't pre-read the enrolled secret");
  assert.equal(await completeEnrollment(asMfaUser(await row(e.id)), en1, step), null, "old nonce refused");
  const done = await completeEnrollment(asMfaUser(await row(e.id)), en2, step);
  assert.ok(done);
  assert.equal(done.codes.length, 10);
  assert.equal(done.sessionVersion, e.sessionVersion + 1);
  const e2 = await row(e.id);
  assert.equal(e2.totpPendingEnc, null);
  assert.equal(e2.mfaChallengeHash, null);
  assert.ok(e2.totpEnabledAt);
  assert.equal(e2.totpLastStep, step);
  assert.equal(decryptSecret(e2.totpSecretEnc!, e.id, key), s2);
  assert.deepEqual(e2.mfaBackupCodes, done.codes.map(hashBackupCode));
  assert.ok(!JSON.stringify(e2).includes(done.codes[0]), "no plaintext code in DB");
  assert.equal(await completeEnrollment(e1, en2, step), null, "challenge single use / already enrolled");

  // Concurrent confirmations: exactly one enrolls
  const c = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "ADMIN" } });
  ids.push(c.id);
  const cn = await issueChallengeRow(asMfaUser(c), "enroll");
  const cu = asMfaUser(await row(c.id));
  const both = await Promise.all([completeEnrollment(cu, cn, step), completeEnrollment(cu, cn, step)]);
  assert.equal(both.filter(Boolean).length, 1, "one concurrent enrollment wins");
  assert.equal((await row(c.id)).sessionVersion, c.sessionVersion + 1);

  // acceptTotp refuses a user without an active factor
  const sec = pendingSecret(cu);
  const plain = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "ADMIN" } });
  ids.push(plain.id);
  assert.equal(await acceptTotp(plain.id, sec, hotp(k(sec), step), now), false, "not enrolled");

  // Rate checks
  const u = randomUUID(), u2 = randomUUID(), u3 = randomUUID();
  for (let i = 0; i < 5; i++) assert.ok(await allow(checks(u, "1.1.1.1")));
  assert.equal(await allow(checks(u, "1.1.1.1")), false, "6th from the same IP");
  for (let i = 0; i < 5; i++) assert.equal(await allow(checks(u2, null)), true);
  assert.equal(await allow(checks(u2, null)), false, "6th with no IP header");
  for (let ip = 1; ip <= 5; ip++) for (let i = 0; i < 4; i++) assert.ok(await allow(checks(u3, `9.9.9.${ip}`)));
  assert.equal(await allow(checks(u3, "9.9.9.6")), false, "21st across IPs");
  // uid-day: 50 attempts spent in earlier 15-min windows (seeded; only this bucket is full) block the 51st
  const u4 = randomUUID();
  const day = checks(u4, "8.8.8.8").find(([k]) => k === rateKey("mfa:uid-day", u4))!;
  assert.deepEqual(day.slice(1), [50, 24 * 60 * 60], "uid-day = 50 per 24 h");
  await prisma.rateLimit.create({ data: { key: day[0], count: 50, resetAt: new Date(Date.now() + 20 * 3600_000) } });
  assert.equal(await allow(checks(u4, "8.8.8.8")), false, "51st in the day refused while the 15-min buckets are empty");
  assert.equal((await prisma.rateLimit.findUniqueOrThrow({ where: { key: rateKey("mfa:uid", u4) } })).count, 1, "15-min bucket was fresh");

  // resetMfa (admins only), also clears the uid MFA buckets
  for (let i = 0; i < 6; i++) await allow(checks(a.u.id, "2.2.2.2"));
  const buckets = [rateKey("mfa:uid", a.u.id), rateKey("mfa:uid-day", a.u.id)];
  assert.equal(await prisma.rateLimit.count({ where: { key: { in: buckets } } }), 2);
  const r = await resetMfa(a.u.email.toUpperCase());
  assert.equal(r, true);
  const z = await row(a.u.id);
  assert.deepEqual([z.totpSecretEnc, z.totpPendingEnc, z.totpEnabledAt, z.totpLastStep, z.mfaChallengeHash, z.mfaChallengeExpiresAt], [null, null, null, null, null, null]);
  assert.deepEqual(z.mfaBackupCodes, []);
  assert.equal(z.sessionVersion, a.u.sessionVersion + 1);
  assert.equal(await prisma.rateLimit.count({ where: { key: { in: buckets } } }), 0, "uid buckets cleared");
  assert.equal(await resetMfa(email()), false);
  const cl = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "CLIENT" } });
  ids.push(cl.id);
  assert.equal(await resetMfa(cl.email), false, "client refused");
  assert.equal((await row(cl.id)).sessionVersion, cl.sessionVersion, "client sv untouched");

  // E-mail code (clients)
  const ec = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "CLIENT" } });
  ids.push(ec.id);
  const en = await issueEmailCode(asMfaUser(ec));
  rateKeys.push(emailCodeKey(en));
  const good = lastCode(ec.email);
  assert.ok((await checkChallenge({ uid: ec.id, sv: ec.sessionVersion, nonce: en, purpose: "email", next: null, exp: 0 }, "email")), "client email challenge readable");
  assert.equal(await acceptEmailCode(ec.id, en, good === "000000" ? "111111" : "000000"), false, "wrong code");
  assert.equal(await acceptEmailCode(ec.id, en, good), true, "good code");
  const ecr = await row(ec.id);
  assert.ok(ecr.emailVerifiedAt, "emailVerifiedAt set");
  assert.deepEqual([ecr.emailCodeHash, ecr.mfaChallengeHash], [null, null], "code and challenge spent");
  assert.equal(await acceptEmailCode(ec.id, en, good), false, "single use");
  // Spaces stripped
  const es = await issueEmailCode(asMfaUser(ecr));
  rateKeys.push(emailCodeKey(es));
  const sp = lastCode(ec.email);
  assert.equal(await acceptEmailCode(ec.id, es, ` ${sp.slice(0, 3)} ${sp.slice(3)} `), true, "code with spaces");
  assert.equal((await row(ec.id)).emailVerifiedAt!.getTime(), ecr.emailVerifiedAt!.getTime(), "emailVerifiedAt kept");
  // 5 wrong tries, then the good one is refused
  const e5 = await issueEmailCode(asMfaUser(await row(ec.id)));
  rateKeys.push(emailCodeKey(e5));
  const c5 = lastCode(ec.email);
  const wrong = c5 === "999999" ? "999998" : "999999";
  for (let i = 0; i < 5; i++) assert.equal(await acceptEmailCode(ec.id, e5, wrong), false);
  assert.equal(await acceptEmailCode(ec.id, e5, c5), false, "6th try refused even with the good code");
  // A new challenge kills the old code
  const o1 = await issueEmailCode(asMfaUser(await row(ec.id)));
  const old = lastCode(ec.email);
  const o2 = await issueEmailCode(asMfaUser(await row(ec.id)));
  rateKeys.push(emailCodeKey(o1), emailCodeKey(o2));
  assert.equal(await acceptEmailCode(ec.id, o2, old), lastCode(ec.email) === old, "old code refused after a new challenge");
  assert.equal(await acceptEmailCode(ec.id, o1, old), false, "old nonce refused");
  // An admin never passes an email challenge, a client never a TOTP one
  const ea = await admin();
  const an = await issueChallengeRow(asMfaUser(await row(ea.u.id)), "email");
  assert.equal(await checkChallenge({ uid: ea.u.id, sv: ea.u.sessionVersion, nonce: an, purpose: "email", next: null, exp: 0 }, "email"), null, "admin refused on email");
  const cv = await issueChallengeRow(asMfaUser(await row(ec.id)), "verify");
  assert.equal(await checkChallenge({ uid: ec.id, sv: ec.sessionVersion, nonce: cv, purpose: "verify", next: null, exp: 0 }, "verify"), null, "client refused on verify");

  // Signup with a taken address: a decoy challenge for a uid that matches no user; the owner's row and buckets stay untouched.
  const ow = await prisma.user.create({ data: { email: email(), passwordHash: "x", role: "CLIENT" } });
  ids.push(ow.id);
  const on = await issueEmailCode(asMfaUser(ow));
  rateKeys.push(emailCodeKey(on));
  const ownerCode = lastCode(ow.email);
  const before = await row(ow.id);
  const ownerKeys = [...mfaChecks(ow.id, null), ...mfaChecks(ow.id, "203.0.113.9")].map(([k]) => k);
  const decoy = await issueDecoyChallenge();
  rateKeys.push(emailCodeKey(decoy.nonce));
  assert.notEqual(decoy.uid, ow.id);
  assert.equal(await prisma.user.count({ where: { OR: [{ id: decoy.uid }, { mfaChallengeHash: sha(decoy.nonce) }] } }), 0, "decoy matches no user, writes no challenge");
  const dc = { uid: decoy.uid, sv: 0, nonce: decoy.nonce, purpose: "email" as const, next: null, exp: 0 };
  assert.equal(await checkChallenge(dc, "email"), null, "decoy is a dead challenge");
  assert.equal(await allow(checks(decoy.uid, "203.0.113.9")), true, "decoy buckets are its own");
  assert.equal(await acceptEmailCode(decoy.uid, decoy.nonce, "123456"), false, "decoy code refused");
  assert.equal(await acceptEmailCode(decoy.uid, decoy.nonce, ownerCode), false, "even with the owner's live code");
  const later = await row(ow.id);
  const snap = (u: typeof before) => [u.mfaChallengeHash, u.emailCodeHash, u.mfaChallengeExpiresAt?.getTime(), u.sessionVersion, u.emailVerifiedAt];
  assert.deepEqual(snap(later), snap(before), "owner row untouched");
  assert.equal(await prisma.rateLimit.count({ where: { key: { in: ownerKeys } } }), 0, "owner mfa buckets untouched");
  assert.equal(await acceptEmailCode(ow.id, on, ownerCode), true, "owner's own code still works");
  // A dead resend renews the decoy on the cookie's uid; for a superseded challenge that is the real owner's: their row stays untouched.
  const on2 = await issueEmailCode(asMfaUser(await row(ow.id)));
  rateKeys.push(emailCodeKey(on2));
  const ownerCode2 = lastCode(ow.email);
  const before2 = await row(ow.id);
  const renewed = await issueDecoyChallenge(ow.id);
  rateKeys.push(emailCodeKey(renewed.nonce));
  assert.equal(renewed.uid, ow.id, "renewed decoy keeps the cookie's uid");
  assert.notEqual(renewed.nonce, on2);
  assert.deepEqual(snap(await row(ow.id)), snap(before2), "dead resend on a real uid leaves the owner's row untouched");
  assert.equal(await checkChallenge({ uid: ow.id, sv: ow.sessionVersion, nonce: renewed.nonce, purpose: "email", next: null, exp: 0 }, "email"), null, "renewed decoy stays dead");
  assert.equal(await prisma.rateLimit.count({ where: { key: { in: ownerKeys } } }), 0, "owner mfa buckets untouched");
  assert.equal(await acceptEmailCode(ow.id, on2, ownerCode2), true, "owner's live code still works");
  // The owner is warned, with no code and only the login link.
  assert.equal(await warnSignupAttempt(ow.email), true);
  const w = lastMail(ow.email);
  assert.match(w.text, /Quelqu’un a tenté de créer un compte avec votre adresse/);
  assert.match(w.text, /« Mot de passe oublié »/);
  assert.doesNotMatch(w.text, /\b\d{6}\b/, "no code in the warning");
  assert.deepEqual(w.text.match(/https?:\/\/\S+/g), [appUrl("/login")], "only the login link");
  console.log("mfa ok");
}

main()
  .finally(async () => {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.rateLimit.deleteMany({ where: { key: { in: rateKeys } } });
    await prisma.$disconnect();
    rmSync(outbox, { force: true });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
