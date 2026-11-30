import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { PageLinks } from "@/components/app/PageLinks";
import { chipInverse, chipState, Fill } from "@/components/landing/ui";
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
    <AppShell role={session.role} current="/dashboard" heading="Mes sites" tail={linked ? `${linked} domaine${linked > 1 ? "s" : ""} relié${linked > 1 ? "s" : ""}.` : "aucun domaine relié."} intro="Modifiez vos textes et vos photos, reliez votre domaine, lisez les messages reçus.">
      {sites.length === 0 ? (
        <p className="border border-foreground p-6 leading-relaxed">
          Aucun site ne vous est encore attribué. <span className="text-muted-foreground">Votre agence doit l’associer à votre compte ; il apparaîtra ensuite ici.</span>
        </p>
      ) : (
        <ul className="border-t border-foreground">
          {sites.map((s) => (
            <li key={s.id} className="grid gap-5 border-b border-foreground py-6 md:grid-cols-[1.25fr_1fr] md:items-center md:gap-16">
              <div className="min-w-0">
                <h2 className="text-xl font-bold tracking-tight break-words">{s.name}</h2>
                <p className="mt-1 font-mono text-xs break-all text-muted-foreground">{s.domains.map((d) => d.domain).join(", ") || "aucun domaine relié"}</p>
                {s.pages.length > 1 && <div className="mt-2"><PageLinks siteId={s.id} slugs={s.pages.map((p) => p.slug)} /></div>}
              </div>
              <ul className="flex flex-wrap gap-2 md:justify-end">
                <li><Link href={`/editor/${s.id}`} className={cn(chipInverse, "min-h-9 px-2.5")}><Fill>modifier<span className="sr-only"> {s.name}</span></Fill></Link></li>
                <li><Link href={`/dashboard/sites/${s.id}/domains`} className={chipState}><Fill>domaines<span className="sr-only"> de {s.name}</span></Fill></Link></li>
                <li><Link href={`/dashboard/sites/${s.id}/messages`} className={chipState}><Fill>messages<span className="sr-only"> de {s.name}</span></Fill></Link></li>
              </ul>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
