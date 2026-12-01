import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { puckConfig, type PuckData } from "@/config/puck.config";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Aperçu", robots: { index: false, follow: false } };

// Per-request, behind the site's own guard: render on demand.
export const instant = false;

/** The site's home page, read only: what SitePreview.tsx draws on the cards. */
export default async function SiteImagePage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  await requireSiteAccess(siteId);
  const page = await prisma.page.findUnique({ where: { siteId_slug: { siteId, slug: "/" } }, select: { puckData: true } });
  const data = page?.puckData as unknown as PuckData | undefined;
  return data?.content?.length ? <Render config={puckConfig} data={data} /> : null;
}
