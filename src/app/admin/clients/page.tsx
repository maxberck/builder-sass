import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle } from "@/components/ui/pills";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { CreateClientForm, OwnerSelect } from "./ClientsForms";

export const metadata: Metadata = { title: "Clients" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function ClientsPage() {
  const session = await requireAdmin();
  const [users, sites] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { email: "asc" }],
      select: { id: true, email: true, role: true, mustChangePassword: true, sites: { select: { name: true } } },
    }),
    prisma.site.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, name: true, ownerId: true } }),
  ]);
  const clients = users.filter((u) => u.role === "CLIENT");

  return (
    <AppShell
      role={session.role}
      current="/admin/clients"
      heading="Clients"
      tail={`${clients.length} compte${clients.length > 1 ? "s" : ""}.`}
      intro="Créez un compte, puis attribuez-lui ses sites. Le client remplace son mot de passe temporaire à la première connexion."
    >
      <CreateClientForm />

      <section aria-labelledby="comptes-title">
        <h2 id="comptes-title" className={cn(cardTitle, "mb-4")}>Comptes clients</h2>
        {clients.length === 0 ? (
          <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>Aucun client pour le moment. Créez le premier compte ci-dessus.</p>
        ) : (
          <Table className="md:table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">E-mail</TableHead>
                <TableHead scope="col">Statut</TableHead>
                <TableHead scope="col">Sites</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {!c.mustChangePassword && <span aria-hidden className="size-1.5 rounded-full bg-cobalt" />}
                      {c.mustChangePassword ? "Mot de passe temporaire" : "Actif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{c.sites.map((s) => s.name).join(", ") || "Aucun site"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section aria-labelledby="attribution-title">
        <h2 id="attribution-title" className={cn(cardTitle, "mb-4")}>Attribution des sites</h2>
        {sites.length === 0 ? (
          <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>Aucun site à attribuer. Dupliquez d’abord un modèle du catalogue.</p>
        ) : (
          <Table className="md:table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Site</TableHead>
                <TableHead scope="col">Propriétaire</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sites.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs break-all text-muted-foreground">{s.id}</div>
                  </TableCell>
                  <TableCell>
                    <OwnerSelect siteId={s.id} ownerId={s.ownerId} users={users} label={`Propriétaire de ${s.name}`} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </AppShell>
  );
}
