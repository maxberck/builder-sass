"use server";

import { notFound } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { requireSiteAccess } from "@/lib/authorization";
import { sitePageTag } from "@/lib/cache-tags";
import { acceptProposal, rejectProposal } from "@/lib/proposals";

const refresh = (siteId: string) => {
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/sites/${siteId}/proposition`);
  revalidatePath(`/editor/${siteId}`);
};

/** The decision is the owner's: an admin (who reaches every site) may follow it, never take it. */
const ownerOnly = (role: "ADMIN" | "CLIENT") => {
  if (role !== "CLIENT") notFound();
};

/** Publishes the pending proposal as the client saw it (`seenAt`), unless the site changed since (stale): then nothing is written. */
export async function acceptProposalAction(siteId: string, seenAt: number) {
  const access = await requireSiteAccess(siteId);
  ownerOnly(access.session.role);
  if (!Number.isSafeInteger(seenAt)) return { error: "Aucune proposition en attente." };
  const r = await acceptProposal(siteId, seenAt);
  if (!r.ok) {
    return {
      error: r.reason === "stale" ? "Vous avez publié depuis cette proposition : elle ne peut plus être appliquée"
        : r.reason === "changed" ? "La proposition a changé depuis votre lecture : rechargez la page pour revoir la nouvelle version."
        : "Aucune proposition en attente.",
    };
  }
  for (const domain of r.domains) for (const slug of r.slugs) updateTag(sitePageTag(domain, slug));
  refresh(siteId);
  return { error: null };
}

export async function rejectProposalAction(siteId: string) {
  const access = await requireSiteAccess(siteId);
  ownerOnly(access.session.role);
  if (!(await rejectProposal(siteId))) return { error: "Aucune proposition en attente." };
  refresh(siteId);
  return { error: null };
}
