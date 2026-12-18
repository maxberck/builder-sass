import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, Field, submitClass } from "../login/AuthShell";
import { forgotPasswordAction } from "./actions";

export const metadata: Metadata = { title: "Mot de passe oublié" };

// Reads searchParams per request: render on demand instead of prerendering.
export const instant = false;

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { sent } = await searchParams;
  return (
    <AuthShell eyebrow="Mot de passe oublié" title="Recevoir un lien de réinitialisation">
      {sent ? (
        <p role="status" className="mt-6 text-sm">Si un compte existe pour cette adresse, un e-mail vient d’être envoyé.</p>
      ) : (
        <form action={forgotPasswordAction} className="mt-8 space-y-5">
          <p className="text-sm text-muted-foreground">Indiquez l’adresse de votre compte : vous recevrez un lien valable 30 minutes.</p>
          <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required autoFocus />
          <button type="submit" className={submitClass}>Envoyer le lien</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link href="/login" className="underline underline-offset-4">Retour à la connexion</Link></p>
    </AuthShell>
  );
}
