"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { field, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { updateLeadStatusAction } from "./actions";
import { LEAD_STATUSES, STATUS_LABELS } from "./statuses";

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
      setMsg(res.ok ? `${json.count} prospect${json.count > 1 ? "s" : ""} audité${json.count > 1 ? "s" : ""} et enregistré${json.count > 1 ? "s" : ""}.` : `Échec de la recherche : ${json.error}`);
      router.refresh();
    } catch (e) {
      setMsg(`Échec de la recherche : ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid border border-foreground md:grid-cols-2">
        <form
          className="flex flex-col gap-5 p-5 max-md:border-b border-foreground sm:p-6 md:border-r"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run({ mode: "niche", niche: fd.get("niche"), city: fd.get("city") });
          }}
        >
          <h2 className="text-xl font-bold tracking-tight">Par secteur et ville</h2>
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Secteur (tag OpenStreetMap, en anglais : bakery, plumber, dentist)</span>
            <Input name="niche" required placeholder="bakery" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Ville</span>
            <Input name="city" required placeholder="Namur" />
          </label>
          <Button type="submit" disabled={busy} className="mt-auto self-start">Rechercher et auditer</Button>
        </form>

        <form
          className="flex flex-col gap-5 p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            const urls = String(new FormData(e.currentTarget).get("urls")).split(/\s+/).filter(Boolean);
            run({ mode: "urls", urls });
          }}
        >
          <h2 className="text-xl font-bold tracking-tight">Par liste de sites</h2>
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
      className={cn(field, "h-9 max-w-40 px-2")}
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
      ))}
    </select>
  );
}
