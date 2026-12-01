// The auction lots (Friture de la Senne signature, Linocut): this morning's fish bought at the Ostend auction, each printed as a
// carved block — a black lino block with the fish cut out in paper white, gouge strokes across the water — then its lot,
// boat, the portion fried and the price, like the pencilled caption under a print (« épreuve n / N »). A sold-out fish leaves
// the block blank and strikes the name. Hover: brutal preset (0-blur inset press).
export const FISH = ["long", "plat", "rond"] as const;

export type FishShape = (typeof FISH)[number];

/** Gouge strokes: the parallel cuts left in the lino (opening, footer, form). */
export const GOUGE = "bg-[repeating-linear-gradient(170deg,transparent_0_9px,var(--background)_9px_11px)]";

/** A fish cut out of the block (paper colour on ink). */
export function Fish({ shape = "long", className = "" }: { shape?: FishShape; className?: string }) {
  const body = shape === "plat" ? "M20 50C30 18 78 14 104 40L128 26 124 50 128 74 104 60C78 86 30 82 20 50Z" : shape === "rond" ? "M24 50C34 22 86 22 104 44L128 30 122 50 128 70 104 56C86 78 34 78 24 50Z" : "M12 50C28 34 80 32 110 46L132 34 128 50 132 66 110 54C80 68 28 66 12 50Z";
  return (
    <svg aria-hidden viewBox="0 0 140 100" className={className}>
      <path d={body} className="fill-background" />
      <circle cx={shape === "plat" ? 36 : 26} cy="47" r="2.6" className="fill-foreground" />
      <path d={shape === "plat" ? "M50 40c10 6 10 14 0 20M66 36c12 8 12 20 0 28" : "M44 44c6 3 6 9 0 12M60 42c8 4 8 12 0 16"} className="fill-none stroke-foreground" strokeWidth="2" />
    </svg>
  );
}
