import Link from "next/link";
import { RevealItem } from "@/components/landing/motion";
import { chip, Fill, focus } from "@/components/landing/ui";
import { THEMES } from "@/components/puck-blocks/tokens/themes";
import { demoHref, orderHref, wideCard } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { RestaurantSeed } from "../../../prisma/restaurants/kit";

export const DEMO_COPY = { cta: "voir la démo", order: "commander", pages: "accueil · carte · maison · réserver" };

// Landing bento (type-grid-card ref): 5 compact cards on 4 columns (one 2×2, four 1×1: two full rows), one tone each;
// text colours keep AA on every field.
const BENTO = [
  { span: "md:col-span-2 lg:row-span-2", tone: "bg-cobalt text-white", sub: "text-white" },
  { span: "", tone: "bg-[#111] text-white", sub: "text-white/90" },
  { span: "", tone: "bg-pale text-[#111]", sub: "text-[#111]" },
  { span: "", tone: "dots bg-paper text-[#111]", sub: "text-[#111]/90" },
  { span: "", tone: "bg-navy text-white", sub: "text-white/80" },
] as const;

/** Bottom edge in 12px stairs (style-card-2 ref), stable per card. */
function stairs(seed: number) {
  const pts = ["0 0", "100% 0"];
  for (let k = 10; k >= 0; k--) {
    const y = ((seed * 7 + k * 5) % 4) * 12;
    pts.push(`${k * 10 + 10}% calc(100% - ${y}px)`, `${k * 10}% calc(100% - ${y}px)`);
  }
  return `polygon(${pts.join(",")})`;
}

/** One landing bento card: the whole card links to the demo. */
function BentoCard({ r, i }: { r: RestaurantSeed; i: number }) {
  const b = BENTO[i % BENTO.length];
  const big = i === 0;
  return (
    <li className={cn("group relative flex flex-col overflow-hidden rounded-xl", b.span, b.tone)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash, next/image hosts not configured */}
      <img
        src={r.showcase.heroImage}
        alt=""
        loading="lazy"
        style={{ clipPath: stairs(i) }}
        className={cn("w-full object-cover grayscale-[35%] contrast-110 transition-[filter] duration-300 ease-crisp group-hover:grayscale-0 motion-reduce:transition-none", big ? "h-40 lg:h-0 lg:min-h-0 lg:flex-[1_1_0px]" : "h-28 sm:h-24")}
      />
      <div className={cn("flex flex-col gap-1.5 p-4", big && "lg:p-5")}>
        <h3 className={cn("font-pixel leading-none", big ? "text-3xl sm:text-4xl" : "text-2xl")}>
          <Link href={demoHref(r)} className={cn("after:absolute after:inset-0 after:rounded-xl", focus, "focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-current focus-visible:outline-0")}>
            {r.name}
            <span className="sr-only"> : {DEMO_COPY.cta}</span>
          </Link>
        </h3>
        <p className={cn("line-clamp-2 max-w-prose text-sm leading-snug", b.sub)}>{r.showcase.character}</p>
        <p className={cn("mt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-xs", b.sub)}>
          <span>{r.showcase.style}</span>
          <span className="inline-flex items-center gap-3">
            {/* ::after widens the hit area to 44 px without moving the card layout. */}
            <Link href={orderHref(r)} aria-label={`Commander le modèle ${r.name}`} className={cn("relative z-10 underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3.5", focus)}>
              {DEMO_COPY.order}
            </Link>
            <span aria-hidden className="inline-flex items-center gap-1.5">
              <span className="size-2 bg-current" />
              {DEMO_COPY.cta}
            </span>
          </span>
        </p>
      </div>
    </li>
  );
}

/** One demo card. `detailed` (on /demos) adds city, concept and the four style layers; `bento` is the landing grid card. */
export function DemoCard({ r, i, n, detailed, bento }: { r: RestaurantSeed; i: number; n: number; detailed?: boolean; bento?: boolean }) {
  if (bento) return <BentoCard r={r} i={i} />;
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
