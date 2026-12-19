"use client";

import { useActionState } from "react";
import { FormError, submitClass } from "../login/AuthShell";
import { PasswordFields } from "../login/ProfileFields";
import { resetPasswordAction } from "./actions";

const ERRORS: Record<string, string> = {
  rate: "Trop de tentatives. Réessayez dans quelques minutes.",
  length: "Le mot de passe doit faire au moins 10 caractères.",
  confirm: "Les mots de passe ne correspondent pas.",
};

/** Client form so an input error comes back with the token still in its hidden field, never in the URL. */
export function ResetForm({ token }: { token: string }) {
  const [error, action, pending] = useActionState(resetPasswordAction, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      <FormError message={error ? ERRORS[error] : undefined} />
      <input type="hidden" name="token" value={token} />
      <PasswordFields />
      <button type="submit" className={submitClass} disabled={pending}>Enregistrer le mot de passe</button>
    </form>
  );
}
