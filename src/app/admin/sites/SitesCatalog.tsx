"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { PageLinks } from "@/components/app/PageLinks";
import { chipState, Fill, textLink } from "@/components/landing/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/app/login/AuthShell";
import { filterSites, previewMessage, type CatalogKind } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { OwnerSelect } from "../clients/ClientsForms";
import { cloneSiteForClientAction, issuePreviewAction, revokePreviewAction, updateSiteTagsAction } from "./actions";

export type CatalogRow = {
  id: string;
  name: string;
  tags: string[];
  isTemplate: boolean;
  ownerId: string | null;
  ownerEmail: string | null;
  ownerIsClient: boolean;
  sourceName: string | null;
  domains: string[];
  slugs: string[];
  thumbnail: string | null;
  previewToken: string | null;
  previewExpiresAt: string | null;
};
type User = { id: string; email: string; role: string };
type Open = { kind: "clone" | "share"; siteId: string } | null;

const TOP_TAGS = 9;
const KINDS: [CatalogKind, string][] = [["all", "Tous"], ["template", "Modèles"], ["client", "Sites clients"]];

export function SitesCatalog({ sites, users }: { sites: CatalogRow[]; users: User[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<CatalogKind>("all");
  const [tags, setTags] = useState<string[]>([]);
  const [open, setOpen] = useState<Open>(null);
  const [allShown, setAllShown] = useState(false);

  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    for (const s of sites) for (const t of s.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  }, [sites]);
  const shown = filterSites(sites, { q, tags, kind });
  const toggle = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const openSite = open && sites.find((s) => s.id === open.siteId);

  return (
    <div>
      <div className="space-y-4 border-t border-foreground pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nom, e-mail client, domaine, tag…"
            aria-label="Rechercher un site"
            className="sm:max-w-sm"
          />
          <div role="group" aria-label="Type de site" className="flex flex-wrap gap-2">
            {KINDS.map(([k, label]) => (
              <button key={k} type="button" className={chipState} aria-pressed={kind === k} onClick={() => setKind(k)}>
                <Fill>{label}</Fill>
              </button>
            ))}
          </div>
          <p className="font-mono text-xs text-muted-foreground" aria-live="polite">{shown.length} site{shown.length > 1 ? "s" : ""}</p>
        </div>
        <div role="group" aria-label="Filtrer par tag" className="flex flex-wrap items-center gap-2">
          {/* Most shared tags (genres, looks) first, the rest behind a toggle so the first sites stay on screen. Selected tags always stay visible. */}
          {allTags.filter(([t], i) => allShown || i < TOP_TAGS || tags.includes(t)).map(([t, n]) => (
            <button key={t} type="button" aria-pressed={tags.includes(t)} onClick={() => toggle(t)} className={cn(chipState, "min-h-7 px-2")}>
              <Fill>{t} <span>{n}</span></Fill>
            </button>
          ))}
          {allTags.length > TOP_TAGS && (
            <button type="button" onClick={() => setAllShown((v) => !v)} className={`${textLink} text-sm`} aria-expanded={allShown}>
              {allShown ? "Moins de tags" : "Tous les tags"}
            </button>
          )}
          {tags.length > 0 && (
            <button type="button" onClick={() => setTags([])} className={`${textLink} text-sm`}>Effacer les tags</button>
          )}
        </div>
      </div>

      {shown.length === 0 && (
        <p className="mt-8 border border-foreground p-6">
          Aucun site ne correspond. <span className="text-muted-foreground">Retirez un tag ou modifiez la recherche.</span>
        </p>
      )}
      {/* Hairlines on the cells, not a black grid gap: a filtered last row may be incomplete. */}
      <ul className={cn("mt-8 grid border-foreground sm:grid-cols-2 lg:grid-cols-3", shown.length > 0 && "border-t border-l")}>
        {shown.map((s) => (
          <li key={s.id} className="flex min-w-0 flex-col border-r border-b border-foreground" data-site-id={s.id}>
            <div className="aspect-[16/9] overflow-hidden border-b border-foreground bg-muted">
              {s.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                <img src={s.thumbnail} alt="" loading="lazy" className="size-full object-cover" />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-4 p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 text-xl font-bold tracking-tight break-words">{s.name}</h2>
                  <Badge variant={s.isTemplate ? "outline" : "default"}>{s.isTemplate ? "modèle" : "client"}</Badge>
                </div>
                {(s.domains.length > 0 || s.sourceName) && (
                  <p className="mt-1 font-mono text-xs leading-relaxed break-words text-muted-foreground">
                    {[...s.domains, s.sourceName && `copié de ${s.sourceName}`].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <TagEditor site={s} />
              <label className="grid gap-1.5 text-xs">
                <span className="text-muted-foreground">Propriétaire</span>
                <OwnerSelect
                  key={s.ownerId ?? ""}
                  siteId={s.id}
                  ownerId={s.ownerId}
                  users={s.isTemplate ? users.filter((u) => u.role === "ADMIN") : users}
                  label={`Propriétaire de ${s.name}`}
                />
              </label>
              <div className="mt-auto space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setOpen({ kind: "clone", siteId: s.id })}>Dupliquer pour un client</Button>
                  <Button size="sm" variant="outline" onClick={() => setOpen({ kind: "share", siteId: s.id })}>Partager</Button>
                </div>
                <div className="grid grid-cols-[3.5rem_1fr] items-baseline border-t border-foreground/15 pt-3">
                  <p className="text-xs text-muted-foreground">Modifier</p>
                  <PageLinks siteId={s.id} slugs={s.slugs.length ? s.slugs : ["/"]} />
                  <p className="text-xs text-muted-foreground">Gérer</p>
                  <ul className="flex gap-3 font-mono text-xs">
                    <li><Link href={`/dashboard/sites/${s.id}/domains`} className={textLink}>domaines<span className="sr-only"> de {s.name}</span></Link></li>
                    <li><Link href={`/dashboard/sites/${s.id}/messages`} className={textLink}>messages<span className="sr-only"> de {s.name}</span></Link></li>
                  </ul>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {openSite && (
        <Modal title={open.kind === "clone" ? `Dupliquer « ${openSite.name} »` : `Partager « ${openSite.name} »`} onClose={() => setOpen(null)}>
          {open.kind === "clone" ? (
            <CloneForm source={openSite} clients={users.filter((u) => u.role === "CLIENT")} onShare={(siteId) => setOpen({ kind: "share", siteId })} />
          ) : (
            <SharePanel site={openSite} />
          )}
        </Modal>
      )}
    </div>
  );
}

function TagEditor({ site }: { site: CatalogRow }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  if (!editing) {
    return (
      <div>
        {site.tags.length > 0 && <p className="font-mono text-xs leading-relaxed">{site.tags.join(" / ").toLowerCase()}</p>}
        <button type="button" onClick={() => setEditing(true)} className={`${textLink} text-xs`} aria-label={`Modifier les tags de ${site.name}`}>
          {site.tags.length ? "Modifier les tags" : "Ajouter des tags"}
        </button>
      </div>
    );
  }
  return (
    <form
      className="flex gap-2"
      action={(form) => start(async () => {
        await updateSiteTagsAction(site.id, String(form.get("tags") ?? ""));
        setEditing(false);
      })}
    >
      <Input name="tags" defaultValue={site.tags.join(", ")} aria-label={`Tags de ${site.name}, séparés par des virgules`} autoFocus className="h-9 px-2" />
      <Button type="submit" size="sm" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</Button>
    </form>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="catalog-dialog-title"
      className="m-auto w-[min(36rem,calc(100vw-2rem))] border border-foreground bg-background p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="space-y-6 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="catalog-dialog-title" className="min-w-0 text-xl font-bold tracking-tight text-cobalt break-words">{title}</h2>
          <Button size="sm" variant="outline" onClick={() => ref.current?.close()}>Fermer</Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function CloneForm({ source, clients, onShare }: { source: CatalogRow; clients: User[]; onShare: (siteId: string) => void }) {
  const [state, action, pending] = useActionState(cloneSiteForClientAction, null);
  const [owner, setOwner] = useState<"none" | "existing" | "new">("none");
  if (state?.ok) {
    return (
      <div role="status" className="space-y-3 text-sm">
        <p>Copie créée{state.clientEmail ? ` et attribuée à ${state.clientEmail}` : " (non attribuée)"}. Le site d’origine n’a pas été modifié.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={`/editor/${state.siteId}`} className={textLink}>Ouvrir dans l’éditeur</Link>
          <button type="button" className={textLink} onClick={() => onShare(state.siteId)}>Partager la copie</button>
        </div>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5 text-sm">
      <input type="hidden" name="sourceId" value={source.id} />
      <label className="grid gap-1.5 font-medium">
        <span>Nom du nouveau site</span>
        <Input name="name" required maxLength={120} placeholder="Nom du restaurant client" />
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1.5 font-medium">Attribuer à</legend>
        {([["none", "Personne pour l’instant (à transférer plus tard)"], ["existing", "Un client existant"], ["new", "Un nouveau compte client"]] as const).map(([v, label]) => (
          <label key={v} className="flex items-center gap-2">
            <input type="radio" className="accent-foreground" name="owner" value={v} checked={owner === v} onChange={() => setOwner(v)} />
            {label}
          </label>
        ))}
      </fieldset>
      {owner === "existing" && (
        <label className="grid gap-1.5 font-medium">
          <span>Client</span>
          <select name="userId" required className={cn(field, "h-11")}>
            <option value="">Choisir…</option>
            {clients.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
          </select>
        </label>
      )}
      {owner === "new" && (
        <div className="grid items-end gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 font-medium">
            <span>E-mail du client</span>
            <Input name="email" type="email" required autoComplete="off" />
          </label>
          <label className="grid gap-1.5 font-medium">
            <span>Mot de passe temporaire (8 caractères min.)</span>
            <Input name="password" type="text" required minLength={8} autoComplete="off" />
          </label>
          <p className="text-xs text-muted-foreground sm:col-span-2">Le client devra le changer à sa première connexion.</p>
        </div>
      )}
      <Button type="submit" disabled={pending}>{pending ? "Copie…" : "Créer la copie"}</Button>
      {state && !state.ok && <FormError message={state.error} />}
    </form>
  );
}

function SharePanel({ site }: { site: CatalogRow }) {
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState<string | null>(null);
  const live = site.previewToken && site.previewExpiresAt && new Date(site.previewExpiresAt) > new Date();
  const url = live ? new URL(`/preview/${site.previewToken}`, window.location.origin).href : null;
  const message = url
    ? previewMessage({ siteName: site.name, url, loginUrl: new URL("/login", window.location.origin).href, clientEmail: site.ownerIsClient ? site.ownerEmail : null })
    : null;
  const copy = (what: string, text: string) => navigator.clipboard.writeText(text).then(() => setCopied(what));

  return (
    <div className="space-y-4 text-sm">
      {!url ? (
        <div className="space-y-2">
          <p className="text-muted-foreground">Aucun lien d’aperçu actif. Le lien ouvre le site en lecture seule, sans compte, pendant 30 jours.</p>
          <Button disabled={pending} onClick={() => start(async () => void (await issuePreviewAction(site.id)))}>Créer un lien d’aperçu</Button>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Valable jusqu’au {new Date(site.previewExpiresAt!).toLocaleDateString("fr-BE")}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input readOnly value={url} className="h-12" aria-label="Lien d’aperçu" onFocus={(e) => e.currentTarget.select()} />
              <Button onClick={() => copy("link", url)}>Copier le lien</Button>
            </div>
            <div className="flex flex-wrap gap-x-4 pt-1">
              <a href={url} target="_blank" rel="noopener noreferrer" className={textLink}>Ouvrir l’aperçu</a>
              <button type="button" disabled={pending} className={textLink} onClick={() => start(async () => void (await issuePreviewAction(site.id)))}>Régénérer (l’ancien lien cesse de marcher)</button>
              <button type="button" disabled={pending} className={textLink} onClick={() => start(() => revokePreviewAction(site.id))}>Révoquer le lien</button>
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-medium">E-mail prêt à envoyer</p>
            <p className="text-xs text-muted-foreground">Objet : {message!.subject}</p>
            <Textarea readOnly rows={9} value={message!.body} aria-label="Texte de l’e-mail" className="md:text-xs" />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => copy("mail", `${message!.subject}\n\n${message!.body}`)}>Copier le message</Button>
              <a href={message!.mailto} className={`self-center ${textLink}`}>Ouvrir dans ma messagerie</a>
            </div>
          </div>
        </>
      )}
      <p role="status" className="text-xs text-muted-foreground">{copied === "link" ? "Lien copié." : copied === "mail" ? "Message copié." : ""}</p>
    </div>
  );
}
