import Link from "next/link";
import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { textLink } from "@/components/landing/ui";
import { card, cardTitle, segments, segmentState } from "@/components/ui/pills";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { LEAD_STATUSES, STATUS_LABELS } from "./statuses";
import { LeadBoard, ScrapeForms } from "./ScraperClient";

export const metadata: Metadata = { title: "Prospection" };

// Per-request admin data (and soon per-user auth): render on demand instead of prerendering.
export const instant = false;

export default async function ScraperPage({ searchParams }: PageProps<"/admin/scraper">) {
  const session = await requireAdmin(); // the proxy only checks the cookie signature, not sessionVersion
  const { status } = await searchParams;
  const filter = LEAD_STATUSES.find((s) => s === status);
  const leads = await prisma.lead.findMany({
    where: filter ? { status: filter } : { status: { not: "CLOSED" } }, // a closed business only shows under its own filter
    orderBy: [{ techScore: "asc" }, { createdAt: "desc" }],
    take: 5000,
  });

  const count = `${leads.length} prospect${leads.length > 1 ? "s" : ""}`;

  return (
    <AppShell
      role={session.role}
      current="/admin/scraper"
      heading="Prospection"
      tail="OpenStreetMap + audit."
      intro="Trouvez des entreprises par secteur et par ville, ou auditez une liste de sites. Les prospects sont classés du plus prometteur au moins prometteur."
    >
      <ScrapeForms />

      <section aria-labelledby="prospects-title" className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="prospects-title" className={cardTitle}>Prospects</h2>
          <nav className="flex flex-wrap items-center gap-3" aria-label="Filtrer par statut">
            <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
            <div className={segments}>
              {[undefined, ...LEAD_STATUSES].map((s) => (
                <Link key={s ?? "ALL"} href={s ? `?status=${s}` : "?"} aria-current={filter === s ? "page" : undefined} className={segmentState}>
                  {s ? STATUS_LABELS[s] : "Tous"}
                </Link>
              ))}
            </div>
            {/* Plain link: a route handler download, not a page. */}
            <a href="/api/admin/leads" download className={`${textLink} text-sm`}>Exporter en JSON</a>
          </nav>
        </div>

        {leads.length === 0 ? (
          <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>
            {filter ? "Aucun prospect avec ce statut." : "Aucun prospect pour le moment. Lancez une recherche ci-dessus."}
          </p>
        ) : (
          <LeadBoard leads={leads} />
        )}
      </section>
    </AppShell>
  );
}
