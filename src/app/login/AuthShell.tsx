import Link from "next/link";

/** Shared frame for /login and /change-password, matching the landing page's restrained style. */
export function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col bg-background px-4 py-6 sm:px-6">
      <Link href="/" className="w-fit font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4">
        ← Retour à l’accueil
      </Link>
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <p className="w-fit bg-foreground px-2 py-1 font-mono text-xs uppercase tracking-wider text-background">{eyebrow}</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export function Field({ label, ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      <input
        {...props}
        className="h-11 w-full border border-foreground bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
      />
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="border-l-4 border-destructive bg-destructive/10 px-3 py-2 text-sm text-foreground">
      {message}
    </p>
  );
}

export const submitClass =
  "h-11 w-full bg-foreground font-medium text-background hover:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
