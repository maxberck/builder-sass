import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { card, cardTitle, pillLink, pillPrimary } from "@/components/ui/pills";
import { homePath } from "@/lib/auth";
import { requireUser } from "@/lib/authorization";
import { featuredDemos, modelFromKey, modelName } from "@/lib/demo";
import { newUploadId, openOrder } from "@/lib/order-store";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { ClearDraft, OrderForm } from "./OrderForm";

export const metadata: Metadata = { title: "Commander" };

// Per-request user data and a fresh uploadId: render on demand instead of prerendering.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeZone: "Europe/Brussels" });
const STATUS = { RECEIVED: "Reçue", IN_PROGRESS: "En préparation", DELIVERED: "Livrée", CANCELLED: "Annulée" } as const;

const STEPS = [
  "Vous nous parlez de votre restaurant et envoyez vos photos et votre carte.",
  "Nous préparons votre site avec votre ambiance et vos informations.",
  "Vous le découvrez dans votre espace dès qu'il est prêt.",
];

function HowItWorks() {
  return (
    <section aria-labelledby="etapes" className={cn(card, "p-5 sm:p-7")}>
      <h2 id="etapes" className={cardTitle}>Comment ça se passe</h2>
      <ol className="mt-4 space-y-3">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-3 leading-relaxed">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">{i + 1}</span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function OrderPage({ searchParams }: PageProps<"/commander">) {
  const session = await requireUser();
  // An admin doesn't order (and the cookie's role can be stale: checked here, not in the proxy).
  if (session.role === "ADMIN") redirect(homePath("ADMIN"));
  const { modele, envoye } = await searchParams;
  const [open, me] = await Promise.all([
    openOrder(session.uid),
    prisma.user.findUniqueOrThrow({ where: { id: session.uid }, select: { restaurantName: true } }),
  ]);

  if (open) {
    const sent = envoye === "1";
    return (
      <AppShell
        role={session.role}
        current="/commander"
        heading={sent ? "Commande envoyée." : "Votre site est en préparation."}
        tail={sent ? "Merci, nous nous en occupons." : "Une commande à la fois."}
      >
        <ClearDraft uid={session.uid} />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
          <section aria-labelledby="commande" className={cn(card, "space-y-4 p-5 sm:p-7")}>
            <h2 id="commande" className={cardTitle}>Votre commande</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <dt className="text-muted-foreground">Modèle</dt>
              <dd className="font-medium break-words">{modelName(open.demoId)}</dd>
              <dt className="text-muted-foreground">Envoyée le</dt>
              <dd>{dateFmt.format(open.createdAt)}</dd>
              <dt className="text-muted-foreground">Statut</dt>
              <dd><Badge>{STATUS[open.status]}</Badge></dd>
            </dl>
            <p className="leading-relaxed text-muted-foreground">Votre site apparaîtra dans votre espace dès qu’il sera prêt.</p>
            <Link href={homePath("CLIENT")} className={cn(pillPrimary, "h-11 px-5")}>Aller à mon espace</Link>
          </section>
          <HowItWorks />
        </div>
      </AppShell>
    );
  }

  const model = modelFromKey(modele);
  const image = model && featuredDemos.find((d) => d.id === model.id)?.showcase.heroImage;
  return (
    <AppShell
      role={session.role}
      current="/commander"
      heading="Commander votre site."
      tail="Quelques mots sur votre restaurant suffisent."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6">
        <div className="space-y-5 lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1">
          <section aria-label="Modèle choisi" className={cn(card, "flex items-center gap-4 p-3 pr-5")}>
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- Unsplash, next/image hosts not configured
              <img src={image} alt="" className="size-20 shrink-0 rounded-[1.25rem] object-cover" />
            ) : (
              <span aria-hidden className="grid size-20 shrink-0 place-items-center rounded-[1.25rem] bg-foreground/[0.06] text-2xl">✦</span>
            )}
            <div className="min-w-0 space-y-1.5">
              <p className="text-xs text-muted-foreground">Modèle choisi</p>
              <p className="font-semibold break-words">{model ? model.name : "Autre style"}</p>
              <Link href="/#exemples" className={cn(pillLink, "h-11 px-4 text-sm")}>Changer de modèle</Link>
            </div>
          </section>
          <HowItWorks />
        </div>
        <OrderForm
          uid={session.uid}
          uploadId={newUploadId()}
          modelKey={model?.key ?? null}
          restaurantName={me.restaurantName}
        />
      </div>
    </AppShell>
  );
}
