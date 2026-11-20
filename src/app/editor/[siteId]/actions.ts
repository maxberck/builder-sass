"use server";

import type { Data } from "@measured/puck";
import { revalidatePath, updateTag } from "next/cache";
import { sitePageTag } from "@/lib/cache-tags";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

// shortcut: any logged-in user can save any site (no User↔Site ownership yet). Add an ownership check once sites belong to users.
export async function savePageAction(siteId: string, slug: string, data: Data) {
  await requireUser();
  if (!slug.startsWith("/") || !Array.isArray(data?.content)) throw new Error("Invalid page payload");

  const site = await prisma.site.findUnique({ where: { id: siteId }, include: { domains: true } });
  if (!site) throw new Error("Site not found");

  const puckData = data as unknown as Prisma.InputJsonValue;
  await prisma.page.upsert({
    where: { siteId_slug: { siteId, slug } },
    update: { puckData, published: true },
    create: { siteId, slug, title: data.root?.props?.title || "Home", puckData, published: true },
  });

  revalidatePath(`/editor/${siteId}`);
  for (const d of site.domains) updateTag(sitePageTag(d.domain, slug));
}
