"use server";

import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { sitePageTag } from "@/lib/cache-tags";
import { requireSiteAccess } from "@/lib/authorization";
import { discardProposal, proposalMode, saveProposalPage } from "@/lib/proposals";
import { allowedStyles } from "@/lib/style-access";
import { restoreDelivered, savePage } from "./pages";

/** The server picks the mode: an admin's save on a client-owned site is only a proposal, whatever the browser sends. */
export async function savePageAction(siteId: string, slug: string, data: Data) {
  const access = await requireSiteAccess(siteId);
  if (await proposalMode(siteId, access.session.role)) {
    await saveProposalPage(siteId, slug, data, access.session.uid);
    revalidatePath(`/editor/${siteId}`);
    return { mode: "proposed" as const };
  }
  const domains = await savePage(siteId, slug, data, access.session.role === "ADMIN", access.session.role === "CLIENT" ? await allowedStyles(siteId, access.session.uid) : undefined);
  revalidatePath(`/editor/${siteId}`);
  for (const domain of domains) updateTag(sitePageTag(domain, slug));
  return { mode: "published" as const };
}

export async function discardProposalAction(siteId: string) {
  const access = await requireSiteAccess(siteId);
  if (access.session.role !== "ADMIN") notFound();
  await discardProposal(siteId);
  revalidatePath(`/editor/${siteId}`);
  revalidatePath("/dashboard");
}

/** « Revenir au design d'origine »: the open page goes back live to the version the client received. Not in proposal mode:
 *  an admin's edits of a client site stay proposals. */
export async function restoreDeliveredAction(siteId: string, slug: string) {
  const access = await requireSiteAccess(siteId);
  if (await proposalMode(siteId, access.session.role)) notFound();
  const domains = await restoreDelivered(siteId, slug);
  if (!domains) return { ok: false as const };
  revalidatePath(`/editor/${siteId}`);
  for (const domain of domains) updateTag(sitePageTag(domain, slug));
  return { ok: true as const };
}
