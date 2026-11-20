"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateLeadStatusAction } from "./actions";
import { LEAD_STATUSES } from "./statuses";

export function ScrapeForms() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run(body: object) {
    setBusy(true);
    setMsg("Scraping… this can take a minute.");
    try {
      const res = await fetch("/api/admin/scrape", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      setMsg(res.ok ? `${json.count} leads audited and saved.` : `Error: ${json.error}`);
      router.refresh();
    } catch (e) {
      setMsg(`Error: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-4 md:grid-cols-2">
        <form
          className="space-y-3 rounded-xl border border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run({ mode: "niche", niche: fd.get("niche"), city: fd.get("city") });
          }}
        >
          <h2 className="font-medium">Search by niche + city</h2>
          <label className="block space-y-1 text-sm">
            <span>Niche (OSM tag, e.g. bakery, plumber, dentist)</span>
            <Input name="niche" required placeholder="bakery" />
          </label>
          <label className="block space-y-1 text-sm">
            <span>City</span>
            <Input name="city" required placeholder="Lyon" />
          </label>
          <Button type="submit" disabled={busy}>Search & audit</Button>
        </form>

        <form
          className="space-y-3 rounded-xl border border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const urls = String(new FormData(e.currentTarget).get("urls")).split(/\s+/).filter(Boolean);
            run({ mode: "urls", urls });
          }}
        >
          <h2 className="font-medium">Bulk URL audit</h2>
          <label className="block space-y-1 text-sm">
            <span>One URL or domain per line (max 100)</span>
            <Textarea name="urls" required rows={5} placeholder={"example.com\nhttps://another.fr"} />
          </label>
          <Button type="submit" disabled={busy}>Audit URLs</Button>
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
      className="rounded-md border border-input bg-background px-2 py-1 text-sm"
    >
      {LEAD_STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
