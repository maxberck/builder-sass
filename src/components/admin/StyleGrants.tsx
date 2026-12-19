"use client";

import { useOptimistic, useTransition } from "react";
import { setStyleGrantAction } from "@/app/admin/styles/actions";
import { card, cardTitle, microPill } from "@/components/ui/pills";
import { cn } from "@/lib/utils";

type Group = { type: string; styles: { key: string; name: string; aesthetic?: string }[] };

/** Unlock list shared by /admin/styles (`userId` null: every client) and a client's page (`global`: keys already on for everyone). */
export function StyleGrants({ catalog, featured, granted, global = [], userId }: {
  catalog: Group[]; featured: string[]; granted: string[]; global?: string[]; userId: string | null;
}) {
  const [, start] = useTransition();
  const [on, toggle] = useOptimistic(new Set(granted), (s, [key, v]: [string, boolean]) => {
    const n = new Set(s);
    if (v) n.add(key); else n.delete(key);
    return n;
  });
  const inc = new Set(featured), all = new Set(global);
  return (
    <div className="space-y-4">
      {catalog.map((g) => (
        <details key={g.type} className={cn(card, "p-4 sm:p-5")}>
          <summary className={cn(cardTitle, "cursor-pointer")}>{g.type === "root" ? "Toute la page" : g.type} ({g.styles.length})</summary>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {g.styles.map((s) => {
              const note = inc.has(s.key) ? "Inclus" : userId && all.has(s.key) ? "Pour tous" : null;
              return (
                <li key={s.key}>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={note !== null || on.has(s.key)}
                      disabled={note !== null}
                      onChange={(e) => start(async () => { toggle([s.key, e.target.checked]); await setStyleGrantAction(userId, s.key, e.target.checked); })}
                    />
                    <span>{s.aesthetic ? `${s.aesthetic} · ` : ""}{s.name}</span>
                    {note && <span className={microPill}>{note}</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}
