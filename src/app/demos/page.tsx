import type { Metadata } from "next";
import Link from "next/link";
import { DemoCard } from "@/components/landing/DemoCard";
import { Reveal, StickyHeader } from "@/components/landing/motion";
import { BRAND, btnLine, chip, chipInverse, Fill, focus } from "@/components/landing/ui";
import { RESTAURANTS } from "../../../prisma/restaurants";

export const metadata: Metadata = {
  title: "Les 65 démos",
  description: "Soixante-cinq sites de restaurant construits avec la même bibliothèque de blocs, chacun dans un style différent.",
};

// Every seeded demo, in RESTAURANTS order (the order the no-clone rules are checked in).
export default function DemosPage() {
  return (
    <div className="landing min-h-dvh text-foreground">
      <a href="#contenu" className={`sr-only bg-foreground px-4 py-3 text-background focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 ${focus}`}>
        Aller au contenu
      </a>
      <StickyHeader>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link href="/" className={`flex items-center gap-2.5 ${focus}`} aria-label={`${BRAND.name}, accueil`}>
            <span aria-hidden className="grid size-8 place-items-center bg-foreground">
              <span className="h-3 w-5 border-2 border-t-0 border-background" />
            </span>
            <span className="text-lg font-bold uppercase tracking-tight">{BRAND.name}</span>
          </Link>
          <nav aria-label="Navigation principale" className="flex items-center gap-2">
            <Link href="/" className={chip}>
              <Fill>
                <span aria-hidden className="text-cobalt">/</span>
                accueil
              </Fill>
            </Link>
            <Link href="/login" className={chipInverse}>
              <Fill>connexion</Fill>
            </Link>
          </nav>
        </div>
      </StickyHeader>

      <main id="contenu" className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 md:pt-20 md:pb-32">
        <h1 id="demos-title" className="text-3xl font-bold tracking-tight text-cobalt sm:text-4xl">
          Les {RESTAURANTS.length} démos{" "}
          <span className="font-mono text-sm font-normal uppercase tracking-wider text-muted-foreground">même bibliothèque.</span>
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
          Chaque restaurant a son propre en-tête, sa propre ouverture, son pied de page et son rythme de sections. Toutes les démos sont en lecture seule, avec leurs quatre pages.
        </p>
        <Reveal stagger={0.04}>
          <ul aria-labelledby="demos-title" className="mt-12 grid gap-px border border-foreground bg-foreground md:grid-cols-2 lg:grid-cols-3">
            {RESTAURANTS.map((r, i) => <DemoCard key={r.id} r={r} i={i} n={RESTAURANTS.length} detailed />)}
          </ul>
        </Reveal>
        <Link href="/" className={`${btnLine} mt-8`}><Fill>Retour à l’accueil</Fill></Link>
      </main>
    </div>
  );
}
