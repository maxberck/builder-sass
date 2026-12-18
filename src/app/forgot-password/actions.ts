"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requestPasswordReset } from "@/lib/password-reset";
import { allow, clientIp, resetChecks } from "@/lib/rate-limit";

/** Public. Same answer, same delay whether the account exists or the limit is hit: lookup, write and send run after the response. */
export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (await allow(resetChecks(email, clientIp(await headers())))) {
    after(() => requestPasswordReset(email).catch((e) => console.error(`[reset] request failed: ${e instanceof Error ? e.name : "unknown"}`)));
  }
  redirect("/forgot-password?sent=1");
}
