import "server-only"; // callers (page.tsx, actions.ts) run requireSiteAccess() first
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { BLANK_PAGE, editorPages, editorSlug, sameStructure, unsafeUrl } from "./slug";

/** One page's Puck data plus every page slug of the site, or null when the site is gone. */
export async function loadEditorPage(siteId: string, slug: string) {
  const [site, all] = await Promise.all([
    prisma.site.findUnique({ where: { id: siteId }, select: { name: true, pages: { where: { slug: { in: [slug, "/"] } }, select: { slug: true, puckData: true } } } }),
    prisma.page.findMany({ where: { siteId }, select: { slug: true } }),
  ]);
  if (!site) return null;
  const data = (s: string) => site.pages.find((p) => p.slug === s)?.puckData as Partial<Data> | undefined;
  return {
    siteName: site.name,
    slugs: editorPages(all.map((p) => p.slug), slug),
    stored: data(slug),
    homeRoot: data("/")?.root?.props as Record<string, unknown> | undefined,
  };
}

/** Writes exactly one (siteId, slug) row; returns the site's domains, whose cached page must be refreshed. */
export async function savePage(siteId: string, slug: string, data: Data) {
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
  return site.domains.map((d) => d.domain);
}
