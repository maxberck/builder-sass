import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { CreateClientForm, OwnerSelect } from "./ClientsForms";

export const metadata: Metadata = { title: "Clients" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function ClientsPage() {
  await requireAdmin();
  const [users, sites] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { email: "asc" }],
      select: { id: true, email: true, role: true, mustChangePassword: true, sites: { select: { name: true } } },
    }),
    prisma.site.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, ownerId: true } }),
  ]);
  const clients = users.filter((u) => u.role === "CLIENT");

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Clients</h1>
          <p className="text-sm text-muted-foreground">Créez les comptes clients et attribuez-leur leurs sites.</p>
        </div>
        <Link href="/dashboard" className="text-sm underline underline-offset-4 hover:no-underline">Tableau de bord</Link>
      </header>

      <CreateClientForm />

      <section className="space-y-3">
        <h2 className="font-medium">Comptes clients</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>E-mail</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Sites</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">Aucun client pour le moment.</TableCell></TableRow>
            )}
            {clients.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.email}</TableCell>
                <TableCell>
                  <Badge variant={c.mustChangePassword ? "secondary" : "default"}>
                    {c.mustChangePassword ? "Mot de passe temporaire" : "Actif"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{c.sites.map((s) => s.name).join(", ") || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Attribution des sites</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Site</TableHead>
              <TableHead>Propriétaire</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sites.length === 0 && (
              <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">Aucun site.</TableCell></TableRow>
            )}
            {sites.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <div className="font-medium">{s.name}</div>
                  <div className="font-mono text-xs text-muted-foreground">{s.id}</div>
                </TableCell>
                <TableCell>
                  <OwnerSelect siteId={s.id} ownerId={s.ownerId} users={users} label={`Propriétaire de ${s.name}`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </main>
  );
}
