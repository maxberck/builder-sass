import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { PageLinks } from "@/components/app/PageLinks";
import { SitePreview } from "@/components/app/SitePreview";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle, microPill, pillOutline, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { homePath } from "@/lib/auth";
import { requireUser } from "@/lib/authorization";
import { modelName, orderHref } from "@/lib/demo";
import { openOrder } from "@/lib/order-store";
import { prisma } from "@/lib/prisma";
import { ensureTrial } from "@/lib/trial";
import { TrialCard } from "./TrialCard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes sites" };

// Per-request user data: render on demand instead of prerendering.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeZone: "Europe/Brussels" });

export default async function DashboardPage() {
  const session = await requireUser();
  // Here and not in the proxy: the cookie's role can be stale, and requireAdmin() sends a demoted admin back here (loop).
  if (session.role === "ADMIN") redirect(homePath("ADMIN"));
  // The trial is created here, on the first visit; a failed clone (missing seed) only costs the card.
  const trialFailed = await ensureTrial(session.uid).then(() => false, () => true);
  const [me, all, order] = await Promise.all([prisma.user.findUnique({ where: { id: session.uid }, select: { firstName: true, guideStep: true } }), prisma.site.findMany({
    where: { ownerId: session.uid },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, isTrial: true, domains: { select: { domain: true } }, pages: { select: { slug: true }, orderBy: { slug: "asc" } }, proposal: { select: { status: true } } },
  }), openOrder(session.uid)]);
  const trial = all.find((s) => s.isTrial);
  const sites = all.filter((s) => !s.isTrial);
  const hello = me?.firstName ? `Bonjour ${me.firstName}. ` : "";

  const linked = sites.reduce((n, s) => n + s.domains.length, 0);

  return (
    <AppShell role={session.role} current="/dashboard" heading="Mes sites" tail={linked ? `${linked} domaine${linked > 1 ? "s" : ""} relié${linked > 1 ? "s" : ""}.` : "Aucun domaine relié."} intro={`${hello}${trial ? "Essayez un modèle ici : rien n’est mis en ligne." : sites.length === 0 ? (order ? "Suivez votre commande ici." : "Choisissez un modèle pour commander votre site.") : "Modifiez vos textes et vos photos, reliez votre domaine, lisez les messages reçus."}`}>
      {trialFailed && <p role="status" className={cn(card, "mb-5 p-5")}>Votre site d’essai n’a pas pu être préparé. Réessayez dans un instant.</p>}
      {trial && <div className="mb-5"><TrialCard site={trial} guideStep={me?.guideStep ?? null} /></div>}
      {sites.length === 0 ? (
        order ? (
          <div className={cn(card, "space-y-3 p-6 sm:p-8")}>
            <h2 className={cn(cardTitle, "text-xl sm:text-2xl")}>{order.status === "IN_PROGRESS" ? "Votre site est en préparation" : "Commande reçue"}</h2>
            <p className="text-muted-foreground">{modelName(order.demoId)}, commandé le {dateFmt.format(order.createdAt)}.</p>
            <Link href={orderHref()} className={pillSecondary}>Voir ma commande</Link>
          </div>
        ) : trial ? null : (
          <div className={cn(card, "space-y-4 p-6 leading-relaxed sm:p-8")}>
            <p>Vous n’avez pas encore de site.</p>
            <Link href="/#exemples" className={pillPrimary}>Choisir un modèle</Link>
          </div>
        )
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {sites.map((s, i) => (
            // An odd last card (the only one, usually) takes the whole row.
            <li key={s.id} className={cn(card, "flex min-w-0 flex-col gap-5 p-5 sm:p-7", i === sites.length - 1 && i % 2 === 0 && "md:col-span-2")}>
              <SitePreview siteId={s.id} className="h-52 rounded-2xl border border-foreground/10 sm:h-72" />
              <div className="flex flex-wrap items-center gap-2">
                <h2 className={cn(cardTitle, "text-xl sm:text-2xl")}>{s.name}</h2>
                {s.proposal?.status === "PENDING" && <Badge>Proposition en attente</Badge>}
              </div>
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
                {s.proposal?.status === "PENDING" && (
                  <li><Link href={`/dashboard/sites/${s.id}/proposition`} className={pillOutline}>Voir la proposition<span className="sr-only"> pour {s.name}</span></Link></li>
                )}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
