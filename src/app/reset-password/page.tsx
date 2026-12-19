import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, FormError } from "../login/AuthShell";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

// Reads searchParams per request: render on demand instead of prerendering.
export const instant = false;

// No third-party resource here: with the existing Referrer-Policy the token in the URL never leaves the app.
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;
  return (
    <AuthShell eyebrow="Mot de passe oublié" title="Choisissez un nouveau mot de passe">
      {typeof token === "string" && token && !error ? (
        <ResetForm token={token} />
      ) : (
        <div className="mt-8 space-y-5">
          <FormError message="Lien invalide ou expiré. Demandez-en un nouveau." />
          <p className="text-center text-sm"><Link href="/forgot-password" className="underline underline-offset-4">Demander un nouveau lien</Link></p>
        </div>
      )}
    </AuthShell>
  );
}
