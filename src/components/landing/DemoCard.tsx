import Link from "next/link";
import { RevealItem } from "@/components/landing/motion";
import { chip, Fill } from "@/components/landing/ui";
import { THEMES } from "@/components/puck-blocks/tokens/themes";
import { demoHref, wideCard } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { RestaurantSeed } from "../../../prisma/restaurants/kit";

export const DEMO_COPY = { cta: "voir la démo", pages: "accueil · carte · maison · réserver" };

/** One #modeles card. `detailed` (on /demos) adds city, concept and the four style layers. */
export function DemoCard({ r, i, n, detailed }: { r: RestaurantSeed; i: number; n: number; detailed?: boolean }) {
  const t = THEMES[r.theme] as Record<string, string>;
  // Wide cards per breakpoint so neither the 2- nor the 3-column grid leaves an empty cell (wideCard, demo.test.ts).
  const w = wideCard(i, n);
  return (
    <RevealItem className={cn("flex flex-col bg-background", w.md && "md:col-span-2 md:flex-row", w.md && !w.lg && "lg:col-span-1 lg:flex-col", w.lg && !w.md && "lg:col-span-2 lg:flex-row")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash, next/image hosts not configured */}
      <img
        src={r.showcase.heroImage}
        alt={`Photo de couverture de ${r.name}`}
        loading="lazy"
        className={cn("aspect-[4/3] w-full object-cover", w.md && "md:aspect-auto md:w-1/2", w.md && !w.lg && "lg:aspect-[4/3] lg:w-full", w.lg && !w.md && "lg:aspect-auto lg:w-1/2")}
      />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{r.showcase.style}</p>
        <h3 className="text-xl font-bold tracking-tight">{r.name}</h3>
        {detailed && (
          <p className="text-sm">
            {r.showcase.concept} <span className="text-muted-foreground">· {r.showcase.city}</span>
          </p>
        )}
        <p className="leading-relaxed text-muted-foreground">{r.showcase.character}</p>
        {detailed && (
          <p className="font-mono text-xs leading-relaxed text-muted-foreground">
            <span className="sr-only">Style en quatre couches : </span>
            {[r.showcase.style, ...r.showcase.layers].join(" / ")}
          </p>
        )}
        <div aria-hidden className="flex border border-foreground">
          {(["--background", "--foreground", "--primary", "--muted"] as const).map((v) => (
            <span key={v} className="h-6 flex-1" style={{ background: t[v] }} />
          ))}
        </div>
        <p className="font-mono text-xs text-muted-foreground">{DEMO_COPY.pages}</p>
        <Link href={demoHref(r)} className={`${chip} mt-auto self-start`} aria-label={`${DEMO_COPY.cta} : ${r.name}`}>
          <Fill>
            <span aria-hidden className="text-cobalt">/</span>
            {DEMO_COPY.cta}
          </Fill>
        </Link>
      </div>
    </RevealItem>
  );
}
