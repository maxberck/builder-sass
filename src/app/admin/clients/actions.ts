"use server";

import { revalidatePath } from "next/cache";
import { createUser, setSiteOwner, updateSiteMeta, updateUser } from "@/lib/accounts";
import { requireAdmin } from "@/lib/authorization";

export type FormState = { error: string | null; ok?: string };
const field = (form: FormData, name: string) => String(form.get(name) ?? "");
const refresh = () => {
  revalidatePath("/admin/clients", "layout");
  revalidatePath("/admin/sites");
  revalidatePath("/dashboard");
};

export async function createUserAction(_: FormState, form: FormData) {
  await requireAdmin();
  const email = field(form, "email").trim().toLowerCase();
  const role = field(form, "role");
  const r = await createUser({ email, password: field(form, "password"), firstName: field(form, "firstName"), lastName: field(form, "lastName"), role });
  if ("error" in r) return { error: r.error };
  refresh();
  const then = role === "ADMIN" ? "changer son mot de passe puis activer la double authentification" : "changer son mot de passe";
  return { error: null, ok: `Compte créé pour ${email}. Il devra ${then} à la première connexion.` };
}

/** Bound to the user id by the form. The acting admin comes from the session (self-demotion guard). */
export async function updateUserAction(userId: string, _: FormState, form: FormData) {
  const session = await requireAdmin();
  const r = await updateUser(session.uid, userId, { email: field(form, "email"), firstName: field(form, "firstName"), lastName: field(form, "lastName"), role: field(form, "role") });
  if ("error" in r) return { error: r.error };
  refresh();
  return { error: null, ok: "Compte mis à jour." };
}

/** ownerId "" unlinks the site (admin-only from then on). A pending proposal never follows the site to another owner. */
export async function assignSiteOwnerAction(siteId: string, ownerId: string) {
  await requireAdmin();
  const r = await setSiteOwner(siteId, ownerId || null);
  if ("error" in r) return { error: r.error };
  refresh();
  return { error: null };
}

export async function updateSiteMetaAction(siteId: string, _: FormState, form: FormData) {
  await requireAdmin();
  const r = await updateSiteMeta(siteId, { name: field(form, "name"), createdAt: field(form, "createdAt") });
  if ("error" in r) return { error: r.error };
  refresh();
  return { error: null, ok: "Site mis à jour." };
}
