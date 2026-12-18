"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/authorization";
import { issueChallenge, readChallenge, startDecoyChallenge, startEmailChallenge, warnSignupAttemptLater, type MfaUser } from "@/lib/mfa";
import { passwordChange } from "@/lib/password-reset";
import { parseProfile } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { mfaKeyProblem } from "@/lib/totp";
import { allow, clientIp, emailSendChecks, hit, loginChecks, rateKey, signupChecks } from "@/lib/rate-limit";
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
    // Same per-account send limit as « Renvoyer »; reached only with the right password, so it reveals no account.
    if (!(await allow(emailSendChecks(user.id)))) redirect(`/login?error=rate${nextQs}`);
    await clearSession();
    await startEmailChallenge(user, next);
    redirect("/mfa/email");
  }
  await setSession({ uid: user.id, role: "CLIENT", mcp: user.mustChangePassword, sv: user.sessionVersion });
  redirect(user.mustChangePassword ? "/change-password" : (next ?? homePath("CLIENT")));
}

const RATE_LIMITED = "Trop de tentatives. Réessayez dans quelques minutes.";
const SIGNUP_ERRORS = {
  invalid: "Adresse e-mail invalide.",
  length: "Le mot de passe doit faire au moins 10 caractères.",
  confirm: "Les mots de passe ne correspondent pas.",
};
const KEPT = ["email", "firstName", "lastName", "restaurantName", "companyName", "legalForm", "vatNumber", "phone"] as const;

/** `values`: what was typed, sent back so a refusal doesn't empty the form (never the passwords). */
export type SignupState = { error: string | null; values?: Partial<Record<(typeof KEPT)[number], string>> };

/** Public self-service signup: always a CLIENT, never ADMIN, password chosen by the user so no forced change. */
export async function signupAction(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!(await allow(signupChecks(email, clientIp(await headers()))))) return { error: RATE_LIMITED };
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const values = Object.fromEntries(KEPT.map((k) => [k, String(formData.get(k) ?? "")]));
  const fail = (error: string): SignupState => ({ error, values });

  const invalid = credentialsError(email, password);
  if (invalid) return fail(SIGNUP_ERRORS[invalid]);
  const profile = parseProfile(formData);
  if ("error" in profile) return fail(profile.error);
  const bad = passwordError(password, String(formData.get("confirm") ?? ""));
  if (bad) return fail(SIGNUP_ERRORS[bad]);

  let created: MfaUser | null = null;
  try {
    created = await prisma.user.create({
      data: { email, ...profile.value, passwordHash: await hashPassword(password), role: "CLIENT", mustChangePassword: false, emailVerifiedAt: null },
      select: { id: true, email: true, role: true, sessionVersion: true, mustChangePassword: true, totpEnabledAt: true, totpSecretEnc: true, totpPendingEnc: true },
    });
  } catch (e) {
    // Unique email violation (also covers two concurrent signups with the same address).
    if ((e as { code?: string }).code !== "P2002") throw e;
  }

  // No session before the e-mail code proves the address. A taken address gets the same answer (decoy challenge, user row
  // untouched) and its owner a warning after the response, so signup doesn't reveal which addresses have an account.
  await clearSession();
  if (created) await startEmailChallenge(created, next);
  else {
    await startDecoyChallenge(next);
    warnSignupAttemptLater(email);
  }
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
    data: await passwordChange(next),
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
