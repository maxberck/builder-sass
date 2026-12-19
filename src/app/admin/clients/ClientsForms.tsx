"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { card, cardTitle, segments, segmentState } from "@/components/ui/pills";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FormError } from "@/app/login/AuthShell";
import { matchesText } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { createUserAction, type FormState } from "./actions";

export function RoleSelect({ defaultValue = "CLIENT" }: { defaultValue?: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>Rôle</span>
      <select name="role" defaultValue={defaultValue} className={cn(field, "h-10")}>
        <option value="CLIENT">Client</option>
        <option value="ADMIN">Administrateur (double authentification obligatoire)</option>
      </select>
    </label>
  );
}

export function NameFields({ firstName = "", lastName = "" }: { firstName?: string; lastName?: string }) {
  return (
    <>
      <label className="grid gap-1.5 text-sm font-medium">
        <span>Prénom</span>
        <Input name="firstName" defaultValue={firstName} maxLength={60} autoComplete="off" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        <span>Nom</span>
        <Input name="lastName" defaultValue={lastName} maxLength={60} autoComplete="off" />
      </label>
    </>
  );
}

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createUserAction, { error: null } as FormState);
  return (
    <form action={action} className={cn(card, "space-y-5 p-5 sm:p-7")}>
      <h2 className={cardTitle}>Créer un compte</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <NameFields />
        <label className="grid gap-1.5 text-sm font-medium">
          <span>E-mail</span>
          <Input name="email" type="email" required autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Mot de passe temporaire (10 caractères min.)</span>
          <Input name="password" type="text" required minLength={10} autoComplete="off" />
        </label>
        <RoleSelect />
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Création…" : "Créer le compte"}</Button>
      <FormError message={state.error ?? undefined} />
      {!state.error && state.ok && <p role="status" className="text-sm">{state.ok}</p>}
    </form>
  );
}

export type UserRow = { id: string; name: string; email: string; role: string; status: string; sites: number; order: string | null };
const ROLES = [["all", "Tous"], ["CLIENT", "Clients"], ["ADMIN", "Admins"]] as const;

/** Search (name or e-mail, accents ignored) and role filter, client-side: the list is every account. */
export function UsersList({ users }: { users: UserRow[] }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number][0]>("all");
  const shown = users.filter((u) => (role === "all" || u.role === role) && matchesText([u.name, u.email], q));
  return (
    <section aria-labelledby="comptes-title" className="space-y-4">
      <h2 id="comptes-title" className={cardTitle}>Comptes</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Input type="search" aria-label="Rechercher un compte" placeholder="Nom ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 max-w-xs rounded-full" />
        <div role="group" aria-label="Filtrer par rôle" className={segments}>
          {ROLES.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)} className={segmentState}>{label}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className={cn(card, "p-6 text-muted-foreground sm:p-7")}>Aucun compte ne correspond.</p>
      ) : (
        <Table className="md:table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Nom</TableHead>
              <TableHead scope="col">E-mail</TableHead>
              <TableHead scope="col">Rôle</TableHead>
              <TableHead scope="col">Statut</TableHead>
              <TableHead scope="col">Sites</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium"><Link href={`/admin/clients/${u.id}`} className="underline-offset-4 hover:underline">{u.name}</Link></TableCell>
                <TableCell className="break-all text-muted-foreground">{u.email}</TableCell>
                <TableCell>{u.role === "ADMIN" ? "Administrateur" : "Client"}</TableCell>
                <TableCell className="space-x-1"><Badge variant="outline">{u.status}</Badge>{u.order && <Badge variant="outline">{u.order}</Badge>}</TableCell>
                <TableCell className="text-muted-foreground">{u.sites}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
