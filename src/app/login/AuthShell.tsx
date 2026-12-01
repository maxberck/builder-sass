import Link from "next/link";
import { card, pillPrimary, pillSecondary } from "@/components/ui/pills";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Shared frame for /login and /change-password, in the dashboards' look. */
export function AuthShell({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col bg-muted [--muted-foreground:oklch(0.5_0_0)] px-4 py-6 sm:px-6">
      <Link href="/" className={cn(pillSecondary, "self-start")}>
        ← Retour à l’accueil
      </Link>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
        <div className={cn(card, "p-6 sm:p-9")}>
          <p className="text-sm text-muted-foreground">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

export function Field({ label, ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>{label}</span>
      <Input {...props} />
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm text-foreground">
      {message}
    </p>
  );
}

export const submitClass = cn(pillPrimary, "h-11 w-full text-sm");
