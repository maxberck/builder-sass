"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDomainAction } from "./actions";

export function AddDomainForm({ siteId }: { siteId: string }) {
  const [state, action, pending] = useActionState(
    (_: { error: string | null }, fd: FormData) => addDomainAction(siteId, fd),
    { error: null },
  );
  return (
    <form action={action} className="space-y-2">
      <label htmlFor="domain" className="text-sm font-medium">Add a domain</label>
      <div className="flex gap-2">
        <Input id="domain" name="domain" placeholder="www.example.com" required aria-invalid={!!state.error} />
        <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add"}</Button>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
