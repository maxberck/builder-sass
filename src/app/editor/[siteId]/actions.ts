"use server";

import type { Data } from "@measured/puck";
import { revalidatePath, updateTag } from "next/cache";
import { sitePageTag } from "@/lib/cache-tags";
import { requireSiteAccess } from "@/lib/authorization";
import { savePage } from "./pages";

export async function savePageAction(siteId: string, slug: string, data: Data) {
  await requireSiteAccess(siteId);
  const domains = await savePage(siteId, slug, data);
  revalidatePath(`/editor/${siteId}`);
  for (const domain of domains) updateTag(sitePageTag(domain, slug));
}
