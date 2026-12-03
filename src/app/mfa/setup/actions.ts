"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clearChallengeCookie, setSession } from "@/lib/auth";
import { requireMfaChallenge } from "@/lib/authorization";
import { completeEnrollment, dropChallenge, pendingSecret } from "@/lib/mfa";
import { allow, clientIp, mfaChecks } from "@/lib/rate-limit";
import { matchTotp } from "@/lib/totp";

export type EnrollState = { error?: "code"; codes?: string[] };

/** The backup codes exist in clear only in this return value: never in a URL or the DB. */
export async function confirmEnrollmentAction(_prev: EnrollState, formData: FormData): Promise<EnrollState> {
  const { user, challenge } = await requireMfaChallenge("enroll");
  if (!(await allow(mfaChecks(user.id, clientIp(await headers()))))) {
    await dropChallenge(user.id);
    // Not a returned state: dropping the cookie re-renders /mfa/setup, whose guard would send /login without the reason.
    redirect("/login?error=rate");
  }

  const step = matchTotp(pendingSecret(user), String(formData.get("code") ?? "").trim(), Date.now());
  if (step === null) return { error: "code" };
  const done = await completeEnrollment(user, challenge.nonce, step);
  if (!done) redirect("/login");

  await setSession({ uid: user.id, role: "ADMIN", mcp: user.mustChangePassword, sv: done.sessionVersion });
  await clearChallengeCookie();
  return { codes: done.codes };
}
