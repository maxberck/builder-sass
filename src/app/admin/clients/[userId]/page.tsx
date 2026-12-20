import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { SitePreview } from "@/components/app/SitePreview";
import { StyleGrants } from "@/components/admin/StyleGrants";
import { Badge } from "@/components/ui/badge";
import { FEATURED_STYLE_KEYS } from "@/lib/featured-styles";
import { styleCatalog } from "../../../editor/[siteId]/styles";
import { card, cardTitle, microPill, pillLink, pillSecondary } from "@/components/ui/pills";
import { requireAdmin } from "@/lib/authorization";
import { demoHref, featuredDemos, modelName } from "@/lib/demo";
import type { OrderFile } from "@/lib/orders";
import { displayName, toDateTimeLocal } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { loadProposal } from "@/lib/proposals";
import { cn } from "@/lib/utils";
import { OrderSection } from "./OrderSection";
import { LinkSiteForm, SiteMetaForm, UnlinkButton, UserForm } from "./UserForms";

export const metadata: Metadata = { title: "Fiche compte" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Brussels" });

async function proposalLabel(siteId: string) {
  const p = await loadProposal(siteId);
  if (!p) return null;
  if (p.status === "PENDING") return p.stale.length ? "Proposition obsolète" : "Proposition en attente";
  return `Proposition ${p.status === "ACCEPTED" ? "acceptée" : "refusée"} le ${dateFmt.format(p.decidedAt ?? p.updatedAt)}`;
}

export default async function UserPage({ params }: PageProps<"/admin/clients/[userId]">) {
  const session = await requireAdmin();
  const { userId } = await params;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, firstName: true, lastName: true, role: true, mustChangePassword: true, totpEnabledAt: true, createdAt: true, updatedAt: true,
      restaurantName: true, companyName: true, legalForm: true, vatNumber: true, phone: true, emailVerifiedAt: true,
      orders: { orderBy: { createdAt: "desc" }, select: { id: true, demoId: true, cuisine: true, clientele: true, ambiance: true, styleWish: true, notes: true, files: true, status: true, siteId: true, filesPurgedAt: true, createdAt: true } },
      sites: {
        where: { isTrial: false },
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, createdAt: true, domains: { select: { domain: true } }, pages: { select: { published: true } } },
      },
    },
  });
  if (!user) notFound();
  const [grants, others, proposals] = await Promise.all([
    prisma.styleGrant.findMany({ where: { OR: [{ userId: null }, { userId: user.id }] }, select: { userId: true, key: true } }),
    // A template only takes an admin owner (assignableOwner): clients are not offered one.
    prisma.site.findMany({
      where: { isTrial: false, OR: [{ ownerId: null }, { ownerId: { not: user.id } }], ...(user.role === "CLIENT" && { isTemplate: false }) },
      orderBy: { name: "asc" },
      select: { id: true, name: true, owner: { select: { email: true } } },
    }),
    Promise.all(user.sites.map((s) => proposalLabel(s.id))),
  ]);
  const name = displayName(user);
  const orders = user.orders.map((o) => {
    const demo = featuredDemos.find((r) => r.id === o.demoId);
    return {
      id: o.id, status: o.status, siteId: o.siteId,
      hasSite: o.siteId ? user.sites.some((s) => s.id === o.siteId) : user.sites.length > 0, cuisine: o.cuisine, clientele: o.clientele, ambiance: o.ambiance, styleWish: o.styleWish, notes: o.notes,
      model: modelName(o.demoId), modelHref: demo ? demoHref(demo) : null, files: o.files as OrderFile[],
      createdAt: dateFmt.format(o.createdAt), purgedAt: o.filesPurgedAt ? dateFmt.format(o.filesPurgedAt) : null,
    };
  });

  return (
    <AppShell role={session.role} current="/admin/clients" heading={name} tail={user.role === "ADMIN" ? "Administrateur." : "Client."}>
      <p><Link href="/admin/clients" className={pillSecondary}>← Tous les comptes</Link></p>

      <section aria-labelledby="identite" className={cn(card, "space-y-6 p-5 sm:p-7")}>
        <h2 id="identite" className={cardTitle}>Identité</h2>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-muted-foreground">Compte créé le</dt><dd>{dateFmt.format(user.createdAt)}</dd></div>
          <div><dt className="text-muted-foreground">Modifié le</dt><dd>{dateFmt.format(user.updatedAt)}</dd></div>
          <div><dt className="text-muted-foreground">Statut</dt><dd>{user.mustChangePassword ? "Mot de passe temporaire" : "Actif"}</dd></div>
          <div><dt className="text-muted-foreground">E-mail</dt><dd>{user.emailVerifiedAt ? `E-mail vérifié le ${dateFmt.format(user.emailVerifiedAt)}` : "E-mail non vérifié"}</dd></div>
          {([["Restaurant", user.restaurantName], ["Société", user.companyName], ["Forme juridique", user.legalForm], ["BCE / TVA", user.vatNumber], ["Téléphone", user.phone]] as const).map(([label, value]) => (
            <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="break-words">{value || "Non renseigné"}</dd></div>
          ))}
          {user.role === "ADMIN" && (
            <div><dt className="text-muted-foreground">Double authentification</dt><dd>{user.totpEnabledAt ? `Activée le ${dateFmt.format(user.totpEnabledAt)}` : "Non enrôlée"}</dd></div>
          )}
        </dl>
        <UserForm user={user} />
      </section>

      <OrderSection orders={orders} />

      <section aria-labelledby="sites" className="space-y-5">
        <h2 id="sites" className={cardTitle}>Sites liés ({user.sites.length})</h2>
        {user.sites.length === 0 && <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>Aucun site lié à ce compte.</p>}
        <ul className="grid gap-5 lg:grid-cols-2">
          {user.sites.map((s, i) => {
            const published = s.pages.filter((p) => p.published).length;
            return (
              <li key={s.id} className={cn(card, "flex min-w-0 flex-col gap-4 p-5 sm:p-6")}>
                <SitePreview siteId={s.id} className="h-48 rounded-2xl border border-foreground/10 sm:h-64" />
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={cardTitle}>{s.name}</h3>
                  {proposals[i] && <Badge variant="outline">{proposals[i]}</Badge>}
                </div>
                <ul aria-label={`Domaines de ${s.name}`} className="flex flex-wrap gap-1.5">
                  {s.domains.map((d) => <li key={d.domain} className={cn(microPill, "break-all")}>{d.domain}</li>)}
                  {s.domains.length === 0 && <li className={microPill}>Aucun domaine</li>}
                </ul>
                <p className="text-sm text-muted-foreground">{published} page{published > 1 ? "s" : ""} publiée{published > 1 ? "s" : ""} sur {s.pages.length}</p>
                <SiteMetaForm site={{ id: s.id, name: s.name, createdAt: toDateTimeLocal(s.createdAt) }} />
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <a href={`/editor/${s.id}`} className={pillLink}>Modifier<span className="sr-only"> {s.name}</span></a>
                  {proposals[i] && <Link href={`/dashboard/sites/${s.id}/proposition`} className={pillLink}>Proposition<span className="sr-only"> de {s.name}</span></Link>}
                  <UnlinkButton siteId={s.id} siteName={s.name} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {user.role === "CLIENT" && (
        <section aria-labelledby="styles" className="space-y-4">
          <h2 id="styles" className={cardTitle}>Styles débloqués</h2>
          <StyleGrants
            catalog={styleCatalog()} featured={[...FEATURED_STYLE_KEYS]} userId={user.id}
            granted={grants.filter((g) => g.userId === user.id).map((g) => g.key)} global={grants.filter((g) => g.userId === null).map((g) => g.key)}
          />
        </section>
      )}

      <section aria-labelledby="lier" className={cn(card, "space-y-4 p-5 sm:p-7")}>
        <h2 id="lier" className={cardTitle}>Lier un site</h2>
        <LinkSiteForm userId={user.id} sites={others.map((o) => ({ id: o.id, name: o.name, owner: o.owner?.email ?? null }))} />
      </section>
    </AppShell>
  );
}
