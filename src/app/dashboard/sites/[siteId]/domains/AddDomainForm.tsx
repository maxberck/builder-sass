"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { card } from "@/components/ui/pills";
import { FormError } from "@/app/login/AuthShell";
import { addDomainAction } from "./actions";

export function AddDomainForm({ siteId }: { siteId: string }) {
  const [state, action, pending] = useActionState(
    (_: { error: string | null }, fd: FormData) => addDomainAction(siteId, fd),
    { error: null },
  );
  return (
    <form action={action} className={`${card} space-y-3 p-5 sm:p-7`}>
      <label htmlFor="domain" className="block text-sm font-medium">Nom de domaine</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input id="domain" name="domain" placeholder="www.exemple.be" required aria-invalid={!!state.error} />
        <Button type="submit" disabled={pending}>{pending ? "Ajout…" : "Ajouter le domaine"}</Button>
      </div>
      <FormError message={state.error ?? undefined} />
    </form>
  );
}
