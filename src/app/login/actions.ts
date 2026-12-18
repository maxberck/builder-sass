"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/authorization";
import { issueChallenge, readChallenge, startEmailChallenge, type MfaUser } from "@/lib/mfa";
import { parseProfile } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { mfaKeyProblem } from "@/lib/totp";
import { allow, clientIp, hit, loginChecks, rateKey, signupChecks } from "@/lib/rate-limit";
import { clearChallengeCookie, clearSession, credentialsError, dummyHash, getDevice, hashPassword, homePath, needsRehash, passwordError, safeNext, setSession, verifyPassword } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const nextQs = next ? `&next=${encodeURIComponent(next)}` : "";

  // Counted before any scrypt work, so throttled requests also stay cheap.
  if (!(await allow(loginChecks(email, clientIp(await headers()))))) redirect(`/login?error=rate${nextQs}`);

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  // Same message for unknown email and wrong password: don't reveal which accounts exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !ok) {
    redirect(`/login?error=1${nextQs}`);
  }
  // Upgrade hashes stored with older scrypt parameters while the plain password is at hand (no session change).
  if (needsRehash(user.passwordHash)) await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });

  if (user.role === "ADMIN") {
    // The password alone never opens an admin session: a signed challenge leads to the TOTP step (or enrollment).
    const keyProblem = mfaKeyProblem(process.env);
    if (keyProblem) {
      console.error(`Admin login refused: ${keyProblem}`);
      redirect(`/login?error=config${nextQs}`);
    }
    await clearSession();
    const purpose = user.totpEnabledAt ? "verify" : "enroll";
    await issueChallenge(user, purpose, next);
    redirect(purpose === "verify" ? "/mfa/verify" : user.mustChangePassword ? "/change-password" : "/mfa/setup");
  }

  // Clients: a trusted device (same uid and sessionVersion) skips the e-mail code; admins never reach this.
  const device = await getDevice();
  if (device?.uid !== user.id || device.sv !== user.sessionVersion) {
    await clearSession();
    await startEmailChallenge(user, next);
    redirect("/mfa/email");
  }
  await setSession({ uid: user.id, role: "CLIENT", mcp: user.mustChangePassword, sv: user.sessionVersion });
  redirect(user.mustChangePassword ? "/change-password" : (next ?? homePath("CLIENT")));
}

/** Public self-service signup: always a CLIENT, never ADMIN, password chosen by the user so no forced change. */
export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const back = (error: string) => redirect(`/login?mode=signup&error=${error}${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  if (!(await allow(signupChecks(email, clientIp(await headers()))))) back("rate");

  const invalid = credentialsError(email, password);
  if (invalid) back(invalid);
  const profile = parseProfile(formData);
  if ("error" in profile) return back("profile");
  const bad = passwordError(password, String(formData.get("confirm") ?? ""));
  if (bad) return back(bad);

  let created: MfaUser;
  try {
    created = await prisma.user.create({
      data: { email, ...profile.value, passwordHash: await hashPassword(password), role: "CLIENT", mustChangePassword: false, emailVerifiedAt: null },
      select: { id: true, email: true, role: true, sessionVersion: true, mustChangePassword: true, totpEnabledAt: true, totpSecretEnc: true, totpPendingEnc: true },
    });
  } catch (e) {
    // Unique email violation (also covers two concurrent signups with the same address).
    if ((e as { code?: string }).code === "P2002") back("exists");
    throw e;
  }

  // No session before the e-mail code proves the address.
  await clearSession();
  await startEmailChallenge(created, next);
  redirect("/mfa/email");
}

export async function logoutAction() {
  await clearSession();
  await clearChallengeCookie();
  redirect("/login");
}

export async function changePasswordAction(formData: FormData) {
  const session = await getCurrentSession();
  // Without a session, only an admin's first login (enroll challenge + temporary password) may get here.
  const pending = session ? null : await readChallenge("enroll");
  const uid = session?.uid ?? (pending?.user.mustChangePassword ? pending.user.id : null);
  if (!uid) redirect("/login");
  // Stops a stolen cookie from brute-forcing the current password.
  if (!(await hit(rateKey("pwchange:uid", uid), 5, 15 * 60))) redirect("/change-password?error=rate");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const user = await prisma.user.findUnique({ where: { id: uid } });
  if (!user) {
    await clearSession();
    redirect("/login");
  }
  if (!(await verifyPassword(current, user.passwordHash))) redirect("/change-password?error=current");
  const bad = passwordError(next, confirm);
  if (bad) redirect(`/change-password?error=${bad === "confirm" ? "match" : "length"}`);
  if (next === current) redirect("/change-password?error=same");

  // Bumping sessionVersion kills every other cookie (and challenge) for this user; this tab gets a fresh one.
  const { sessionVersion } = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next), mustChangePassword: false, sessionVersion: { increment: 1 } },
    select: { sessionVersion: true },
  });
  if (pending) {
    // Still no session: the new password leads to enrollment.
    await issueChallenge({ ...pending.user, mustChangePassword: false, sessionVersion }, "enroll", pending.challenge.next);
    redirect("/mfa/setup");
  }
  const role = user.role === "ADMIN" ? "ADMIN" : "CLIENT";
  await setSession({ uid: user.id, role, mcp: false, sv: sessionVersion });
  redirect(homePath(role));
}
