import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { pillSecondary } from "@/components/ui/pills";
import { getCurrentSession } from "@/lib/authorization";
import { readChallenge } from "@/lib/mfa";
import { cn } from "@/lib/utils";
import { changePasswordAction, logoutAction } from "../login/actions";
import { AuthShell, Field, FormError, submitClass } from "../login/AuthShell";

export const metadata: Metadata = { title: "Changer le mot de passe" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

const ERRORS: Record<string, string> = {
  current: "Le mot de passe actuel est incorrect.",
  length: "Le nouveau mot de passe doit contenir au moins 10 caractères.",
  match: "Les deux nouveaux mots de passe ne sont pas identiques.",
  same: "Choisissez un mot de passe différent de l’actuel.",
  rate: "Trop de tentatives. Réessayez dans quelques minutes.",
};

export default async function ChangePasswordPage({ searchParams }: PageProps<"/change-password">) {
  const session = await getCurrentSession();
  // Without a session: an admin's first login, between the password and the enrollment steps.
  const firstLogin = !session && (await readChallenge("enroll"))?.user.mustChangePassword;
  if (!session && !firstLogin) redirect("/login");
  const mcp = firstLogin || session?.mcp;
  const { error } = await searchParams;

  return (
    <AuthShell eyebrow={mcp ? "Première connexion" : "Sécurité"} title="Choisissez un nouveau mot de passe">
      {mcp && (
        <p className="mt-3 text-sm text-muted-foreground">
          Votre compte utilise un mot de passe provisoire. Remplacez-le pour accéder à l’administration, au tableau de bord et à l’éditeur.
        </p>
      )}
      <form action={changePasswordAction} className="mt-8 space-y-5">
        <FormError message={typeof error === "string" ? ERRORS[error] : undefined} />
        <Field label="Mot de passe actuel" name="current" type="password" autoComplete="current-password" required />
        <Field label="Nouveau mot de passe (10 caractères minimum)" name="password" type="password" autoComplete="new-password" minLength={10} required />
        <Field label="Confirmer le nouveau mot de passe" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        <button type="submit" className={submitClass}>Enregistrer</button>
      </form>
      <form action={logoutAction} className="mt-4">
        <button type="submit" className={cn(pillSecondary, "w-full")}>Se déconnecter</button>
      </form>
    </AuthShell>
  );
}
