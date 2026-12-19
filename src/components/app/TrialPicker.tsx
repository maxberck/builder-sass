"use client";

import { useState, useTransition } from "react";
import { replaceTrialAction } from "@/app/dashboard/actions";
import { Modal } from "@/components/app/Modal";
import { pillPrimary, pillSecondary } from "@/components/ui/pills";

export type TrialModel = { id: string; name: string; style: string; image: string };

/** « Essayer un autre modèle »: pick one of the five, confirm, the trial is replaced and the dashboard opens. */
/** `onLeave`: runs just before the page is left (the editor drops its unsaved-changes prompt: the confirmation already said they are lost). */
export function TrialPicker({ models, className, onLeave }: { models: TrialModel[]; className?: string; onLeave?: () => void }) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<TrialModel | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const close = () => { setOpen(false); setChosen(null); setError(""); };
  const confirm = () => start(async () => {
    const r = await replaceTrialAction(chosen!.id);
    if ("error" in r) setError(r.error);
    else {
      onLeave?.();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- document navigation on purpose (editor rules)
      window.location.href = "/dashboard"; // the old trial site is gone: a document navigation, not an editor soft one
    }
  });
  return (
    <>
      <button type="button" className={className ?? pillSecondary} onClick={() => setOpen(true)}>Essayer un autre modèle</button>
      {open && (
        <Modal title={chosen ? `Essayer ${chosen.name} ?` : "Essayer un autre modèle"} onClose={close}>
          {chosen ? (
            <div className="space-y-4">
              <p className="leading-relaxed">Vos modifications d&apos;essai seront perdues.</p>
              {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" className={pillSecondary} disabled={busy} onClick={() => { setChosen(null); setError(""); }}>Retour</button>
                <button type="button" className={pillPrimary} disabled={busy} onClick={confirm}>{busy ? "Chargement…" : "Remplacer mon essai"}</button>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3">
              {models.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setChosen(m)} className="block w-full overflow-hidden rounded-2xl border border-foreground/15 text-left transition hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash, next/image hosts not configured */}
                    <img src={m.image} alt="" loading="lazy" className="h-24 w-full object-cover" />
                    <span className="block p-3"><span className="block text-sm font-semibold break-words">{m.name}</span><span className="block text-xs text-muted-foreground">{m.style}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
