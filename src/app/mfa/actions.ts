"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearChallengeCookie, safeNext, setDeviceCookie, setSession } from "@/lib/auth";
import { requireMfaChallenge } from "@/lib/authorization";
import { acceptEmailCode, acceptTotp, consumeBackupCode, consumeChallenge, dropChallenge, startEmailChallenge } from "@/lib/mfa";
import { allow, clientIp, emailSendChecks, mfaChecks } from "@/lib/rate-limit";
import { decryptSecret, mfaKey } from "@/lib/totp";

export async function verifyMfaAction(formData: FormData) {
  const { user, challenge } = await requireMfaChallenge("verify");
  if (!(await allow(mfaChecks(user.id, clientIp(await headers()))))) {
    await dropChallenge(user.id);
    redirect("/login?error=rate");
  }

  const code = String(formData.get("code") ?? "").trim();
  const ok = /^\d{6}$/.test(code)
    ? !!user.totpSecretEnc && (await acceptTotp(user.id, decryptSecret(user.totpSecretEnc, user.id, mfaKey(process.env)), code))
    : await consumeBackupCode(user.id, code);
  if (!ok) redirect("/mfa/verify?error=code");
  if (!(await consumeChallenge(user.id, challenge.nonce))) redirect("/login");

  await setSession({ uid: user.id, role: "ADMIN", mcp: user.mustChangePassword, sv: user.sessionVersion });
  await clearChallengeCookie();
  redirect(user.mustChangePassword ? "/change-password" : (safeNext(challenge.next) ?? "/admin/sites"));
}

export async function verifyEmailCodeAction(formData: FormData) {
  const { user, challenge } = await requireMfaChallenge("email");
  if (!(await allow(mfaChecks(user.id, clientIp(await headers()))))) {
    await dropChallenge(user.id);
    redirect("/login?error=rate");
  }
  if (!(await acceptEmailCode(user.id, challenge.nonce, String(formData.get("code") ?? "")))) redirect("/mfa/email?error=code");

  await setSession({ uid: user.id, role: "CLIENT", mcp: user.mustChangePassword, sv: user.sessionVersion });
  if (formData.get("remember") === "on") await setDeviceCookie({ uid: user.id, sv: user.sessionVersion });
  await clearChallengeCookie();
  redirect(user.mustChangePassword ? "/change-password" : (safeNext(challenge.next) ?? "/dashboard"));
}

export async function resendEmailCodeAction() {
  const { user, challenge } = await requireMfaChallenge("email");
  if (!(await allow(emailSendChecks(user.id)))) redirect("/mfa/email?error=rate");
  await startEmailChallenge(user, challenge.next);
  redirect("/mfa/email?sent=1");
}
