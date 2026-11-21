import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { LEAD_STATUSES } from "./statuses";
import { ScrapeForms, StatusSelect } from "./ScraperClient";

// Per-request admin data (and soon per-user auth): render on demand instead of prerendering.
export const instant = false;

export default async function ScraperPage({ searchParams }: PageProps<"/admin/scraper">) {
  await requireAdmin(); // the proxy only checks the cookie signature, not sessionVersion
  const { status } = await searchParams;
  const filter = LEAD_STATUSES.find((s) => s === status);
  const leads = await prisma.lead.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: [{ techScore: "asc" }, { createdAt: "desc" }],
    take: 500,
  });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-semibold">B2B Lead Scraper</h1>
        <p className="text-sm text-muted-foreground">OpenStreetMap discovery + website audit. Score below 50 = priority prospect.</p>
      </header>

      <ScrapeForms />

      <nav className="flex gap-2" aria-label="Filter by status">
        {[undefined, ...LEAD_STATUSES].map((s) => (
          <Link
            key={s ?? "ALL"}
            href={s ? `?status=${s}` : "?"}
            aria-current={filter === s ? "page" : undefined}
            className={cn(
              "rounded-lg border border-border px-3 py-1 text-sm",
              filter === s ? "bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {s ?? "All"}
          </Link>
        ))}
        <span className="ml-auto self-center text-sm text-muted-foreground">{leads.length} leads</span>
      </nav>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Audit notes</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">No leads yet. Run a search above.</TableCell>
            </TableRow>
          )}
          {leads.map((l) => (
            <TableRow key={l.id}>
              <TableCell className="align-top">
                <div className="font-medium">{l.companyName}</div>
                <div className="text-xs text-muted-foreground">{[l.category, l.city].filter(Boolean).join(" · ")}</div>
                {l.websiteUrl && (
                  <a href={l.websiteUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                    {l.websiteUrl}
                  </a>
                )}
              </TableCell>
              <TableCell className="align-top">
                <Badge variant={l.techScore < 50 ? "destructive" : l.techScore < 80 ? "secondary" : "default"}>{l.techScore}</Badge>
              </TableCell>
              <TableCell className="align-top text-sm">
                {l.email && <a href={`mailto:${l.email}`} className="block hover:underline">{l.email}</a>}
                {l.phone && <a href={`tel:${l.phone}`} className="block hover:underline">{l.phone}</a>}
                {!l.email && !l.phone && <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="max-w-xs whitespace-normal align-top text-xs text-muted-foreground">{l.auditNotes}</TableCell>
              <TableCell className="align-top">
                <StatusSelect id={l.id} status={l.status} label={`Status for ${l.companyName}`} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  );
}
