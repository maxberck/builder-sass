"use client";

import { useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { card, cardTitle } from "@/components/ui/pills";
import { FormError } from "@/app/login/AuthShell";
import { cn } from "@/lib/utils";
import { assignSiteOwnerAction, createClientAction } from "./actions";

export function CreateClientForm() {
  const [state, action, pending] = useActionState(createClientAction, { error: null });
  return (
    <form action={action} className={cn(card, "space-y-5 p-5 sm:p-7")}>
      <h2 className={cardTitle}>Créer un compte client</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          <span>E-mail</span>
          <Input name="email" type="email" required autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Mot de passe temporaire (8 caractères min.)</span>
          <Input name="password" type="text" required minLength={8} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Création…" : "Créer le compte"}</Button>
      <FormError message={state.error ?? undefined} />
      {!state.error && state.ok && <p role="status" className="text-sm">{state.ok}</p>}
    </form>
  );
}

export function OwnerSelect({ siteId, ownerId, users, label }: {
  siteId: string;
  ownerId: string | null;
  users: { id: string; email: string; role: string }[];
  label: string;
}) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={label}
      defaultValue={ownerId ?? ""}
      disabled={pending}
      onChange={(e) => start(() => assignSiteOwnerAction(siteId, e.target.value))}
      className={cn(field, "h-9 max-w-sm rounded-full px-3")}
    >
      <option value="">Non assigné</option>
      {users.map((u) => (
        <option key={u.id} value={u.id}>{u.email}{u.role === "ADMIN" ? " (admin)" : ""}</option>
      ))}
    </select>
  );
}
