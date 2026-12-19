import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { card, cardTitle } from "@/components/ui/pills";
import { requireSiteAccess } from "@/lib/authorization";
import { domainToken, txtName } from "@/lib/domain-verify";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { removeDomainAction } from "./actions";
import { AddDomainForm } from "./AddDomainForm";
import { VerifyDomainButton } from "./VerifyDomainButton";

export const metadata: Metadata = { title: "Domaines" };

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

// shortcut: placeholder IP until the production server IP is set in DNS_A_RECORD_IP.
const A_RECORD_IP = process.env.DNS_A_RECORD_IP ?? "203.0.113.10";

export default async function DomainsPage({ params }: PageProps<"/dashboard/sites/[siteId]/domains">) {
  const { siteId } = await params;
  const { session } = await requireSiteAccess(siteId);
  const site = await prisma.site.findUnique({ where: { id: siteId }, include: { domains: true } });
  if (!site || site.isTrial) notFound();
  const cnameTarget = process.env.NEXT_PUBLIC_APP_DOMAIN ?? "your-app-domain.com";

  return (
    <AppShell
      role={session.role}
      current={`/dashboard/sites/${siteId}/domains`}
      heading="Domaines"
      tail={site.name}
      intro="Reliez un nom de domaine à ce site : ajoutez-le ci-dessous, créez chez votre registrar l’enregistrement TXT qui prouve qu’il est à vous, puis les deux enregistrements DNS. Le site n’est servi sur ce domaine qu’une fois vérifié."
      site={{ id: siteId, name: site.name }}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
        <div className="min-w-0 space-y-5 lg:space-y-6">
          <AddDomainForm siteId={site.id} />
          {site.domains.length === 0 ? (
            <p className={cn(card, "p-5 text-muted-foreground sm:p-7")}>Aucun domaine relié pour le moment.</p>
          ) : (
            <ul className={cn(card, "divide-y divide-foreground/10 px-5 py-2 sm:px-7")}>
              {site.domains.map((d) => (
                <li key={d.id} className="space-y-3 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="font-medium break-all">{d.domain}</span>
                      <Badge variant="outline">{d.verified && <span aria-hidden className="size-1.5 rounded-full bg-cobalt" />}{d.verified ? "Vérifié" : "Propriété à prouver"}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!d.verified && <VerifyDomainButton siteId={site.id} domainId={d.id} domain={d.domain} />}
                      <form action={removeDomainAction.bind(null, site.id, d.id)}>
                        <Button type="submit" variant="outline" size="sm">Retirer<span className="sr-only"> {d.domain}</span></Button>
                      </form>
                    </div>
                  </div>
                  {!d.verified && (
                    // The site is served on this domain only once this record proves the client controls it.
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-muted px-3.5 py-2.5 font-mono text-xs">
                      <dt className="text-muted-foreground">TXT</dt><dd className="break-all">{txtName(d.domain)}</dd>
                      <dt className="text-muted-foreground">Valeur</dt><dd className="break-all">{domainToken(site.id, d.domain)}</dd>
                    </dl>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <section aria-labelledby="dns-title" className={cn(card, "min-w-0 p-5 sm:p-7")}>
          <h2 id="dns-title" className={cardTitle}>Enregistrements DNS</h2>
          <table className="mt-4 w-full text-left text-sm">
            <caption className="sr-only">Enregistrements à créer chez le registrar</caption>
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Type</th>
                <th scope="col" className="py-2 pr-4 font-medium">Nom</th>
                <th scope="col" className="py-2 pr-4 font-medium">Valeur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10 border-t border-foreground/10 font-mono text-xs">
              <tr><td className="py-3 pr-4">A</td><td className="pr-4">@</td><td className="break-all">{A_RECORD_IP}</td></tr>
              <tr><td className="py-3 pr-4">CNAME</td><td className="pr-4">www</td><td className="break-all">{cnameTarget}</td></tr>
            </tbody>
          </table>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            A pour exemple.be, CNAME pour www.exemple.be. La propagation peut prendre jusqu’à 48 heures.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
