import "server-only"; // callers (page.tsx, actions.ts) run requireSiteAccess() first
import type { Data } from "@measured/puck";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { BLOCK_TYPES } from "@/config/slots";
import { validateSlotTree } from "@/lib/slot-tree";
import { firstForbidden } from "@/lib/style-keys";
import { BLANK_PAGE, editorPages, editorSlug, sameStructure, unsafeUrl } from "./slug";

/** One page's Puck data plus every page slug of the site, or null when the site is gone. */
export async function loadEditorPage(siteId: string, slug: string) {
  const [site, all] = await Promise.all([
    prisma.site.findUnique({ where: { id: siteId }, select: { name: true, pages: { where: { slug: { in: [slug, "/"] } }, select: { slug: true, puckData: true, delivered: true } } } }),
    prisma.page.findMany({ where: { siteId }, select: { slug: true } }),
  ]);
  if (!site) return null;
  const data = (s: string) => site.pages.find((p) => p.slug === s)?.puckData as Partial<Data> | undefined;
  return {
    siteName: site.name,
    slugs: editorPages(all.map((p) => p.slug), slug),
    stored: data(slug),
    /** The open page differs from what the client received: « Revenir au design d'origine » can bring it back. */
    restorable: site.pages.some((p) => p.slug === slug && p.delivered != null && JSON.stringify(p.delivered) !== JSON.stringify(p.puckData)),
    homeRoot: data("/")?.root?.props as Record<string, unknown> | undefined,
  };
}

/** Every check a page save must pass (slug, URLs, locked structure). Returns the site's domains and the stored page. */
export async function checkPage(siteId: string, slug: string, data: Data, allowed?: ReadonlySet<string>) {
  if (editorSlug(slug) !== slug || !Array.isArray(data?.content)) throw new Error("Invalid page payload");
  validateSlotTree(data, BLOCK_TYPES);
  if (unsafeUrl(data) !== null) throw new Error("Lien non autorisé (javascript:, data:…)");
  if (allowed && firstForbidden(data, allowed) !== null) throw new Error("Ce style n'est pas disponible.");

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    include: { domains: true, pages: { where: { slug }, select: { puckData: true } } },
  });
  if (!site) throw new Error("Site not found");
  // Section order is locked for every role: only content changes are accepted (same as the editor page's fallback).
  const stored = site.pages[0]?.puckData;
  const blocks = (stored as Partial<Data> | undefined)?.content;
  if (!sameStructure(blocks?.length ? (blocks as typeof BLANK_PAGE) : BLANK_PAGE, data.content, data.zones)) {
    throw new Error("La structure de la page est verrouillée");
  }
  return { domains: site.domains.map((d) => d.domain), stored };
}

/** Writes exactly one (siteId, slug) row; returns the site's domains, whose cached page must be refreshed.
 *  `delivered`: an admin's publish, which becomes the version « Revenir au design d'origine » brings back. */
export async function savePage(siteId: string, slug: string, data: Data, delivered = false, allowed?: ReadonlySet<string>) {
  const { domains } = await checkPage(siteId, slug, data, allowed);
  await prisma.page.upsert(pageUpsert(siteId, slug, data, delivered));
  return domains;
}

/** The publish write, shared with acceptProposal. */
export function pageUpsert(siteId: string, slug: string, data: Data, delivered = false) {
  const puckData = data as unknown as Prisma.InputJsonValue;
  const written = delivered ? { puckData, delivered: puckData } : { puckData };
  return {
    where: { siteId_slug: { siteId, slug } },
    update: { ...written, published: true },
    create: { siteId, slug, title: data.root?.props?.title || "Home", ...written, published: true },
  };
}

/** Puts the delivered version back live. Null when the page has none (sites delivered before it was recorded). */
export async function restoreDelivered(siteId: string, slug: string) {
  const site = await prisma.site.findUnique({
    where: { id: siteId },
    select: { domains: { select: { domain: true } }, pages: { where: { slug }, select: { delivered: true } } },
  });
  const page = site?.pages[0];
  if (!site || !page?.delivered) return null;
  await prisma.page.update({ where: { siteId_slug: { siteId, slug } }, data: { puckData: page.delivered as Prisma.InputJsonValue, published: true } });
  return site.domains.map((d) => d.domain);
}
