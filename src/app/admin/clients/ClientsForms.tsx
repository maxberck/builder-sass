"use client";

import { useActionState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignSiteOwnerAction, createClientAction } from "./actions";

export function CreateClientForm() {
  const [state, action, pending] = useActionState(createClientAction, { error: null });
  return (
    <form action={action} className="space-y-3 rounded-xl border border-border p-4">
      <h2 className="font-medium">Créer un compte client</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>E-mail</span>
          <Input name="email" type="email" required autoComplete="off" />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Mot de passe temporaire (8 caractères min.)</span>
          <Input name="password" type="text" required minLength={8} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Création…" : "Créer le compte"}</Button>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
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
      className="rounded-md border border-input bg-background px-2 py-1 text-sm"
    >
      <option value="">Non assigné</option>
      {users.map((u) => (
        <option key={u.id} value={u.id}>{u.email}{u.role === "ADMIN" ? " (admin)" : ""}</option>
      ))}
    </select>
  );
}
