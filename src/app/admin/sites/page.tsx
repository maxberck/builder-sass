import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/authorization";
import { firstImage } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { SitesCatalog, type CatalogRow } from "./SitesCatalog";

export const metadata: Metadata = { title: "Catalogue" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function SitesPage() {
  const session = await requireAdmin();
  const [sites, users, pages] = await Promise.all([
    prisma.site.findMany({
      orderBy: [{ isTemplate: "desc" }, { createdAt: "asc" }],
      select: {
        id: true, name: true, tags: true, isTemplate: true, previewToken: true, previewExpiresAt: true,
        owner: { select: { id: true, email: true, role: true } },
        source: { select: { name: true } },
        domains: { select: { domain: true } },
        pages: { where: { slug: "/" }, select: { puckData: true } },
      },
    }),
    prisma.user.findMany({ orderBy: [{ role: "asc" }, { email: "asc" }], select: { id: true, email: true, role: true } }),
    prisma.page.findMany({ orderBy: { slug: "asc" }, select: { siteId: true, slug: true } }),
  ]);

  // Only the thumbnail URL leaves the server, never the page JSON.
  const rows: CatalogRow[] = sites.map((s) => ({
    id: s.id,
    name: s.name,
    tags: s.tags,
    isTemplate: s.isTemplate,
    ownerId: s.owner?.id ?? null,
    ownerEmail: s.owner?.email ?? null,
    ownerIsClient: s.owner?.role === "CLIENT",
    sourceName: s.source?.name ?? null,
    domains: s.domains.map((d) => d.domain),
    slugs: pages.filter((p) => p.siteId === s.id).map((p) => p.slug),
    thumbnail: firstImage(s.pages[0]?.puckData),
    previewToken: s.previewToken,
    previewExpiresAt: s.previewExpiresAt?.toISOString() ?? null,
  }));

  const templates = rows.filter((r) => r.isTemplate).length;
  const clients = rows.length - templates;

  return (
    <AppShell
      role={session.role}
      current="/admin/sites"
      heading="Catalogue"
      tail={`${templates} modèle${templates > 1 ? "s" : ""}, ${clients} site${clients > 1 ? "s" : ""} client${clients > 1 ? "s" : ""}.`}
      intro="Dupliquez un modèle pour un client, attribuez le site, envoyez un aperçu."
    >
      <SitesCatalog sites={rows} users={users} />
    </AppShell>
  );
}
