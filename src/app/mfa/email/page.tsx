import type { Metadata } from "next";
import { pillDanger, pillSecondary } from "@/components/ui/pills";
import { requireMfaChallenge } from "@/lib/authorization";
import { cn } from "@/lib/utils";
import { logoutAction } from "../../login/actions";
import { AuthShell, Field, FormError, submitClass } from "../../login/AuthShell";
import { resendEmailCodeAction, verifyEmailCodeAction } from "../actions";

export const metadata: Metadata = { title: "Code de connexion" };

// Reads searchParams/cookies per request: render on demand instead of prerendering.
export const instant = false;

const errors: Record<string, string> = {
  code: "Code invalide ou expiré.",
  rate: "Trop de tentatives. Réessayez dans quelques minutes.",
};

export default async function MfaEmailPage({ searchParams }: PageProps<"/mfa/email">) {
  // A dead challenge (taken-address signup) renders the same page: nothing here may depend on the user.
  await requireMfaChallenge("email");
  const { error, sent } = await searchParams;

  return (
    <AuthShell eyebrow="Sécurité" title="Code de connexion">
      <p className="mt-3 text-sm text-muted-foreground">Nous avons envoyé un code à 6 chiffres à votre adresse e-mail. Il est valable 10 minutes.</p>
      <form action={verifyEmailCodeAction} className="mt-8 space-y-5">
        <FormError message={typeof error === "string" ? errors[error] : undefined} />
        {sent && !error && <p role="status" className="text-sm text-muted-foreground">Un nouveau code vient d’être envoyé.</p>}
        <Field label="Code à 6 chiffres" name="code" inputMode="numeric" autoComplete="one-time-code" spellCheck={false} required autoFocus />
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="remember" defaultChecked className="size-4 accent-foreground" />
          Se souvenir de cet appareil pendant 30 jours
        </label>
        <button type="submit" className={submitClass}>Vérifier</button>
      </form>
      <form action={resendEmailCodeAction} className="mt-4">
        <button type="submit" className={cn(pillSecondary, "w-full")}>Renvoyer un code</button>
      </form>
      <form action={logoutAction} className="mt-4">
        <button type="submit" className={cn(pillDanger, "w-full")}>Se déconnecter</button>
      </form>
    </AuthShell>
  );
}
