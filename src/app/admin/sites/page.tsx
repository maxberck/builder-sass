import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/authorization";
import { firstImage } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { SitesCatalog, type CatalogRow } from "./SitesCatalog";

export const metadata: Metadata = { title: "Catalogue des sites" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function SitesPage() {
  await requireAdmin();
  const [sites, users] = await Promise.all([
    prisma.site.findMany({
      orderBy: [{ isTemplate: "desc" }, { createdAt: "asc" }],
      select: {
        id: true, name: true, tags: true, isTemplate: true, previewToken: true, previewExpiresAt: true,
        owner: { select: { id: true, email: true, role: true } },
        source: { select: { name: true } },
        domains: { select: { domain: true } },
        pages: { where: { slug: "/" }, select: { puckData: true } },
        _count: { select: { pages: true } },
      },
    }),
    prisma.user.findMany({ orderBy: [{ role: "asc" }, { email: "asc" }], select: { id: true, email: true, role: true } }),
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
    pageCount: s._count.pages,
    thumbnail: firstImage(s.pages[0]?.puckData),
    previewToken: s.previewToken,
    previewExpiresAt: s.previewExpiresAt?.toISOString() ?? null,
  }));

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Catalogue des sites</h1>
          <p className="text-sm text-muted-foreground">Modèles et sites clients : classer, dupliquer pour un client, partager un aperçu.</p>
        </div>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin/clients" className="underline underline-offset-4 hover:no-underline">Clients</Link>
          <Link href="/dashboard" className="underline underline-offset-4 hover:no-underline">Tableau de bord</Link>
        </nav>
      </header>
      <SitesCatalog sites={rows} users={users} />
    </main>
  );
}
