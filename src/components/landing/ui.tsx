import type { ReactNode } from "react";
import Link from "next/link";
import { RevealItem } from "@/components/landing/motion";
import { THEMES } from "@/components/puck-blocks/themes";
import { demoHref, wideCard } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { RestaurantSeed } from "../../../prisma/restaurants/kit";

// Shared by the landing (src/app/page.tsx) and /demos. Business copy stays in LANDING_CONTENT; only the brand is here
// because both pages need it.
export const BRAND = { name: "Socle", tagline: "Studio de sites B2B" }; // PLACEHOLDER brand name

export const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
// `wipe` (globals.css): left-to-right inverted fill on hover/focus, 2px press inset. Wrap the label in <Fill>.
// `--wipe` sets the fill colour, `--wipe-ink` the text on it (defaults: foreground / background).
export const chip = `wipe inline-flex items-center gap-1.5 min-h-7 border border-current px-2 py-0.5 font-mono text-xs lowercase ${focus}`;
export const chipOnDark = "[--wipe:var(--background)] [--wipe-ink:var(--foreground)]";
export const chipInverse = cn(chip, "bg-foreground text-background", chipOnDark);
export const btnDark = `wipe inline-flex h-12 items-center justify-center border border-foreground bg-foreground px-6 font-medium text-background [--wipe:var(--background)] [--wipe-ink:var(--foreground)] ${focus}`;
export const btnLine = `wipe inline-flex h-12 items-center justify-center border border-foreground px-6 font-medium ${focus}`;
export const link = `draw inline-block w-fit py-1 ${focus}`;

/** Label of a `wipe` control, plus its inverted twin that the fill reveals. */
export function Fill({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <span aria-hidden className="wipe-fill">{children}</span>
    </>
  );
}

export function SectionTitle({ id, heading, tail, invert, as: H = "h2" }: { id: string; heading: string; tail: string; invert?: boolean; as?: "h1" | "h2" }) {
  return (
    <H id={id} className="text-3xl font-bold tracking-tight text-cobalt sm:text-4xl">
      {heading}{" "}
      <span className={`font-mono text-sm font-normal uppercase tracking-wider ${invert ? "text-background/75" : "text-muted-foreground"}`}>
        {tail}
      </span>
    </H>
  );
}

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
