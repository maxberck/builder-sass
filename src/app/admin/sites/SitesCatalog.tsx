"use client";

import { motion, MotionConfig } from "framer-motion";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { editorHref, pageLabel } from "@/app/editor/[siteId]/slug";
import { FormError } from "@/app/login/AuthShell";
import { Modal } from "@/components/app/Modal";
import { SitePreview } from "@/components/app/SitePreview";
import { textLink } from "@/components/landing/ui";
import { field, Input } from "@/components/ui/input";
import { card, microPill, pillFilter, pillLink, pillOutline, pillPrimary, pillSecondary, segments, segmentState } from "@/components/ui/pills";
import { Textarea } from "@/components/ui/textarea";
import { filterSites, previewMessage, type CatalogKind } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { cloneSiteForClientAction, issuePreviewAction, revokePreviewAction, updateSiteTagsAction } from "./actions";

export type CatalogRow = {
  id: string;
  name: string;
  tags: string[];
  isTemplate: boolean;
  ownerEmail: string | null;
  ownerIsClient: boolean;
  sourceName: string | null;
  slugs: string[];
  previewToken: string | null;
  previewExpiresAt: string | null;
};
type Client = { id: string; email: string };
type Open = { kind: "clone" | "share"; siteId: string } | null;

const TOP_TAGS = 9;
const CARD_TAGS = 3;
const KINDS: [CatalogKind, string][] = [["all", "Tous"], ["template", "Modèles"], ["client", "Sites clients"]];

// Bento rhythm on 3 columns: ten cards fill four rows, the 1st and 7th are two columns wide. An expanded card takes a
// full row and its group's wide cards shrink to one column: 3 + 9 = 12 cells again, so the other groups never move.
const GROUP = 10;
const groupOf = (i: number) => (i < 0 ? -1 : Math.floor(i / GROUP));

export function SitesCatalog({ sites, clients }: { sites: CatalogRow[]; clients: Client[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<CatalogKind>("all");
  const [tags, setTags] = useState<string[]>([]);
  const [open, setOpen] = useState<Open>(null);
  const [allShown, setAllShown] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    for (const s of sites) for (const t of s.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"));
  }, [sites]);
  const shown = filterSites(sites, { q, tags, kind });
  const toggle = (t: string) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const openSite = open && sites.find((s) => s.id === open.siteId);
  const expandedGroup = groupOf(shown.findIndex((s) => s.id === expanded));
  // Cards are measured only when the arrangement changes, not on every keystroke.
  const arrangement = `${expanded} ${shown.map((s) => s.id).join()}`;

  // The expanded card can start a row lower: bring it into view. Offsets, not rects: they ignore the running transform.
  useEffect(() => {
    const card = list.current?.querySelector<HTMLElement>("[data-expanded]");
    if (!card) return;
    const top = list.current!.getBoundingClientRect().top + card.offsetTop - 16;
    const below = top + card.offsetHeight + 112 - window.innerHeight; // clears the phone's dock
    const by = top < 0 ? top : Math.min(Math.max(below, 0), top);
    if (by) window.scrollBy({ top: by, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [expanded]);

  return (
    <div>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nom, e-mail client, tag…"
            aria-label="Rechercher un site"
            className="rounded-full px-4 sm:max-w-xs"
          />
          <div role="group" aria-label="Type de site" className={segments}>
            {KINDS.map(([k, label]) => (
              <button key={k} type="button" className={segmentState} aria-pressed={kind === k} onClick={() => setKind(k)}>{label}</button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">{shown.length} site{shown.length > 1 ? "s" : ""}</p>
        </div>
        <div role="group" aria-label="Filtrer par tag" className="flex flex-wrap items-center gap-2">
          {/* Most shared tags (genres, looks) first, the rest behind a toggle so the first sites stay on screen. Selected tags always stay visible. */}
          {allTags.filter(([t], i) => allShown || i < TOP_TAGS || tags.includes(t)).map(([t, n]) => (
            <button key={t} type="button" aria-pressed={tags.includes(t)} onClick={() => toggle(t)} className={pillFilter}>
              {t} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          ))}
          {allTags.length > TOP_TAGS && (
            <button type="button" onClick={() => setAllShown((v) => !v)} className={cn(pillOutline, "h-9")} aria-expanded={allShown}>
              {allShown ? "Moins de tags" : "Tous les tags"}
            </button>
          )}
          {tags.length > 0 && (
            <button type="button" onClick={() => setTags([])} className={cn(pillOutline, "h-9")}>Effacer les tags</button>
          )}
        </div>
      </div>

      {shown.length === 0 && (
        <p className={cn(card, "mt-10 p-8")}>
          Aucun site ne correspond. <span className="text-muted-foreground">Retirez un tag ou modifiez la recherche.</span>
        </p>
      )}
      <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}>
        <ul ref={list} className="relative mt-10 grid grid-flow-dense gap-5 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {shown.map((s, i) => (
            <Card
              key={s.id}
              site={s}
              arrangement={arrangement}
              expanded={s.id === expanded}
              wide={(i % GROUP === 0 || i % GROUP === 6) && groupOf(i) !== expandedGroup}
              onToggle={() => setExpanded((cur) => (cur === s.id ? null : s.id))}
              onOpen={(k) => setOpen({ kind: k, siteId: s.id })}
            />
          ))}
        </ul>
      </MotionConfig>

      {openSite && (
        <Modal title={open.kind === "clone" ? `Dupliquer « ${openSite.name} »` : `Partager « ${openSite.name} »`} onClose={() => setOpen(null)}>
          {open.kind === "clone" ? (
            <CloneForm source={openSite} clients={clients} onShare={(siteId) => setOpen({ kind: "share", siteId })} />
          ) : (
            <SharePanel site={openSite} />
          )}
        </Modal>
      )}
    </div>
  );
}

/** The title button covers the whole card (`after:inset-0`); inner controls sit above it (`relative z-10`). */
function Card({ site: s, arrangement, expanded, wide, onToggle, onOpen }: {
  site: CatalogRow;
  arrangement: string;
  expanded: boolean;
  wide: boolean;
  onToggle: () => void;
  onOpen: (kind: "clone" | "share") => void;
}) {
  const details = `details-${s.id}`;
  const of = <span className="sr-only"> {s.name}</span>;
  const tags = expanded ? s.tags : s.tags.slice(0, CARD_TAGS);
  return (
    <motion.li
      layout
      layoutDependency={arrangement}
      data-site-id={s.id}
      data-expanded={expanded || undefined}
      // Inline so framer-motion corrects them while the card is scaled.
      style={{
        borderRadius: 28,
        boxShadow: expanded ? "0 0 0 1px rgba(0,0,0,0.08), 0 32px 64px -24px rgba(0,0,0,0.32)" : "0 0 0 1px rgba(0,0,0,0.06), 0 16px 40px -20px rgba(0,0,0,0.2)",
      }}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden bg-background",
        expanded ? "z-10 md:col-span-2 lg:flex-row xl:col-span-3" : wide && "xl:col-span-2",
      )}
    >
      <motion.div layout layoutDependency={arrangement} className={cn("relative overflow-hidden bg-muted", expanded ? "h-64 sm:h-80 lg:h-auto lg:min-h-[30rem] lg:flex-1" : "min-h-52 flex-1")}>
        <SitePreview siteId={s.id} className="absolute inset-0" />
      </motion.div>
      <motion.div layout="position" layoutDependency={arrangement} className={cn("flex flex-col gap-4 bg-background p-4 sm:p-5", expanded && "sm:p-7 lg:w-[26rem] lg:shrink-0")}>
        <div className="flex items-start justify-between gap-3">
          <h2 className={cn("min-w-0 font-semibold tracking-tight break-words", expanded ? "text-2xl" : "text-lg")}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={details}
              onClick={onToggle}
              className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:after:inset-ring-6 focus-visible:after:inset-ring-white focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-foreground"
            >
              {s.name}
            </button>
          </h2>
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.06] transition-colors group-hover:bg-foreground/[0.12]">
            <ChevronDown className={cn("size-4 transition-transform duration-300 motion-reduce:transition-none", expanded && "rotate-180")} />
          </span>
        </div>
        <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
          <li className={cn(microPill, !s.isTemplate && "bg-foreground text-background")}>{s.isTemplate ? "Modèle" : "Client"}</li>
          {tags.map((t) => <li key={t} className={microPill}>{t}</li>)}
          {s.tags.length > tags.length && <li className={microPill}>+{s.tags.length - tags.length}<span className="sr-only"> autres tags</span></li>}
        </ul>
        <div id={details} hidden={!expanded}>
          {expanded && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.25 }} className="space-y-5">
              <TagEditor site={s} />
              <Detail label="Pages">
                {(s.slugs.length ? s.slugs : ["/"]).map((slug) => (
                  <li key={slug}><a href={editorHref(s.id, slug)} className={pillLink}><span className="sr-only">Modifier </span>{pageLabel(slug)}</a></li>
                ))}
              </Detail>
              <Detail label="Suivi">
                <li><Link href={`/dashboard/sites/${s.id}/messages`} className={pillLink}>Messages{of}</Link></li>
                {s.sourceName && <li className={cn(microPill, "h-8 px-3")}>Copié de {s.sourceName}</li>}
                {s.previewToken && s.previewExpiresAt && new Date(s.previewExpiresAt) > new Date() && (
                  <li className={cn(microPill, "h-8 px-3")}>Aperçu actif jusqu’au {new Date(s.previewExpiresAt).toLocaleDateString("fr-BE")}</li>
                )}
              </Detail>
            </motion.div>
          )}
        </div>
        <div className={cn("flex flex-wrap gap-1.5 sm:gap-2", expanded && "mt-auto pt-2")}>
          <button type="button" className={pillPrimary} onClick={() => onOpen("clone")}>Dupliquer pour un client{of}</button>
          <button type="button" className={pillOutline} onClick={() => onOpen("share")}>Partager{of}</button>
          <a href={editorHref(s.id, "/")} className={pillSecondary}>Modifier{of}</a>
        </div>
      </motion.div>
    </motion.li>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <ul className="flex flex-wrap gap-1.5">{children}</ul>
    </div>
  );
}

function TagEditor({ site }: { site: CatalogRow }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  if (!editing) {
    return (
      <button type="button" onClick={() => setEditing(true)} className={pillLink} aria-label={`${site.tags.length ? "Modifier" : "Ajouter"} les tags de ${site.name}`}>
        {site.tags.length ? "Modifier les tags" : "Ajouter des tags"}
      </button>
    );
  }
  return (
    <form
      className="relative z-10 flex gap-2"
      action={(form) => start(async () => {
        await updateSiteTagsAction(site.id, String(form.get("tags") ?? ""));
        setEditing(false);
      })}
    >
      <Input name="tags" defaultValue={site.tags.join(", ")} aria-label={`Tags de ${site.name}, séparés par des virgules`} autoFocus className="h-10 rounded-full px-4" />
      <button type="submit" disabled={pending} className={pillPrimary}>{pending ? "Enregistrement…" : "Enregistrer"}</button>
    </form>
  );
}

function CloneForm({ source, clients, onShare }: { source: CatalogRow; clients: Client[]; onShare: (siteId: string) => void }) {
  const [state, action, pending] = useActionState(cloneSiteForClientAction, null);
  const [owner, setOwner] = useState<"none" | "existing" | "new">("none");
  if (state?.ok) {
    return (
      <div role="status" className="space-y-3 text-sm">
        <p>Copie créée{state.clientEmail ? ` et attribuée à ${state.clientEmail}` : " (non attribuée)"}. Le site d’origine n’a pas été modifié.</p>
        <div className="flex flex-wrap gap-3">
          <a href={`/editor/${state.siteId}`} className={textLink}>Ouvrir dans l’éditeur</a>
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
            <span>Mot de passe temporaire (10 caractères min.)</span>
            <Input name="password" type="text" required minLength={10} autoComplete="off" />
          </label>
          <p className="text-xs text-muted-foreground sm:col-span-2">Le client devra le changer à sa première connexion.</p>
        </div>
      )}
      <button type="submit" disabled={pending} className={pillPrimary}>{pending ? "Copie…" : "Créer la copie"}</button>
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
          <button type="button" disabled={pending} className={pillPrimary} onClick={() => start(async () => void (await issuePreviewAction(site.id)))}>Créer un lien d’aperçu</button>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Valable jusqu’au {new Date(site.previewExpiresAt!).toLocaleDateString("fr-BE")}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input readOnly value={url} className="h-10" aria-label="Lien d’aperçu" onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className={pillPrimary} onClick={() => copy("link", url)}>Copier le lien</button>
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
              <button type="button" className={pillSecondary} onClick={() => copy("mail", `${message!.subject}\n\n${message!.body}`)}>Copier le message</button>
              <a href={message!.mailto} className={`self-center ${textLink}`}>Ouvrir dans ma messagerie</a>
            </div>
          </div>
        </>
      )}
      <p role="status" className="text-xs text-muted-foreground">{copied === "link" ? "Lien copié." : copied === "mail" ? "Message copié." : ""}</p>
    </div>
  );
}
