import { Render } from "@measured/puck/rsc";
import type { Metadata } from "next";
import { puckConfig, type PuckData } from "@/config/puck.config";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { loadProposal } from "@/lib/proposals";
import { editorSlug, safeUrls } from "@/app/editor/[siteId]/slug";

export const metadata: Metadata = { title: "Aperçu", robots: { index: false, follow: false } };

// Per-request, behind the site's own guard: render on demand.
export const instant = false;

/** One page of the site, read only (home by default): what SitePreview.tsx draws. `?version=proposition`: the pending proposal's. */
export default async function SiteImagePage({ params, searchParams }: PageProps<"/dashboard/sites/[siteId]/apercu">) {
  const { siteId } = await params;
  await requireSiteAccess(siteId);
  const query = await searchParams;
  const slug = editorSlug(query.slug);
  let data: PuckData | undefined;
  if (query.version === "proposition") {
    const proposal = await loadProposal(siteId);
    data = proposal?.status === "PENDING" ? (proposal.pages[slug]?.data as unknown as PuckData | undefined) : undefined;
  } else {
    const page = await prisma.page.findUnique({ where: { siteId_slug: { siteId, slug } }, select: { puckData: true } });
    data = page?.puckData as unknown as PuckData | undefined;
  }
  return data?.content?.length ? <Render config={puckConfig} data={safeUrls(data)} /> : null;
}
