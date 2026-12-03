"use client";

import { useState } from "react";
import { Modal } from "@/components/app/Modal";
import { pillAccent, pillOutline } from "@/components/ui/pills";
import { acceptProposalAction, rejectProposalAction } from "./actions";

type Choice = "accept" | "reject";
const COPY: Record<Choice, { title: string; text: string; button: string }> = {
  accept: { title: "Accepter et publier ?", text: "Les pages proposées remplacent votre site en ligne, tout de suite.", button: "Accepter et publier" },
  reject: { title: "Refuser la proposition ?", text: "Votre site reste exactement tel qu’il est.", button: "Refuser" },
};

/** Accept / refuse, each confirmed. A stale proposal can only be refused. */
export function ProposalDecision({ siteId, stale, seenAt }: { siteId: string; stale: boolean; seenAt: number }) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide(c: Choice) {
    setBusy(true);
    const r = await (c === "accept" ? acceptProposalAction(siteId, seenAt) : rejectProposalAction(siteId));
    setBusy(false);
    setChoice(null);
    setError(r.error);
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {!stale && <button type="button" className={pillAccent} onClick={() => setChoice("accept")}>Accepter et publier</button>}
        <button type="button" className={pillOutline} onClick={() => setChoice("reject")}>Refuser</button>
      </div>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      {choice && (
        <Modal title={COPY[choice].title} closeLabel="Annuler" onClose={() => !busy && setChoice(null)}>
          <p className="leading-relaxed text-foreground/75">{COPY[choice].text}</p>
          <button type="button" aria-disabled={busy} className={choice === "accept" ? pillAccent : pillOutline} onClick={() => !busy && void decide(choice)}>
            {COPY[choice].button}
          </button>
        </Modal>
      )}
    </>
  );
}
