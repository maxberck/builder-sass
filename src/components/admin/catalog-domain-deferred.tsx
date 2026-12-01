// DEFERRED: available in the codebase for future client features, intentionally unused right now.
// Domain parts of the admin catalog (/admin/sites), removed from its cards and search on 2026-12-01 because every
// template belongs to the admin. Nothing in the app imports this file (catalog.test.ts checks it). The domain feature
// itself is live: /dashboard/sites/[siteId]/domains, its actions, the `CustomDomain` model and src/proxy.ts.
//
// To bring it back:
// 1. src/app/admin/sites/page.tsx: select `domains: { select: { domain: true } }` and add
//    `domains: s.domains.map((d) => d.domain)` to the rows (+ `domains: string[]` in `CatalogRow`).
// 2. SitesCatalog.tsx: render <CatalogDomains> among the card's pills and <CatalogDomainsLink> beside « Messages ».
// 3. src/lib/catalog.ts: OR `matchesDomain(s.domains, q)` into `filterSites`.
import Link from "next/link";
import { microPill, pillLink } from "@/components/ui/pills";

/** Connected domains, one pill each. */
export function CatalogDomains({ domains }: { domains: string[] }) {
  return domains.map((d) => <li key={d} className={`${microPill} break-all`}>{d}</li>);
}

/** Link to the site's domain page. */
export function CatalogDomainsLink({ siteId, siteName }: { siteId: string; siteName: string }) {
  return (
    <Link href={`/dashboard/sites/${siteId}/domains`} className={pillLink}>
      Domaines<span className="sr-only"> de {siteName}</span>
    </Link>
  );
}

/** Domains are stored lowercase. An empty search matches nothing: it is OR-ed with the other fields. */
export function matchesDomain(domains: string[], q: string) {
  const needle = q.trim().toLowerCase();
  return !!needle && domains.some((d) => d.includes(needle));
}
