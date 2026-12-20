import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { SitesCatalog, type CatalogRow } from "./SitesCatalog";

export const metadata: Metadata = { title: "Catalogue" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function SitesPage() {
  const session = await requireAdmin();
  const [sites, clients, pages] = await Promise.all([
    prisma.site.findMany({
      where: { isTrial: false },
      orderBy: [{ isTemplate: "desc" }, { createdAt: "asc" }],
      select: {
        id: true, name: true, tags: true, isTemplate: true, previewToken: true, previewExpiresAt: true,
        owner: { select: { email: true, role: true } },
        source: { select: { name: true } },
      },
    }),
    prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { email: "asc" }, select: { id: true, email: true } }),
    prisma.page.findMany({ orderBy: { slug: "asc" }, select: { siteId: true, slug: true } }),
  ]);

  const rows: CatalogRow[] = sites.map((s) => ({
    id: s.id,
    name: s.name,
    tags: s.tags,
    isTemplate: s.isTemplate,
    ownerEmail: s.owner?.email ?? null,
    ownerIsClient: s.owner?.role === "CLIENT",
    sourceName: s.source?.name ?? null,
    slugs: pages.filter((p) => p.siteId === s.id).map((p) => p.slug),
    previewToken: s.previewToken,
    previewExpiresAt: s.previewExpiresAt?.toISOString() ?? null,
  }));

  const templates = rows.filter((r) => r.isTemplate).length;
  const copies = rows.length - templates;

  return (
    <AppShell
      role={session.role}
      current="/admin/sites"
      heading="Catalogue"
      tail={`${templates} modèle${templates > 1 ? "s" : ""}, ${copies} site${copies > 1 ? "s" : ""} client${copies > 1 ? "s" : ""}.`}
      intro="Dupliquez un modèle pour un client, modifiez-le, envoyez un aperçu."
    >
      <SitesCatalog sites={rows} clients={clients} />
    </AppShell>
  );
}
