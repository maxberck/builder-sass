"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Bare hostname: labels of letters/digits/hyphens, at least one dot, no scheme/port/path.
const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

// shortcut: any logged-in user can attach/detach domains on any site (no User↔Site ownership yet). Add an ownership check once sites belong to users.
export async function addDomainAction(siteId: string, formData: FormData) {
  await requireUser();
  const domain = String(formData.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  if (!DOMAIN_RE.test(domain)) return { error: "Enter a valid domain, e.g. www.example.com" };
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN?.toLowerCase();
  if (domain === appDomain) return { error: "That domain is reserved." };

  const existing = await prisma.customDomain.findUnique({ where: { domain } });
  if (existing) return { error: "This domain is already connected to a site." };

  await prisma.customDomain.create({ data: { domain, siteId } });
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
  return { error: null };
}

export async function removeDomainAction(siteId: string, domainId: string) {
  await requireUser();
  // siteId in the where clause stops removing another site's domain via a forged id.
  await prisma.customDomain.deleteMany({ where: { id: domainId, siteId } });
  revalidatePath(`/dashboard/sites/${siteId}/domains`);
}
