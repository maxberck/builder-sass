"use server";

import { revalidatePath } from "next/cache";
import { updateProfile } from "@/lib/accounts";
import { requireUser } from "@/lib/authorization";
import { parseProfile } from "@/lib/people";

export type ProfileState = { error: string | null; ok?: string };

/** Own names only: the id is the session's, never a form field. */
export async function profileAction(_: ProfileState, form: FormData) {
  const session = await requireUser();
  const p = parseProfile(form);
  if ("error" in p) return { error: p.error };
  const r = await updateProfile(session.uid, p.value);
  if ("error" in r) return { error: r.error };
  revalidatePath("/dashboard", "layout");
  return { error: null, ok: "Profil mis à jour." };
}
