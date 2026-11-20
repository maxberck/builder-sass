import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "../login/actions";

export const metadata: Metadata = { title: "Tableau de bord" };

// Per-request user data: render on demand instead of prerendering.
export const instant = false;

const link = "underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2";

export default async function DashboardPage() {
  const session = await requireUser();
  // shortcut: lists every site (no User↔Site ownership yet). Filter by owner once sites belong to users.
  const sites = await prisma.site.findMany({ orderBy: { createdAt: "desc" }, include: { domains: true } });

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Tableau de bord</h1>
        <div className="flex items-center gap-4 text-sm">
          {session.role === "ADMIN" && <Link href="/admin/scraper" className={link}>Prospection B2B</Link>}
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
            </div>
            <div className="flex gap-4 text-sm">
              <Link href={`/editor/${s.id}`} className={link}>Modifier les pages</Link>
              <Link href={`/dashboard/sites/${s.id}/domains`} className={link}>Domaines</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
