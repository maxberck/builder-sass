import type { Metadata } from "next";
import { pillSecondary } from "@/components/ui/pills";
import { requireMfaChallenge } from "@/lib/authorization";
import { cn } from "@/lib/utils";
import { logoutAction } from "../../login/actions";
import { AuthShell, Field, FormError, submitClass } from "../../login/AuthShell";
import { verifyMfaAction } from "../actions";

export const metadata: Metadata = { title: "Vérification en deux étapes" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

export default async function MfaVerifyPage({ searchParams }: PageProps<"/mfa/verify">) {
  await requireMfaChallenge("verify");
  const { error } = await searchParams;

  return (
    <AuthShell eyebrow="Sécurité" title="Vérification en deux étapes">
      <p className="mt-3 text-sm text-muted-foreground">Entrez le code affiché par votre application d’authentification, ou l’un de vos codes de secours.</p>
      <form action={verifyMfaAction} className="mt-8 space-y-5">
        <FormError message={error === "code" ? "Code invalide ou déjà utilisé." : undefined} />
        <Field label="Code à 6 chiffres ou code de secours" name="code" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} required autoFocus />
        <button type="submit" className={submitClass}>Vérifier</button>
      </form>
      <form action={logoutAction} className="mt-4">
        <button type="submit" className={cn(pillSecondary, "w-full")}>Se déconnecter</button>
      </form>
    </AuthShell>
  );
}
