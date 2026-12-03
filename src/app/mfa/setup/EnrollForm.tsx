"use client";

import { useActionState, useState } from "react";
import { pillPrimary, pillSecondary } from "@/components/ui/pills";
import { cn } from "@/lib/utils";
import { Field, FormError, submitClass } from "../../login/AuthShell";
import { confirmEnrollmentAction } from "./actions";

/** Copies `text`, or the text of the element `target` (so the setup key never travels as a client prop). */
export function CopyButton({ label, text, target }: { label: string; text?: string; target?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const value = text ?? (target ? document.getElementById(target)?.textContent : null);
    if (value) navigator.clipboard.writeText(value).then(() => setCopied(true), () => setCopied(false));
  };
  return (
    <button type="button" onClick={copy} className={pillSecondary} aria-live="polite">
      {copied ? "Copié" : label}
    </button>
  );
}

export function EnrollForm() {
  const [state, action, pending] = useActionState(confirmEnrollmentAction, {});

  if (state.codes) {
    return (
      <div className="mt-8 space-y-5">
        <h2 className="text-lg font-semibold tracking-tight">Vos codes de secours</h2>
        <p className="text-sm text-muted-foreground">
          Gardez-les en lieu sûr : ils remplacent l’application si vous perdez votre téléphone. Ils ne s’afficheront plus. Chacun ne sert qu’une fois.
        </p>
        <ul className="grid grid-cols-1 gap-1.5 rounded-xl bg-muted p-4 font-mono text-sm sm:grid-cols-2">
          {state.codes.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2">
          <CopyButton label="Copier les codes" text={state.codes.join("\n")} />
          {/* Document navigation: the next page loads with the new session cookie. */}
          <a href="/admin/sites" className={cn(pillPrimary, "flex-1")}>Continuer</a>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="mt-8 space-y-5">
      <FormError message={state.error === "code" ? "Code invalide. Vérifiez l’heure de votre téléphone et réessayez." : undefined} />
      <Field label="Code à 6 chiffres" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required />
      <button type="submit" disabled={pending} className={submitClass}>Activer</button>
    </form>
  );
}
