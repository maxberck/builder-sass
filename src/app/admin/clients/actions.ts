"use server";

import { revalidatePath } from "next/cache";
import { credentialsError, hashPassword } from "@/lib/auth";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { assignableOwner } from "@/lib/site-admin";

type CreateClientState = { error: string | null; ok?: string };

export async function createClientAction(_: CreateClientState, formData: FormData): Promise<CreateClientState> {
  await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const invalid = credentialsError(email, password);
  if (invalid === "invalid") return { error: "Adresse e-mail invalide." };
  if (invalid === "length") return { error: "Le mot de passe temporaire doit faire au moins 8 caractères." };
  if (await prisma.user.findUnique({ where: { email } })) return { error: "Un compte existe déjà avec cette adresse." };

  await prisma.user.create({ data: { email, passwordHash: await hashPassword(password), role: "CLIENT", mustChangePassword: true } });
  revalidatePath("/admin/clients");
  return { error: null, ok: `Compte créé pour ${email}. Il devra changer son mot de passe à la première connexion.` };
}

/** ownerId "" unassigns the site (admin-only from then on). */
export async function assignSiteOwnerAction(siteId: string, ownerId: string) {
  await requireAdmin();
  // Unknown user, or a client on a template (would let them edit the demo every clone starts from).
  if (!(await assignableOwner(siteId, ownerId || null))) throw new Error("Owner not allowed for this site");
  await prisma.site.update({ where: { id: siteId }, data: { ownerId: ownerId || null } });
  revalidatePath("/admin/clients");
  revalidatePath("/admin/sites");
  revalidatePath("/dashboard");
}
