"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { filterSites, previewMessage, type CatalogKind } from "@/lib/catalog";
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
  pageCount: number;
  thumbnail: string | null;
  previewToken: string | null;
  previewExpiresAt: string | null;
};
type User = { id: string; email: string; role: string };
type Open = { kind: "clone" | "share"; siteId: string } | null;

const link = "underline underline-offset-4 hover:no-underline";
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
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nom, e-mail client, domaine, tag…"
            aria-label="Rechercher un site"
            className="max-w-sm"
          />
          <div role="group" aria-label="Type de site" className="flex gap-1">
            {KINDS.map(([k, label]) => (
              <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} aria-pressed={kind === k} onClick={() => setKind(k)}>
                {label}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">{shown.length} site{shown.length > 1 ? "s" : ""}</p>
        </div>
        <div role="group" aria-label="Filtrer par tag" className="flex flex-wrap gap-1.5">
          {/* Shared tags (genres, looks) first; the long tail of one-site style names behind a toggle. Selected tags always stay visible. */}
          {allTags.filter(([t, n], i) => allShown || n > 1 || i < 16 || tags.includes(t)).map(([t, n]) => (
            <button
              key={t}
              type="button"
              aria-pressed={tags.includes(t)}
              onClick={() => toggle(t)}
              className="rounded-full border border-border px-2.5 py-0.5 text-xs aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {t} <span className="opacity-60">{n}</span>
            </button>
          ))}
          {allTags.length > 16 && (
            <button type="button" onClick={() => setAllShown((v) => !v)} className={`text-xs ${link}`} aria-expanded={allShown}>
              {allShown ? "Moins de tags" : "Tous les tags"}
            </button>
          )}
          {tags.length > 0 && (
            <button type="button" onClick={() => setTags([])} className={`text-xs ${link}`}>Effacer les tags</button>
          )}
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.length === 0 && <li className="text-sm text-muted-foreground">Aucun site ne correspond.</li>}
        {shown.map((s) => (
          <li key={s.id} className="flex flex-col overflow-hidden rounded-xl border border-border" data-site-id={s.id}>
            <div className="aspect-[16/9] overflow-hidden bg-muted">
              {s.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                <img src={s.thumbnail} alt="" loading="lazy" className="size-full object-cover" />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-medium">{s.name}</h2>
                  <Badge variant={s.isTemplate ? "secondary" : "default"}>{s.isTemplate ? "Modèle" : "Client"}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {s.pageCount} page{s.pageCount > 1 ? "s" : ""}
                  {s.domains.length > 0 && ` · ${s.domains.join(", ")}`}
                  {s.sourceName && ` · copié de ${s.sourceName}`}
                </p>
              </div>
              <TagEditor site={s} />
              <label className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted-foreground">Propriétaire</span>
                <OwnerSelect
                  key={s.ownerId ?? ""}
                  siteId={s.id}
                  ownerId={s.ownerId}
                  users={s.isTemplate ? users.filter((u) => u.role === "ADMIN") : users}
                  label={`Propriétaire de ${s.name}`}
                />
              </label>
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <Button size="sm" onClick={() => setOpen({ kind: "clone", siteId: s.id })}>Dupliquer pour un client</Button>
                <Button size="sm" variant="outline" onClick={() => setOpen({ kind: "share", siteId: s.id })}>Partager / Envoyer la preview</Button>
                <Link href={`/editor/${s.id}`} className={`self-center text-sm ${link}`}>Modifier</Link>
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
      <div className="flex flex-wrap items-center gap-1">
        {site.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
        <button type="button" onClick={() => setEditing(true)} className={`text-xs ${link}`} aria-label={`Modifier les tags de ${site.name}`}>
          {site.tags.length ? "Modifier" : "Ajouter des tags"}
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
      <Input name="tags" defaultValue={site.tags.join(", ")} aria-label={`Tags de ${site.name}, séparés par des virgules`} autoFocus className="h-8 text-xs" />
      <Button type="submit" size="sm" disabled={pending}>{pending ? "…" : "OK"}</Button>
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
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-border bg-background p-0 text-foreground backdrop:bg-black/50"
    >
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id="catalog-dialog-title" className="text-lg font-semibold">{title}</h2>
          <Button size="sm" variant="ghost" onClick={() => ref.current?.close()}>Fermer</Button>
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
          <Link href={`/editor/${state.siteId}`} className={link}>Ouvrir dans l’éditeur</Link>
          <button type="button" className={link} onClick={() => onShare(state.siteId)}>Partager la copie</button>
        </div>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4 text-sm">
      <input type="hidden" name="sourceId" value={source.id} />
      <label className="block space-y-1">
        <span>Nom du nouveau site</span>
        <Input name="name" required maxLength={120} placeholder="Nom du restaurant client" />
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1">Attribuer à</legend>
        {([["none", "Personne pour l’instant (à transférer plus tard)"], ["existing", "Un client existant"], ["new", "Un nouveau compte client"]] as const).map(([v, label]) => (
          <label key={v} className="flex items-center gap-2">
            <input type="radio" name="owner" value={v} checked={owner === v} onChange={() => setOwner(v)} />
            {label}
          </label>
        ))}
      </fieldset>
      {owner === "existing" && (
        <label className="block space-y-1">
          <span>Client</span>
          <select name="userId" required className="w-full rounded-md border border-input bg-background px-2 py-1.5">
            <option value="">Choisir…</option>
            {clients.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
          </select>
        </label>
      )}
      {owner === "new" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span>E-mail du client</span>
            <Input name="email" type="email" required autoComplete="off" />
          </label>
          <label className="block space-y-1">
            <span>Mot de passe temporaire (8 min.)</span>
            <Input name="password" type="text" required minLength={8} autoComplete="off" />
          </label>
          <p className="text-xs text-muted-foreground sm:col-span-2">Le client devra le changer à sa première connexion.</p>
        </div>
      )}
      <Button type="submit" disabled={pending}>{pending ? "Copie…" : "Créer la copie"}</Button>
      {state && !state.ok && <p role="alert" className="text-destructive">{state.error}</p>}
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
            <div className="flex gap-2">
              <Input readOnly value={url} aria-label="Lien d’aperçu" onFocus={(e) => e.currentTarget.select()} />
              <Button onClick={() => copy("link", url)}>Copier le lien</Button>
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <a href={url} target="_blank" rel="noopener noreferrer" className={link}>Ouvrir l’aperçu</a>
              <button type="button" disabled={pending} className={link} onClick={() => start(async () => void (await issuePreviewAction(site.id)))}>Régénérer (l’ancien lien cesse de marcher)</button>
              <button type="button" disabled={pending} className={`text-destructive ${link}`} onClick={() => start(() => revokePreviewAction(site.id))}>Révoquer</button>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium">E-mail prêt à envoyer</p>
            <p className="text-xs text-muted-foreground">Objet : {message!.subject}</p>
            <Textarea readOnly rows={9} value={message!.body} aria-label="Texte de l’e-mail" className="text-xs" />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => copy("mail", `${message!.subject}\n\n${message!.body}`)}>Copier le message</Button>
              <a href={message!.mailto} className={`self-center ${link}`}>Ouvrir dans ma messagerie</a>
            </div>
          </div>
        </>
      )}
      <p role="status" className="text-xs text-muted-foreground">{copied === "link" ? "Lien copié." : copied === "mail" ? "Message copié." : ""}</p>
    </div>
  );
}
