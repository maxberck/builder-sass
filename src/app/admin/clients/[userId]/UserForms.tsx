"use client";

import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { pillLink, pillOutline } from "@/components/ui/pills";
import { FormError } from "@/app/login/AuthShell";
import { cn } from "@/lib/utils";
import { assignSiteOwnerAction, updateSiteMetaAction, updateUserAction, type FormState } from "../actions";
import { NameFields, RoleSelect } from "../ClientsForms";

const initial: FormState = { error: null };
const Feedback = ({ state }: { state: FormState }) => (
  <>
    <FormError message={state.error ?? undefined} />
    {!state.error && state.ok && <p role="status" className="text-sm">{state.ok}</p>}
  </>
);

export function UserForm({ user }: { user: { id: string; email: string; firstName: string; lastName: string; role: string } }) {
  const [state, action, pending] = useActionState(updateUserAction.bind(null, user.id), initial);
  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <NameFields firstName={user.firstName} lastName={user.lastName} />
        <label className="grid gap-1.5 text-sm font-medium">
          <span>E-mail</span>
          <Input name="email" type="email" required defaultValue={user.email} autoComplete="off" />
        </label>
        <RoleSelect defaultValue={user.role} />
      </div>
      <p className="text-sm text-muted-foreground">Changer le rôle ou l’e-mail déconnecte ce compte de tous ses appareils.</p>
      <Button type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer le compte"}</Button>
      <Feedback state={state} />
    </form>
  );
}

export function SiteMetaForm({ site }: { site: { id: string; name: string; createdAt: string } }) {
  const [state, action, pending] = useActionState(updateSiteMetaAction.bind(null, site.id), initial);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Nom du site</span>
          <Input name="name" required maxLength={80} defaultValue={site.name} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          <span>Date de création</span>
          <Input name="createdAt" type="datetime-local" required defaultValue={site.createdAt} min="2000-01-01T00:00" />
        </label>
      </div>
      <Button type="submit" variant="outline" disabled={pending}>{pending ? "…" : "Enregistrer"}</Button>
      <div className="sm:col-span-2"><Feedback state={state} /></div>
    </form>
  );
}

/** Unlinks the site from this account (admin-only from then on; a pending proposal is dropped). */
export function UnlinkButton({ siteId, siteName }: { siteId: string; siteName: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button type="button" disabled={pending} className={pillLink} onClick={() => start(async () => setError((await assignSiteOwnerAction(siteId, "")).error))}>
        Délier<span className="sr-only"> {siteName}</span>
      </button>
      {error && <FormError message={error} />}
    </>
  );
}

export function LinkSiteForm({ userId, sites }: { userId: string; sites: { id: string; name: string; owner: string | null }[] }) {
  const [siteId, setSiteId] = useState("");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (!sites.length) return <p className="text-sm text-muted-foreground">Aucun autre site à lier.</p>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Site à lier" value={siteId} onChange={(e) => setSiteId(e.target.value)} className={cn(field, "h-10 max-w-sm rounded-full px-3")}>
          <option value="">Choisir un site…</option>
          {sites.map((s) => <option key={s.id} value={s.id}>{s.name}{s.owner ? ` (lié à ${s.owner})` : ""}</option>)}
        </select>
        <button
          type="button"
          disabled={!siteId || pending}
          className={pillOutline}
          onClick={() => start(async () => {
            const r = await assignSiteOwnerAction(siteId, userId);
            setError(r.error);
            if (!r.error) setSiteId("");
          })}
        >
          Lier le site
        </button>
      </div>
      {error && <FormError message={error} />}
    </div>
  );
}
