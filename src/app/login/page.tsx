import type { Metadata } from "next";
import { safeNext } from "@/lib/auth";
import { loginAction } from "./actions";
import { AuthShell, Field, FormError, submitClass } from "./AuthShell";

export const metadata: Metadata = { title: "Connexion" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next } = await searchParams;
  const nextPath = safeNext(next);

  return (
    <AuthShell eyebrow="Espace client" title="Connexion">
      <form action={loginAction} className="mt-8 space-y-5">
        <FormError message={error ? "E-mail ou mot de passe incorrect." : undefined} />
        {nextPath && <input type="hidden" name="next" value={nextPath} />}
        <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
        <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
        <button type="submit" className={submitClass}>Se connecter</button>
      </form>
    </AuthShell>
  );
}
