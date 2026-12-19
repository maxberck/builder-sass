"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requestPasswordReset } from "@/lib/password-reset";
import { allow, clientIp, resetChecks } from "@/lib/rate-limit";

const emailOf = (formData: FormData) => String(formData.get("email") ?? "").trim().toLowerCase();

/** Public. Same answer, same delay whether the account exists or the limit is hit: lookup, write and send run after the response. */
export async function forgotPasswordAction(formData: FormData) {
  if (await allow(resetChecks(emailOf(formData), clientIp(await headers())))) {
    after(() => requestPasswordReset(emailOf(formData)).catch((e) => console.error(`[reset] request failed: ${e instanceof Error ? e.name : "unknown"}`)));
  }
  redirect("/forgot-password?sent=1");
}
