import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/authorization";
import { OPEN_STATUSES, ORDER_LABELS } from "@/lib/orders";
import { displayName } from "@/lib/people";
import { prisma } from "@/lib/prisma";
import { CreateUserForm, UsersList } from "./ClientsForms";

export const metadata: Metadata = { title: "Clients" };

// Per-request admin data: render on demand instead of prerendering.
export const instant = false;

export default async function ClientsPage() {
  const session = await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { email: "asc" }],
    select: { id: true, email: true, firstName: true, lastName: true, role: true, mustChangePassword: true, totpEnabledAt: true, _count: { select: { sites: { where: { isTrial: false } } } }, orders: { where: { status: { in: [...OPEN_STATUSES] } }, take: 1, select: { status: true } } },
  });
  // Open orders first, the received ones before those being prepared; the query's order otherwise (stable sort).
  const rank = (u: (typeof users)[number]) => [...OPEN_STATUSES, undefined].indexOf(u.orders[0]?.status as (typeof OPEN_STATUSES)[number] | undefined);
  users.sort((a, b) => rank(a) - rank(b));
  const clients = users.filter((u) => u.role === "CLIENT").length;

  return (
    <AppShell
      role={session.role}
      current="/admin/clients"
      heading="Clients"
      tail={`${clients} client${clients > 1 ? "s" : ""}, ${users.length - clients} admin${users.length - clients > 1 ? "s" : ""}.`}
      intro="Créez un compte, puis ouvrez sa fiche pour lui lier ses sites. Le mot de passe temporaire est remplacé à la première connexion."
    >
      <CreateUserForm />
      <UsersList
        users={users.map((u) => ({
          id: u.id,
          name: displayName(u),
          email: u.email,
          role: u.role,
          status: u.mustChangePassword ? "Mot de passe temporaire" : u.role === "ADMIN" && !u.totpEnabledAt ? "MFA à activer" : "Actif",
          sites: u._count.sites,
          order: u.orders[0] ? (u.orders[0].status === "RECEIVED" ? "Commande reçue" : ORDER_LABELS.IN_PROGRESS) : null,
        }))}
      />
    </AppShell>
  );
}
