import type { Metadata } from "next";
import { pillSecondary } from "@/components/ui/pills";
import { getCurrentSession, requireMfaChallenge } from "@/lib/authorization";
import { pendingSecret } from "@/lib/mfa";
import { otpauthUri } from "@/lib/totp";
import { cn } from "@/lib/utils";
import { logoutAction } from "../../login/actions";
import { AuthShell } from "../../login/AuthShell";
import { QrCode } from "../QrCode";
import { CopyButton, EnrollForm } from "./EnrollForm";

export const metadata: Metadata = { title: "Activer la vérification en deux étapes" };

// Reads cookies per request: render on demand instead of prerendering.
export const instant = false;

export default async function MfaSetupPage() {
  // confirmEnrollmentAction swaps the challenge for a session, which re-renders this page:
  // skip the guard then, so EnrollForm stays mounted and keeps the codes it just received.
  const enrolled = (await getCurrentSession())?.role === "ADMIN";
  const pending = enrolled ? null : await requireMfaChallenge("enroll");
  const secret = pending ? pendingSecret(pending.user) : null;

  return (
    <AuthShell eyebrow="Sécurité" title="Activez la vérification en deux étapes">
      {pending && secret && (
        <>
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>Installez une application d’authentification sur votre téléphone.</li>
            <li>Scannez le QR code ou saisissez la clé ci-dessous.</li>
            <li>Entrez le code à 6 chiffres affiché par l’application.</li>
          </ol>
          <div className="mt-6 flex justify-center">
            <QrCode value={otpauthUri(secret, pending.user.email)} label="QR code à scanner avec votre application d’authentification" />
          </div>
          <div className="mt-6 grid gap-2">
            <p className="text-sm font-medium">Clé de configuration</p>
            <p id="mfa-key" className="flex flex-wrap gap-x-2 font-mono text-sm break-all">
              {secret.match(/.{1,4}/g)?.map((g, i) => <span key={i}>{g}</span>)}
            </p>
            <div><CopyButton label="Copier la clé" target="mfa-key" /></div>
          </div>
        </>
      )}
      <EnrollForm />
      {pending && (
        <form action={logoutAction} className="mt-4">
          <button type="submit" className={cn(pillSecondary, "w-full")}>Se déconnecter</button>
        </form>
      )}
    </AuthShell>
  );
}
