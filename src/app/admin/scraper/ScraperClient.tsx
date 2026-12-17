"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useState, useTransition } from "react";
import { Modal } from "@/components/app/Modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { card, cardTitle, microPill, pillLink, pillOutline } from "@/components/ui/pills";
import { Textarea } from "@/components/ui/textarea";
import type { Lead } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";
import { updateLeadStatusAction } from "./actions";
import { auditNotesFr, byContact, LEAD_STATUSES, mapsUrl, PRIORITIES, priorityOf, searchRank, STATUS_LABELS, type LeadStatus } from "./statuses";

export function ScrapeForms() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run(body: object) {
    setBusy(true);
    setMsg("Recherche et audit en cours, jusqu’à quelques minutes…");
    try {
      const res = await fetch("/api/admin/scrape", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      const s = (n: number) => (n > 1 ? "s" : "");
      setMsg(
        res.ok
          ? [
              `${json.count} prospect${s(json.count)} audité${s(json.count)} et enregistré${s(json.count)}.`,
              json.skipped ? `${json.skipped} déjà enregistré${s(json.skipped)}, ignoré${s(json.skipped)}.` : "",
              json.remaining ? `Encore ${json.remaining} à auditer : relancez la même recherche.` : "",
            ].filter(Boolean).join(" ")
          : `Échec de la recherche : ${json.error}`,
      );
      router.refresh();
    } catch (e) {
      setMsg(`Échec de la recherche : ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
        <form
          className={cn(card, "flex flex-col gap-5 p-5 sm:p-7")}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run({ mode: "niche", niche: fd.get("niche"), city: fd.get("city"), country: fd.get("country"), limit: Number(fd.get("limit")), skipKnown: fd.get("skipKnown") === "on" });
          }}
        >
          <h2 className={cardTitle}>Par secteur et ville</h2>
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Secteur (tag OpenStreetMap, en anglais : restaurant, cafe, bakery, bar)</span>
            <Input name="niche" required placeholder="restaurant" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Ville ou commune (français, néerlandais ou anglais : Bruxelles, Ixelles, Gent)</span>
            <Input name="city" required placeholder="Bruxelles" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="grid gap-1.5 text-sm font-medium">
              <span>Pays (code ISO)</span>
              <Input name="country" required defaultValue="BE" maxLength={2} pattern="[A-Za-z]{2}" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              <span>Nombre maximum</span>
              <select name="limit" defaultValue="100" className={cn(field, "h-11 px-3")}>
                <option value="50">50 (≈ 1 min)</option>
                <option value="100">100 (≈ 2 min)</option>
                <option value="200">200 (≈ 4 min)</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="skipKnown" defaultChecked className="size-4 accent-current" />
            <span>Ignorer les prospects déjà enregistrés (décocher pour réauditer les premiers)</span>
          </label>
          <Button type="submit" disabled={busy} className="mt-auto self-start">Rechercher et auditer</Button>
        </form>

        <form
          className={cn(card, "flex flex-col gap-5 p-5 sm:p-7")}
          onSubmit={(e) => {
            e.preventDefault();
            const urls = String(new FormData(e.currentTarget).get("urls")).split(/\s+/).filter(Boolean);
            run({ mode: "urls", urls });
          }}
        >
          <h2 className={cardTitle}>Par liste de sites</h2>
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Une adresse ou un domaine par ligne, 100 maximum</span>
            <Textarea name="urls" required rows={5} className="min-h-32" placeholder={"exemple.be\nhttps://autre-exemple.be"} />
          </label>
          <Button type="submit" variant="outline" disabled={busy} className="mt-auto self-start">Auditer la liste</Button>
        </form>
      </div>
      {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
    </div>
  );
}

export function StatusSelect({ id, status, label }: { id: string; status: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={label}
      defaultValue={status}
      disabled={pending}
      onChange={(e) => start(() => updateLeadStatusAction(id, e.target.value))}
      className={cn(field, "h-9 max-w-40 rounded-full px-3")}
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
      ))}
    </select>
  );
}

const dateFr = new Intl.DateTimeFormat("fr-BE", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Prospects as cards: grouped by priority, or ranked by closeness to the search (name or street). */
export function LeadBoard({ leads }: { leads: Lead[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim());
  const [openId, setOpenId] = useState<string | null>(null);
  const open = leads.find((l) => l.id === openId);

  const found = q
    ? leads
        .map((l) => ({ l, rank: searchRank(l, q) }))
        .filter((r): r is { l: Lead; rank: number } => r.rank !== null)
        .sort((a, b) => a.rank - b.rank || byContact(a.l, b.l))
        .map((r) => r.l)
    : [];
  const groups = PRIORITIES.map((p) => ({
    ...p,
    leads: leads.filter((l) => priorityOf(l) === p.key).sort(byContact),
  }));

  return (
    <div className="space-y-8">
      <label className="grid max-w-xl gap-1.5 text-sm font-medium">
        <span>Rechercher par nom ou par rue</span>
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Café Georgette, rue Haute…" />
      </label>

      {q ? (
        <section aria-labelledby="results-title" className="space-y-3">
          <h3 id="results-title" className="text-lg font-semibold">
            Résultats <span className="text-muted-foreground tabular-nums">({found.length})</span>
          </h3>
          {found.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun prospect ne correspond à « {q} ».</p>
          ) : (
            <LeadGrid key={q} leads={found} onOpen={setOpenId} />
          )}
        </section>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Résumé par priorité">
            {groups.map((g) => (
              <li key={g.key}>
                <a href={`#${g.key}`} className={cn(card, "block p-4 hover:bg-muted/40")}>
                  <span className="block text-2xl font-semibold tabular-nums">{g.leads.length}</span>
                  <span className="block text-sm font-medium">{g.title}</span>
                  <span className="block text-xs text-muted-foreground">{g.hint}</span>
                </a>
              </li>
            ))}
          </ul>
          {groups.map((g) =>
            g.leads.length === 0 ? null : (
              <section key={g.key} id={g.key} aria-labelledby={`${g.key}-title`} className="scroll-mt-24 space-y-3">
                <div>
                  <h3 id={`${g.key}-title`} className="text-lg font-semibold">
                    {g.title} <span className="text-muted-foreground tabular-nums">({g.leads.length})</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">{g.hint}</p>
                </div>
                <LeadGrid leads={g.leads} onOpen={setOpenId} />
              </section>
            ),
          )}
        </>
      )}

      {open && <LeadDetails lead={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function ScoreBadge({ lead: l }: { lead: Lead }) {
  if (!l.websiteUrl) return <Badge>Aucun site</Badge>;
  const urgent = l.techScore < 50;
  return (
    <Badge variant={urgent ? "default" : "outline"} className={cn("tabular-nums", l.techScore >= 80 && "text-muted-foreground")}>
      {urgent && <span aria-hidden className="size-1.5 rounded-full bg-background" />}
      {l.techScore}/100
      {urgent && <span className="sr-only"> prioritaire</span>}
    </Badge>
  );
}

const PAGE = 60; // cards drawn at a time: thousands of leads stay smooth

function LeadGrid({ leads, onOpen }: { leads: Lead[]; onOpen: (id: string) => void }) {
  const [shown, setShown] = useState(PAGE);
  return (
    <div className="space-y-4">
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {leads.slice(0, shown).map((l) => (
          <li
            key={l.id}
            className={cn(
              card,
              "relative flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_20px_44px_-20px_rgb(0_0_0/0.3)] has-focus-visible:outline-2 has-focus-visible:outline-foreground motion-reduce:transition-none motion-reduce:hover:translate-y-0",
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {/* The title's button covers the whole card (::after): one control per card, named by the company. */}
                <h4 className="font-semibold break-words">
                  <button
                    type="button"
                    onClick={() => onOpen(l.id)}
                    className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-[inherit]"
                  >
                    {l.companyName}
                  </button>
                </h4>
                <p className="text-xs text-muted-foreground">{[l.cuisine ?? l.category, l.city].filter(Boolean).join(" · ")}</p>
              </div>
              <ScoreBadge lead={l} />
            </div>
            {l.address && <p className="text-sm text-muted-foreground">{l.address}</p>}
            <div className="mt-auto flex flex-wrap gap-1.5">
              <span className={microPill}>{STATUS_LABELS[l.status as LeadStatus] ?? l.status}</span>
              {l.email && <span className={microPill}>E-mail</span>}
              {l.phone && <span className={microPill}>Téléphone</span>}
              {!l.email && !l.phone && <span className={microPill}>Aucun contact</span>}
            </div>
          </li>
        ))}
      </ul>
      {leads.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className={pillOutline}>
          Afficher plus ({leads.length - shown} restants)
        </button>
      )}
    </div>
  );
}

function LeadDetails({ lead: l, onClose }: { lead: Lead; onClose: () => void }) {
  const row = "grid gap-0.5 sm:grid-cols-[8rem_1fr] sm:gap-3";
  return (
    <Modal title={l.companyName} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2">
        <ScoreBadge lead={l} />
        {(l.cuisine ?? l.category) && <span className={microPill}>{l.cuisine ?? l.category}</span>}
      </div>
      <dl className="space-y-3 text-sm">
        <div className={row}>
          <dt className="text-muted-foreground">Adresse</dt>
          <dd>{[l.address, l.address?.includes(l.city ?? "") ? null : l.city].filter(Boolean).join(", ") || "Inconnue"}</dd>
        </div>
        <div className={row}>
          <dt className="text-muted-foreground">Site web</dt>
          <dd className="break-all">
            {l.websiteUrl ? (
              <a href={l.websiteUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {l.websiteUrl}
              </a>
            ) : (
              "Aucun"
            )}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-muted-foreground">E-mail</dt>
          <dd className="break-all">
            {l.email ? (
              <a href={`mailto:${l.email}`} className="underline underline-offset-2">
                {l.email}
              </a>
            ) : (
              "Inconnu"
            )}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-muted-foreground">Téléphone</dt>
          <dd>
            {l.phone ? (
              <a href={`tel:${l.phone}`} className="underline underline-offset-2">
                {l.phone}
              </a>
            ) : (
              "Inconnu"
            )}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-muted-foreground">Audit</dt>
          <dd>
            {l.auditNotes ? auditNotesFr(l.auditNotes) : "Aucune note"}
            <span className="block text-xs text-muted-foreground">Audité le {dateFr.format(l.auditedAt)}</span>
          </dd>
        </div>
        <div className={row}>
          <dt className="text-muted-foreground">Statut</dt>
          <dd>
            <StatusSelect id={l.id} status={l.status} label={`Statut de ${l.companyName}`} />
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <a href={mapsUrl(l)} target="_blank" rel="noreferrer" className={pillLink}>
          Ouvrir dans Google Maps
        </a>
        {l.osmUrl && (
          <a href={l.osmUrl} target="_blank" rel="noreferrer" className={pillLink}>
            Fiche OpenStreetMap
          </a>
        )}
      </div>
    </Modal>
  );
}
