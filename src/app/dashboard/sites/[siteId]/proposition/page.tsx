import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { SitePreview } from "@/components/app/SitePreview";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle, segments, segmentState } from "@/components/ui/pills";
import { editorSlug, pageLabel } from "@/app/editor/[siteId]/slug";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { loadProposal } from "@/lib/proposals";
import { cn } from "@/lib/utils";
import { ProposalDecision } from "./ProposalDecision";

export const metadata: Metadata = { title: "Proposition de modification" };

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Brussels" });

/** The pending (or last decided) proposal of the site: current and proposed version side by side, then the owner's decision. */
export default async function ProposalPage({ params, searchParams }: PageProps<"/dashboard/sites/[siteId]/proposition">) {
  const { siteId } = await params;
  const { session } = await requireSiteAccess(siteId);
  const [site, proposal] = await Promise.all([prisma.site.findUnique({ where: { id: siteId }, select: { name: true } }), loadProposal(siteId)]);
  if (!site || !proposal) notFound();

  const slugs = Object.keys(proposal.pages).sort();
  const asked = editorSlug((await searchParams).slug);
  const slug = slugs.includes(asked) ? asked : slugs[0];
  const pending = proposal.status === "PENDING";
  const stale = proposal.stale.length > 0;
  const base = `/dashboard/sites/${siteId}`;
  const q = slug === "/" ? "" : `slug=${encodeURIComponent(slug)}`;
  const by = proposal.authorName ? ` par ${proposal.authorName}` : "";

  return (
    <AppShell
      role={session.role}
      current={`${base}/proposition`}
      heading="Proposition"
      tail={site.name}
      intro={pending
        ? `Proposée${by} le ${dateFmt.format(proposal.updatedAt)}. Votre site en ligne ne change pas tant que vous ne l’acceptez pas.`
        : `${proposal.status === "ACCEPTED" ? "Proposition acceptée" : "Proposition refusée"} le ${dateFmt.format(proposal.decidedAt ?? proposal.updatedAt)}.`}
      site={{ id: siteId, name: site.name, proposal: true }}
    >
      {pending && (
        <section aria-labelledby="decision" className={cn(card, "space-y-4 p-5 sm:p-7")}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="decision" className={cardTitle}>Votre décision</h2>
            <Badge variant="outline">{stale ? "Obsolète" : "Proposition en attente"}</Badge>
          </div>
          <p className="leading-relaxed text-muted-foreground">
            {slugs.length > 1 ? `${slugs.length} pages modifiées : ${slugs.map(pageLabel).join(", ")}.` : `Page modifiée : ${pageLabel(slugs[0])}.`}{" "}
            Accepter publie toutes ces pages en une fois ; refuser laisse votre site tel quel.
          </p>
          {stale && <p role="alert" className="font-medium">Vous avez publié depuis cette proposition : elle ne peut plus être appliquée</p>}
          {session.role === "CLIENT" ? (
            <ProposalDecision siteId={siteId} stale={stale} seenAt={proposal.updatedAt.getTime()} />
          ) : (
            <p className="text-sm text-muted-foreground">Seul le client peut accepter ou refuser.</p>
          )}
        </section>
      )}

      {pending && (
        <section aria-label="Comparaison" className="space-y-5">
          {slugs.length > 1 && (
            <nav aria-label="Pages proposées">
              <ul className={segments}>
                {slugs.map((s) => (
                  <li key={s}>
                    <a href={`${base}/proposition${s === "/" ? "" : `?slug=${encodeURIComponent(s)}`}`} aria-current={s === slug ? "page" : undefined} className={segmentState}>{pageLabel(s)}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            {([["Version actuelle", `${base}/apercu${q ? `?${q}` : ""}`], ["Version proposée", `${base}/apercu?${q ? `${q}&` : ""}version=proposition`]] as const).map(([title, src]) => (
              <figure key={title} className={cn(card, "min-w-0 space-y-3 p-4 sm:p-5")}>
                <figcaption className={cardTitle}>{title}</figcaption>
                <SitePreview key={src} siteId={siteId} src={src} className="h-72 rounded-2xl border border-foreground/10 sm:h-96" />
              </figure>
            ))}
          </div>
        </section>
      )}
    </AppShell>
  );
}
