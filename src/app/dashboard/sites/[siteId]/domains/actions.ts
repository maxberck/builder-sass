"use server";

import { revalidatePath, updateTag } from "next/cache";
import { notFound } from "next/navigation";
import { requireSiteAccess } from "@/lib/authorization";
import { sitePageTag } from "@/lib/cache-tags";
import { dnsProvesOwnership } from "@/lib/domain-verify";
import { DOMAIN_RE, isReservedDomain } from "@/lib/hosts";
import { prisma } from "@/lib/prisma";
import { trialOf } from "@/lib/trial";

// Public pages are cached per domain (cacheLife "max"): without this a removed domain keeps serving the site,
// a domain moved to another site serves the previous one, and a page cached as missing before the claim stays a 404.
async function refreshDomain(siteId: string, domain: string) {
  const pages = await prisma.page.findMany({ where: { siteId }, select: { slug: true } });
  for (const { slug } of pages) updateTag(sitePageTag(domain, slug));
}

export async function addDomainAction(siteId: string, formData: FormData) {
  await requireSiteAccess(siteId);
  if (await trialOf(siteId)) notFound();
  const domain = String(formData.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  if (!DOMAIN_RE.test(domain)) return { error: "Domaine invalide. Exemple : www.exemple.be" };
  if (isReservedDomain(domain, process.env.NEXT_PUBLIC_APP_DOMAIN)) return { error: "Ce domaine est réservé à la plateforme." };

  try {
    // An unverified claim serves nothing: another site may take it over, so a squatter cannot block the real owner.
    await prisma.$transaction([
      prisma.customDomain.deleteMany({ where: { domain, verified: false, siteId: { not: siteId } } }),
      prisma.customDomain.create({ data: { domain, siteId } }),
    ]);
  } catch (e) {
    // Unique violation, including two concurrent claims of the same domain.
    if ((e as { code?: string }).code === "P2002") return { error: "Ce domaine est déjà relié à un site." };
    throw e;
  }
  await refreshDomain(siteId, domain);
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
  return { error: null as string | null };
}

export async function removeDomainAction(siteId: string, domainId: string) {
  await requireSiteAccess(siteId);
  if (await trialOf(siteId)) notFound();
  // siteId in the where clause stops removing (or refreshing) another site's domain via a forged id.
  const found = await prisma.customDomain.findFirst({ where: { id: domainId, siteId }, select: { domain: true } });
  if (!found) return;
  await prisma.customDomain.deleteMany({ where: { id: domainId, siteId } });
  await refreshDomain(siteId, found.domain);
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
}

/** Marks the domain verified when its TXT record carries this site's token; only then does it serve the site. */
export async function verifyDomainAction(siteId: string, domainId: string) {
  await requireSiteAccess(siteId);
  if (await trialOf(siteId)) notFound();
  const found = await prisma.customDomain.findFirst({ where: { id: domainId, siteId }, select: { domain: true, verified: true } });
  if (!found) return { error: "Domaine introuvable." };
  if (!found.verified && !(await dnsProvesOwnership(siteId, found.domain)))
    return { error: "Enregistrement TXT introuvable. Vérifiez sa valeur, puis réessayez (la propagation peut prendre quelques heures)." };
  await prisma.customDomain.updateMany({ where: { id: domainId, siteId }, data: { verified: true } });
  await refreshDomain(siteId, found.domain); // the page was cached as missing while the domain was unverified
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
  return { error: null as string | null };
}
