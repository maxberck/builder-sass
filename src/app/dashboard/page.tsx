import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { PageLinks } from "@/components/app/PageLinks";
import { SitePreview } from "@/components/app/SitePreview";
import { card, cardTitle, microPill, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { homePath } from "@/lib/auth";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes sites" };

// Per-request user data: render on demand instead of prerendering.
export const instant = false;

export default async function DashboardPage() {
  const session = await requireUser();
  // Here and not in the proxy: the cookie's role can be stale, and requireAdmin() sends a demoted admin back here (loop).
  if (session.role === "ADMIN") redirect(homePath("ADMIN"));
  const sites = await prisma.site.findMany({
    where: { ownerId: session.uid },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, domains: { select: { domain: true } }, pages: { select: { slug: true }, orderBy: { slug: "asc" } } },
  });

  const linked = sites.reduce((n, s) => n + s.domains.length, 0);

  return (
    <AppShell role={session.role} current="/dashboard" heading="Mes sites" tail={linked ? `${linked} domaine${linked > 1 ? "s" : ""} relié${linked > 1 ? "s" : ""}.` : "Aucun domaine relié."} intro="Modifiez vos textes et vos photos, reliez votre domaine, lisez les messages reçus.">
      {sites.length === 0 ? (
        <p className={cn(card, "p-6 leading-relaxed sm:p-8")}>
          Aucun site ne vous est encore attribué. <span className="text-muted-foreground">Votre agence doit l’associer à votre compte ; il apparaîtra ensuite ici.</span>
        </p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {sites.map((s, i) => (
            // An odd last card (the only one, usually) takes the whole row.
            <li key={s.id} className={cn(card, "flex min-w-0 flex-col gap-5 p-5 sm:p-7", i === sites.length - 1 && i % 2 === 0 && "md:col-span-2")}>
              <SitePreview siteId={s.id} className="h-52 rounded-2xl border border-foreground/10 sm:h-72" />
              <h2 className={cn(cardTitle, "text-xl sm:text-2xl")}>{s.name}</h2>
              <ul aria-label="Domaines reliés" className="flex flex-wrap gap-1.5">
                {s.domains.map((d) => <li key={d.domain} className={cn(microPill, "break-all")}>{d.domain}</li>)}
                {s.domains.length === 0 && <li className={microPill}>Aucun domaine relié</li>}
              </ul>
              {s.pages.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Pages</p>
                  <PageLinks siteId={s.id} slugs={s.pages.map((p) => p.slug)} />
                </div>
              )}
              <ul className="mt-auto flex flex-wrap gap-1.5 pt-2 sm:gap-2">
                <li><a href={`/editor/${s.id}`} className={pillPrimary}>Modifier<span className="sr-only"> {s.name}</span></a></li>
                <li><Link href={`/dashboard/sites/${s.id}/domains`} className={pillSecondary}>Domaines<span className="sr-only"> de {s.name}</span></Link></li>
                <li><Link href={`/dashboard/sites/${s.id}/messages`} className={pillSecondary}>Messages<span className="sr-only"> de {s.name}</span></Link></li>
              </ul>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
