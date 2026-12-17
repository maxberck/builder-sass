"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/app/login/AuthShell";
import { verifyDomainAction } from "./actions";

export function VerifyDomainButton({ siteId, domainId, domain }: { siteId: string; domainId: string; domain: string }) {
  const [state, action, pending] = useActionState(() => verifyDomainAction(siteId, domainId), { error: null });
  return (
    <form action={action} className="contents">
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Vérification…" : "Vérifier"}<span className="sr-only"> {domain}</span>
      </Button>
      <div className="basis-full"><FormError message={state.error ?? undefined} /></div>
    </form>
  );
}
