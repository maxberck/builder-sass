"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { card, cardTitle } from "@/components/ui/pills";
import { FormError } from "@/app/login/AuthShell";
import { cn } from "@/lib/utils";
import { profileAction, type ProfileState } from "./actions";

export function ProfileForm({ firstName, lastName, email }: { firstName: string; lastName: string; email: string }) {
  const [state, action, pending] = useActionState(profileAction, { error: null } as ProfileState);
  return (
    <form action={action} className={cn(card, "space-y-5 p-5 sm:p-7")}>
      <h2 className={cardTitle}>Vos informations</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Prénom</span>
          <Input name="firstName" defaultValue={firstName} maxLength={60} autoComplete="given-name" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Nom</span>
          <Input name="lastName" defaultValue={lastName} maxLength={60} autoComplete="family-name" />
        </label>
      </div>
      <p className="text-sm text-muted-foreground">E-mail : <span className="break-all text-foreground">{email}</span></p>
      <Button type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</Button>
      <FormError message={state.error ?? undefined} />
      {!state.error && state.ok && <p role="status" className="text-sm">{state.ok}</p>}
    </form>
  );
}
