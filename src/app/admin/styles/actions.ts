"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { styleCatalog } from "../../editor/[siteId]/styles";

/** Turns a style on or off for one client (`userId`) or for every client (`null`). An unknown key is ignored. */
export async function setStyleGrantAction(userId: string | null, key: string, on: boolean): Promise<void> {
  await requireAdmin();
  if (typeof key !== "string" || !styleCatalog().some((g) => g.styles.some((s) => s.key === key))) return;
  if (userId !== null && (typeof userId !== "string" || !(await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })))) return;
  if (!on) await prisma.styleGrant.deleteMany({ where: { userId, key } });
  else if (!(await prisma.styleGrant.findFirst({ where: { userId, key }, select: { id: true } }))) await prisma.styleGrant.create({ data: { userId, key } });
  revalidatePath("/admin/styles");
  revalidatePath("/admin/clients", "layout");
}
