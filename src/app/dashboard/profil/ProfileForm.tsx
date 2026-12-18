"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { card, cardTitle } from "@/components/ui/pills";
import { FormError } from "@/app/login/AuthShell";
import { ProfileFields } from "@/app/login/ProfileFields";
import type { Profile } from "@/lib/people";
import { cn } from "@/lib/utils";
import { profileAction, type ProfileState } from "./actions";

export function ProfileForm({ profile, email }: { profile: Profile; email: string }) {
  const [state, action, pending] = useActionState(profileAction, { error: null } as ProfileState);
  return (
    <form action={action} className={cn(card, "space-y-5 p-5 sm:p-7")}>
      <h2 className={cardTitle}>Vos informations</h2>
      <ProfileFields values={profile} />
      <p className="text-sm text-muted-foreground">E-mail : <span className="break-all text-foreground">{email}</span></p>
      <Button type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</Button>
      <FormError message={state.error ?? undefined} />
      {!state.error && state.ok && <p role="status" className="text-sm">{state.ok}</p>}
    </form>
  );
}
