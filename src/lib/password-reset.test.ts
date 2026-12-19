// Run: npx tsx --conditions=react-server --env-file=.env src/lib/password-reset.test.ts  (real database, temporary users)
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hashPassword, verifyPassword } from "./auth";
import { consumePasswordReset, passwordChange, requestPasswordReset, RESET_TTL_S } from "./password-reset";
import { prisma } from "./prisma";
import { allow, hit, mfaChecks, resetChecks, resetSubmitChecks } from "./rate-limit";

// Mails go to a temp outbox, never to Resend.
const outbox = join(tmpdir(), `reset-test-${randomUUID()}.jsonl`);
process.env.MAIL_OUTBOX = outbox;
delete process.env.RESEND_API_KEY;
const mails = () => (existsSync(outbox) ? readFileSync(outbox, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as { to: string; subject: string; text: string }) : []);
const lastToken = (to: string) => {
  const m = mails().filter((x) => x.to === to).at(-1)!;
  assert.equal(m.subject, "Réinitialiser votre mot de passe");
  assert.match(m.text, /30 minutes/);
  assert.equal(m.text.match(/https?:\/\//g)?.length, 1, "the reset link is the only link");
  return /\/reset-password\?token=([\w-]+)/.exec(m.text)![1];
};

const ids: string[] = [];
const rateKeys: string[] = [];
const row = (id: string) => prisma.user.findUniqueOrThrow({ where: { id } });
async function client(extra: Record<string, unknown> = {}) {
  const u = await prisma.user.create({ data: { email: `tmp-${randomUUID()}@example.test`, passwordHash: await hashPassword("ancien-mot-de-passe"), role: "CLIENT", ...extra } });
  ids.push(u.id);
  return u;
}
const NEW = "nouveau-mot-de-passe";

async function main() {
  // A valid token works once, kills the old password and every session, verifies the address.
  const a = await client({ emailVerifiedAt: null, mustChangePassword: true });
  await requestPasswordReset(a.email);
  const ta = lastToken(a.email);
  const pending = await row(a.id);
  assert.notEqual(pending.resetTokenHash, ta, "only the hash is stored");
  assert.ok(Math.abs(pending.resetExpiresAt!.getTime() - Date.now() - RESET_TTL_S * 1000) < 10_000, "expires in 30 min");
  assert.equal(await consumePasswordReset(ta, NEW), true);
  const done = await row(a.id);
  assert.ok(!(await verifyPassword("ancien-mot-de-passe", done.passwordHash)) && (await verifyPassword(NEW, done.passwordHash)));
  assert.equal(done.sessionVersion, a.sessionVersion + 1);
  assert.equal(done.mustChangePassword, false);
  assert.ok(done.emailVerifiedAt, "a reset proves the address");
  assert.equal(done.resetTokenHash, null);
  assert.equal(await consumePasswordReset(ta, "encore-un-autre-mdp"), false, "single use");
  assert.equal(await consumePasswordReset("", NEW), false);

  // An existing verification date is kept.
  const verified = new Date("2026-01-02T03:04:05Z");
  const b = await client({ emailVerifiedAt: verified });
  await requestPasswordReset(b.email);
  assert.equal(await consumePasswordReset(lastToken(b.email), NEW), true);
  assert.equal((await row(b.id)).emailVerifiedAt?.getTime(), verified.getTime());

  // Expired token.
  const c = await client();
  await requestPasswordReset(c.email);
  const tc = lastToken(c.email);
  await prisma.user.update({ where: { id: c.id }, data: { resetExpiresAt: new Date(Date.now() - 1000) } });
  assert.equal(await consumePasswordReset(tc, NEW), false, "expired");

  // Two concurrent submissions: exactly one wins.
  const d = await client();
  await requestPasswordReset(d.email);
  const td = lastToken(d.email);
  assert.deepEqual((await Promise.all([consumePasswordReset(td, NEW), consumePasswordReset(td, "autre-mot-de-passe")])).sort(), [false, true]);
  assert.equal((await row(d.id)).sessionVersion, d.sessionVersion + 1);

  // A second request kills the first link.
  const e = await client();
  await requestPasswordReset(e.email);
  const first = lastToken(e.email);
  await requestPasswordReset(e.email);
  const second = lastToken(e.email);
  assert.equal(await consumePasswordReset(first, NEW), false, "first link dead");
  assert.equal(await consumePasswordReset(second, NEW), true);

  // Capitals and spaces still find the account.
  const f = await client();
  await requestPasswordReset(`  ${f.email.toUpperCase()} `);
  assert.ok(lastToken(f.email) && (await row(f.id)).resetTokenHash);

  // Unknown address: nothing written, nothing sent.
  const before = mails().length;
  await requestPasswordReset(`absent-${randomUUID()}@example.test`);
  assert.equal(mails().length, before);

  // A normal password change (same data as changePasswordAction) kills a link still in circulation.
  const g = await client();
  await requestPasswordReset(g.email);
  const tg = lastToken(g.email);
  await prisma.user.update({ where: { id: g.id }, data: await passwordChange("mot-de-passe-change") });
  assert.equal(await consumePasswordReset(tg, NEW), false, "link dead after a password change");
  assert.match(readFileSync("src/app/login/actions.ts", "utf8"), /data: await passwordChange\(next\)/, "changePasswordAction uses passwordChange");

  // An admin's reset changes the password only: no session, TOTP untouched.
  const h = await client({ role: "ADMIN", totpEnabledAt: new Date(), totpSecretEnc: "v1.x.y.z" });
  await requestPasswordReset(h.email);
  assert.equal(await consumePasswordReset(lastToken(h.email), NEW), true);
  const ha = await row(h.id);
  assert.ok(ha.totpEnabledAt && ha.totpSecretEnc === "v1.x.y.z");

  // A client's code-step buckets (burnt by a password holder) are cleared by the reset; an admin's TOTP ceiling is not.
  const mfaRows = (id: string) => prisma.rateLimit.count({ where: { key: { in: mfaChecks(id, null).map(([k]) => k) } } });
  const burn = async (id: string) => {
    rateKeys.push(...mfaChecks(id, null).map(([k]) => k));
    for (const [k, l, w] of mfaChecks(id, null)) await hit(k, l, w);
  };
  const lc = await client();
  const la = await client({ role: "ADMIN", totpEnabledAt: new Date() });
  await burn(lc.id);
  await burn(la.id);
  for (const u of [lc, la]) await requestPasswordReset(u.email);
  assert.equal(await consumePasswordReset(lastToken(lc.email), NEW), true);
  assert.equal(await consumePasswordReset(lastToken(la.email), NEW), true);
  assert.equal(await mfaRows(lc.id), 0, "client: mfa buckets cleared");
  assert.equal(await mfaRows(la.id), 3, "admin: mfa buckets untouched");

  // Rate limits: reset:email 3 / 1 h, resetsubmit:ip 10 / 15 min.
  const rc = resetChecks(`rate-${randomUUID()}@example.test`, `203.0.113.${Math.floor(Math.random() * 250)}`);
  const sc = resetSubmitChecks(`198.51.100.${Math.floor(Math.random() * 250)}`);
  rateKeys.push(...rc.map((x) => x[0]), ...sc.map((x) => x[0]));
  assert.deepEqual(rc.map((x) => [x[1], x[2]]), [[3, 3600], [10, 3600]]);
  assert.deepEqual(sc.map((x) => [x[1], x[2]]), [[10, 900]]);
  for (let i = 0; i < 3; i++) assert.equal(await allow(rc), true);
  assert.equal(await allow(rc), false, "4th request in the hour refused");
  assert.equal(resetChecks("x@example.test", null).length, 1, "no IP: only the e-mail bucket");

  console.log("password-reset ok");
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
