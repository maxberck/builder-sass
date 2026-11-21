import { notFound } from "next/navigation";
import { canAccessSite, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Kept out of auth.ts so src/proxy.ts (which imports auth.ts) never bundles Prisma.
/** Logged-in user allowed on this site, else 404 (doesn't reveal whether the site exists). */
export async function requireSiteAccess(siteId: string) {
  const session = await requireUser();
  const site = await prisma.site.findUnique({ where: { id: siteId }, select: { id: true, ownerId: true } });
  if (!site || !canAccessSite(session, site.ownerId)) notFound();
  return { session, site };
}
