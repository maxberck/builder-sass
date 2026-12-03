"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearChallengeCookie, safeNext, setSession } from "@/lib/auth";
import { requireMfaChallenge } from "@/lib/authorization";
import { acceptTotp, consumeBackupCode, consumeChallenge, dropChallenge } from "@/lib/mfa";
import { allow, clientIp, mfaChecks } from "@/lib/rate-limit";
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
