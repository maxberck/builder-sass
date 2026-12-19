"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { passwordError } from "@/lib/auth";
import { consumePasswordReset } from "@/lib/password-reset";
import { allow, clientIp, resetSubmitChecks } from "@/lib/rate-limit";

/** Public. Returns an error key to the form (which keeps the token in its hidden field); never puts the token in a URL. */
export async function resetPasswordAction(_prev: string | null, formData: FormData): Promise<string | null> {
  if (!(await allow(resetSubmitChecks(clientIp(await headers()))))) return "rate";
  const password = String(formData.get("password") ?? "");
  const bad = passwordError(password, String(formData.get("confirm") ?? ""));
  if (bad) return bad;
  // No session here: the next login still asks for the e-mail code or the admin's TOTP.
  if (!(await consumePasswordReset(String(formData.get("token") ?? ""), password))) redirect("/reset-password?error=invalid");
  redirect("/login?reset=1");
}
