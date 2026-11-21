import type { Metadata } from "next";
import Link from "next/link";
import { safeNext } from "@/lib/auth";
import { loginAction, signupAction } from "./actions";
import { AuthShell, Field, FormError, submitClass } from "./AuthShell";

export const metadata: Metadata = { title: "Connexion" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

const RATE_LIMITED = "Trop de tentatives. Réessayez dans quelques minutes.";

const SIGNUP_ERRORS: Record<string, string> = {
  rate: RATE_LIMITED,
  invalid: "Adresse e-mail invalide.",
  length: "Le mot de passe doit faire au moins 8 caractères.",
  exists: "Impossible de créer un compte avec cette adresse. Essayez de vous connecter.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next, mode } = await searchParams;
  const nextPath = safeNext(next);
  const signup = mode === "signup";
  const err = typeof error === "string" ? error : undefined;
  const href = (m?: string) => {
    const q = new URLSearchParams();
    if (m) q.set("mode", m);
    if (nextPath) q.set("next", nextPath);
    return q.size ? `/login?${q}` : "/login";
  };

  const tab = (label: string, active: boolean, to: string) => (
    <Link
      href={to}
      aria-current={active ? "page" : undefined}
      className={`-mb-px border-b-2 pb-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 ${active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
    >
      {label}
    </Link>
  );

  return (
    <AuthShell eyebrow="Espace client" title={signup ? "Créer un compte" : "Connexion"}>
      <nav aria-label="Mode d’accès" className="mt-6 flex gap-6 border-b border-border">
        {tab("Connexion", !signup, href())}
        {tab("Créer un compte", signup, href("signup"))}
      </nav>

      {signup ? (
        <form action={signupAction} className="mt-8 space-y-5">
          <FormError message={err ? (SIGNUP_ERRORS[err] ?? SIGNUP_ERRORS.invalid) : undefined} />
          {nextPath && <input type="hidden" name="next" value={nextPath} />}
          <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
          <Field label="Mot de passe" name="password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="pw-hint" />
          <p id="pw-hint" className="-mt-3 text-sm text-muted-foreground">8 caractères minimum.</p>
          <button type="submit" className={submitClass}>Créer mon compte</button>
        </form>
      ) : (
        <form action={loginAction} className="mt-8 space-y-5">
          <FormError message={err ? (err === "rate" ? RATE_LIMITED : "E-mail ou mot de passe incorrect.") : undefined} />
          {nextPath && <input type="hidden" name="next" value={nextPath} />}
          <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
          <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
          <button type="submit" className={submitClass}>Se connecter</button>
        </form>
      )}
    </AuthShell>
  );
}
