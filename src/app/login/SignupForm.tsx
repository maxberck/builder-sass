"use client";

import { useActionState } from "react";
import { signupAction, type SignupState } from "./actions";
import { Field, FormError, submitClass } from "./AuthShell";
import { PasswordFields, ProfileFields } from "./ProfileFields";

/** Client form so a refusal names the field and keeps what was typed (passwords excepted). */
export function SignupForm({ next }: { next: string | null }) {
  const [state, action, pending] = useActionState(signupAction, { error: null } as SignupState);
  const v = state.values ?? {};
  return (
    // Remount on new values: React resets the form after the action, and a <select> ignores a changed defaultValue.
    <form key={JSON.stringify(v)} action={action} className="mt-8 space-y-5">
      <FormError message={state.error ?? undefined} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" defaultValue={v.email} required autoFocus />
      <ProfileFields values={v} />
      <PasswordFields />
      <button type="submit" className={submitClass} disabled={pending}>Créer mon compte</button>
    </form>
  );
}
