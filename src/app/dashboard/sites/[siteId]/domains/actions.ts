"use server";

import { revalidatePath } from "next/cache";
import { requireSiteAccess } from "@/lib/authorization";
import { isReservedDomain } from "@/lib/hosts";
import { prisma } from "@/lib/prisma";

// Bare hostname: labels of letters/digits/hyphens, at least one dot, no scheme/port/path.
const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export async function addDomainAction(siteId: string, formData: FormData) {
  await requireSiteAccess(siteId);
  const domain = String(formData.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  if (!DOMAIN_RE.test(domain)) return { error: "Domaine invalide. Exemple : www.exemple.be" };
  if (isReservedDomain(domain, process.env.NEXT_PUBLIC_APP_DOMAIN)) return { error: "Ce domaine est réservé à la plateforme." };

  try {
    await prisma.customDomain.create({ data: { domain, siteId } });
  } catch (e) {
    // Unique violation, including two concurrent claims of the same domain.
    if ((e as { code?: string }).code === "P2002") return { error: "Ce domaine est déjà relié à un site." };
    throw e;
  }
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
  return { error: null };
}

export async function removeDomainAction(siteId: string, domainId: string) {
  await requireSiteAccess(siteId);
  // siteId in the where clause stops removing another site's domain via a forged id.
  await prisma.customDomain.deleteMany({ where: { id: domainId, siteId } });
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
}
