"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

import { LEAD_STATUSES, type LeadStatus } from "./statuses";

export async function updateLeadStatusAction(id: string, status: string) {
  await requireAdmin();
  if (!LEAD_STATUSES.includes(status as LeadStatus)) throw new Error("Invalid status");
  await prisma.lead.update({ where: { id }, data: { status } });
  revalidatePath("/admin/scraper");
}
