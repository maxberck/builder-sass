import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { StyleGrants } from "@/components/admin/StyleGrants";
import { requireAdmin } from "@/lib/authorization";
import { FEATURED_STYLE_KEYS } from "@/lib/featured-styles";
import { prisma } from "@/lib/prisma";
import { styleCatalog } from "../../editor/[siteId]/styles";

export const metadata: Metadata = { title: "Styles" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function StylesPage() {
  const session = await requireAdmin();
  const grants = await prisma.styleGrant.findMany({ where: { userId: null }, select: { key: true } });
  return (
    <AppShell role={session.role} current="/admin/styles" heading="Styles" tail="Débloqués pour tous les clients.">
      <p className="text-sm text-muted-foreground">Les styles des 5 démos sont toujours disponibles. Cocher un autre style l’ajoute au carrousel de tous les clients.</p>
      <StyleGrants catalog={styleCatalog()} featured={[...FEATURED_STYLE_KEYS]} granted={grants.map((g) => g.key)} userId={null} />
    </AppShell>
  );
}
