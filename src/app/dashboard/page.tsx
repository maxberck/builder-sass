import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "../login/actions";

export const metadata: Metadata = { title: "Tableau de bord" };

// Per-request user data: render on demand instead of prerendering.
export const instant = false;

const link = "underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2";

export default async function DashboardPage() {
  const session = await requireUser();
  const isAdmin = session.role === "ADMIN";
  const sites = await prisma.site.findMany({
    where: isAdmin ? undefined : { ownerId: session.uid },
    orderBy: { createdAt: "desc" },
    include: { domains: true, owner: { select: { email: true } }, pages: { select: { slug: true }, orderBy: { slug: "asc" } } },
  });

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <div className="flex items-center gap-4 text-sm">
          {isAdmin && <Link href="/admin/sites" className={link}>Catalogue</Link>}
          {isAdmin && <Link href="/admin/clients" className={link}>Clients</Link>}
          {isAdmin && <Link href="/admin/scraper" className={link}>Prospection B2B</Link>}
          <Link href="/change-password" className={link}>Mot de passe</Link>
          <form action={logoutAction}>
            <button type="submit" className={link}>Se déconnecter</button>
          </form>
        </div>
      </header>

      <ul className="divide-y divide-border border border-border">
        {sites.length === 0 && <li className="p-4 text-sm text-muted-foreground">Aucun site pour le moment.</li>}
        {sites.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="font-mono text-xs text-muted-foreground">{s.domains.map((d) => d.domain).join(", ") || "Aucun domaine connecté"}</p>
              {s.pages.length > 1 && (
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
                  {s.pages.map((p) => (
                    <Link key={p.slug} href={p.slug === "/" ? `/editor/${s.id}` : `/editor/${s.id}?slug=${encodeURIComponent(p.slug)}`} className={link}>
                      {p.slug === "/" ? "Accueil" : p.slug}
                    </Link>
                  ))}
                </p>
              )}
              {isAdmin && <p className="text-xs text-muted-foreground">Propriétaire : {s.owner?.email ?? "Non assigné"}</p>}
            </div>
            <div className="flex gap-4 text-sm">
              <Link href={`/editor/${s.id}`} className={link}>Modifier les pages</Link>
              <Link href={`/dashboard/sites/${s.id}/domains`} className={link}>Domaines</Link>
              <Link href={`/dashboard/sites/${s.id}/messages`} className={link}>Messages</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
