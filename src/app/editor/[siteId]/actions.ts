"use server";

import type { Data } from "@measured/puck";
import { revalidatePath, updateTag } from "next/cache";
import { sitePageTag } from "@/lib/cache-tags";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { BLANK_PAGE, editorSlug, sameStructure, unsafeUrl } from "./slug";

export async function savePageAction(siteId: string, slug: string, data: Data) {
  await requireSiteAccess(siteId);
  if (editorSlug(slug) !== slug || !Array.isArray(data?.content)) throw new Error("Invalid page payload");
  if (unsafeUrl(data) !== null) throw new Error("Lien non autorisé (javascript:, data:…)");

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    include: { domains: true, pages: { where: { slug }, select: { puckData: true } } },
  });
  if (!site) throw new Error("Site not found");
  // Section order is locked for every role: only content changes are accepted (same as the editor page's fallback).
  const stored = (site.pages[0]?.puckData as Partial<Data> | undefined)?.content;
  if (!sameStructure(stored?.length ? (stored as typeof BLANK_PAGE) : BLANK_PAGE, data.content, data.zones)) {
    throw new Error("La structure de la page est verrouillée");
  }

  const puckData = data as unknown as Prisma.InputJsonValue;
  await prisma.page.upsert({
    where: { siteId_slug: { siteId, slug } },
    update: { puckData, published: true },
    create: { siteId, slug, title: data.root?.props?.title || "Home", puckData, published: true },
  });

  revalidatePath(`/editor/${siteId}`);
  for (const d of site.domains) updateTag(sitePageTag(d.domain, slug));
}
