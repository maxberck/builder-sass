import Link from "next/link";
import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { textLink } from "@/components/landing/ui";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle, segments, segmentState } from "@/components/ui/pills";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { auditNotesFr, LEAD_STATUSES, STATUS_LABELS } from "./statuses";
import { ScrapeForms, StatusSelect } from "./ScraperClient";

export const metadata: Metadata = { title: "Prospection" };

// Per-request admin data (and soon per-user auth): render on demand instead of prerendering.
export const instant = false;

export default async function ScraperPage({ searchParams }: PageProps<"/admin/scraper">) {
  const session = await requireAdmin(); // the proxy only checks the cookie signature, not sessionVersion
  const { status } = await searchParams;
  const filter = LEAD_STATUSES.find((s) => s === status);
  const leads = await prisma.lead.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: [{ techScore: "asc" }, { createdAt: "desc" }],
    take: 500,
  });

  const count = `${leads.length} prospect${leads.length > 1 ? "s" : ""}`;

  return (
    <AppShell
      role={session.role}
      current="/admin/scraper"
      heading="Prospection"
      tail="OpenStreetMap + audit."
      intro="Trouvez des entreprises par secteur et par ville, ou auditez une liste de sites. Une note sous 50 désigne un prospect prioritaire."
    >
      <ScrapeForms />

      <section aria-labelledby="prospects-title">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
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
          </nav>
        </div>

        {leads.length === 0 ? (
          <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>
            {filter ? "Aucun prospect avec ce statut." : "Aucun prospect pour le moment. Lancez une recherche ci-dessus."}
          </p>
        ) : (
          <Table className="md:table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="w-20">Note</TableHead>
                <TableHead scope="col">Entreprise</TableHead>
                <TableHead scope="col">Contact</TableHead>
                <TableHead scope="col">Audit</TableHead>
                <TableHead scope="col" className="w-36">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>
                    <Badge variant={l.techScore < 50 ? "default" : "outline"} className={cn("tabular-nums", l.techScore >= 80 && "text-muted-foreground")}>
                      {l.techScore < 50 && <span aria-hidden className="size-1.5 rounded-full bg-background" />}
                      {l.techScore}
                      {l.techScore < 50 && <span className="sr-only"> prioritaire</span>}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{l.companyName}</div>
                    <div className="text-xs text-muted-foreground">{[l.category, l.city].filter(Boolean).join(" · ")}</div>
                    {l.websiteUrl && (
                      <a href={l.websiteUrl} target="_blank" rel="noreferrer" className={`${textLink} text-xs break-all`}>
                        {l.websiteUrl}
                      </a>
                    )}
                  </TableCell>
                  <TableCell>
                    {l.email && <a href={`mailto:${l.email}`} className={`${textLink} break-all`}>{l.email}</a>}
                    {l.phone && <a href={`tel:${l.phone}`} className={`${textLink} block`}>{l.phone}</a>}
                    {!l.email && !l.phone && <span className="text-muted-foreground">Aucun contact</span>}
                  </TableCell>
                  <TableCell className="text-xs leading-relaxed text-muted-foreground">{l.auditNotes && auditNotesFr(l.auditNotes)}</TableCell>
                  <TableCell>
                    <StatusSelect id={l.id} status={l.status} label={`Statut de ${l.companyName}`} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </AppShell>
  );
}
