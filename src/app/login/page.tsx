import type { Metadata } from "next";
import Link from "next/link";
import { segments, segmentState } from "@/components/ui/pills";
import { safeNext } from "@/lib/auth";
import { loginAction, signupAction } from "./actions";
import { AuthShell, Field, FormError, submitClass } from "./AuthShell";
import { PasswordFields, ProfileFields } from "./ProfileFields";

export const metadata: Metadata = { title: "Connexion" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

const RATE_LIMITED = "Trop de tentatives. Réessayez dans quelques minutes.";

const LOGIN_ERRORS: Record<string, string> = {
  rate: RATE_LIMITED,
  config: "Connexion administrateur indisponible : configuration du serveur incomplète.",
};

const SIGNUP_ERRORS: Record<string, string> = {
  rate: RATE_LIMITED,
  invalid: "Adresse e-mail invalide.",
  length: "Le mot de passe doit faire au moins 10 caractères.",
  confirm: "Les mots de passe ne correspondent pas.",
  profile: "Vérifiez les champs du profil.",
  exists: "Impossible de créer un compte avec cette adresse. Essayez de vous connecter.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next, mode, reset } = await searchParams;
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
      className={segmentState}
    >
      {label}
    </Link>
  );

  return (
    <AuthShell eyebrow="Espace client" title={signup ? "Créer un compte" : "Connexion"}>
      <nav aria-label="Mode d’accès" className={`${segments} mt-6`}>
        {tab("Connexion", !signup, href())}
        {tab("Créer un compte", signup, href("signup"))}
      </nav>

      {signup ? (
        <form action={signupAction} className="mt-8 space-y-5">
          <FormError message={err ? (SIGNUP_ERRORS[err] ?? SIGNUP_ERRORS.invalid) : undefined} />
          {nextPath && <input type="hidden" name="next" value={nextPath} />}
          <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
          <ProfileFields />
          <PasswordFields />
          <button type="submit" className={submitClass}>Créer mon compte</button>
        </form>
      ) : (
        <form action={loginAction} className="mt-8 space-y-5">
          {reset && !err && <p role="status" className="rounded-xl bg-muted px-3.5 py-2.5 text-sm">Mot de passe modifié. Connectez-vous avec le nouveau.</p>}
          <FormError message={err ? (LOGIN_ERRORS[err] ?? "E-mail ou mot de passe incorrect.") : undefined} />
          {nextPath && <input type="hidden" name="next" value={nextPath} />}
          <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
          <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
          <button type="submit" className={submitClass}>Se connecter</button>
          <p className="text-center text-sm"><Link href="/forgot-password" className="underline underline-offset-4">Mot de passe oublié ?</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
