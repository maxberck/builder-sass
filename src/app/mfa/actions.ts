"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearChallengeCookie, safeNext, setDeviceCookie, setSession } from "@/lib/auth";
import { requireMfaChallenge } from "@/lib/authorization";
import { acceptEmailCode, acceptTotp, consumeBackupCode, consumeChallenge, dropChallenge, startDecoyChallenge, startEmailChallenge } from "@/lib/mfa";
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
  // Keyed on the cookie's uid: a dead challenge (user null) counts against its own buckets, at the same pace as a live one.
  if (!(await allow(mfaChecks(challenge.uid, clientIp(await headers()))))) {
    if (user) await dropChallenge(user.id);
    else await clearChallengeCookie();
    redirect("/login?error=rate");
  }
  // A dead challenge runs the same check (no row holds a code for its nonce) and always fails.
  if (!(await acceptEmailCode(challenge.uid, challenge.nonce, String(formData.get("code") ?? ""))) || !user) redirect("/mfa/email?error=code");

  await setSession({ uid: user.id, role: "CLIENT", mcp: user.mustChangePassword, sv: user.sessionVersion });
  if (formData.get("remember") === "on") await setDeviceCookie({ uid: user.id, sv: user.sessionVersion });
  await clearChallengeCookie();
  redirect(user.mustChangePassword ? "/change-password" : (safeNext(challenge.next) ?? "/dashboard"));
}

export async function resendEmailCodeAction() {
  const { user, challenge } = await requireMfaChallenge("email");
  if (!(await allow(emailSendChecks(challenge.uid)))) redirect("/mfa/email?error=rate");
  // A dead challenge sends nothing and writes nothing, but renews its cookie like a live one (same headers, same 10 min).
  if (user) await startEmailChallenge(user, challenge.next);
  else await startDecoyChallenge(challenge.next, challenge);
  redirect("/mfa/email?sent=1");
}
