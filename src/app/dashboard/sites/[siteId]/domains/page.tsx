import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSiteAccess } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { removeDomainAction } from "./actions";
import { AddDomainForm } from "./AddDomainForm";

// Per-request, per-user data: render on demand instead of prerendering.
export const instant = false;

// shortcut: placeholder IP until the production server IP is set in DNS_A_RECORD_IP.
const A_RECORD_IP = process.env.DNS_A_RECORD_IP ?? "203.0.113.10";

export default async function DomainsPage({ params }: PageProps<"/dashboard/sites/[siteId]/domains">) {
  const { siteId } = await params;
  await requireSiteAccess(siteId);
  const site = await prisma.site.findUnique({ where: { id: siteId }, include: { domains: true } });
  if (!site) notFound();
  const cnameTarget = process.env.NEXT_PUBLIC_APP_DOMAIN ?? "your-app-domain.com";

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Domains — {site.name}</h1>
        <p className="text-sm text-muted-foreground">Connect your own domain to this website.</p>
      </header>

      <AddDomainForm siteId={site.id} />

      <ul className="divide-y divide-border rounded-xl border border-border">
        {site.domains.length === 0 && <li className="p-4 text-sm text-muted-foreground">No domains yet.</li>}
        {site.domains.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm">{d.domain}</span>
              <Badge variant={d.verified ? "default" : "secondary"}>{d.verified ? "Verified" : "Pending DNS"}</Badge>
            </div>
            <form action={removeDomainAction.bind(null, site.id, d.id)}>
              <Button type="submit" variant="destructive" size="sm">Remove</Button>
            </form>
          </li>
        ))}
      </ul>

      <section className="space-y-3 rounded-xl border border-border p-4 text-sm">
        <h2 className="font-medium">DNS instructions</h2>
        <p className="text-muted-foreground">At your domain registrar, add these records:</p>
        <table className="w-full text-left font-mono">
          <thead className="text-muted-foreground">
            <tr><th className="py-1">Type</th><th>Name</th><th>Value</th><th>Use for</th></tr>
          </thead>
          <tbody>
            <tr><td className="py-1">A</td><td>@</td><td>{A_RECORD_IP}</td><td className="font-sans">example.com</td></tr>
            <tr><td className="py-1">CNAME</td><td>www</td><td>{cnameTarget}</td><td className="font-sans">www.example.com</td></tr>
          </tbody>
        </table>
        <p className="text-muted-foreground">DNS changes can take up to 48 hours to propagate.</p>
      </section>
    </main>
  );
}
