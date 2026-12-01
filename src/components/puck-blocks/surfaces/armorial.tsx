// The armorial (Clos des Vignes signature, Heraldry): each cuvée blazoned like a coat of arms — a shield divided by its
// partition (plain, per pale, per fess, per bend, quarterly, chevron) in the house tinctures (or = primary, gules = ring,
// argent = foreground, sable = background), the blazon written out in italics as the heralds read it, then the plot, the grape,
// the vintage and the prices. Shields hang in a row like an armorial roll. Hover: dramatic preset (dim images light up).
export const DIVISIONS = ["plein", "parti", "coupe", "tranche", "ecartele", "chevron"] as const;

export type Division = (typeof DIVISIONS)[number];

const SHIELD = "M6 6h108v54c0 34-26 54-54 66C32 114 6 94 6 60Z";

const TINCTURES = [["fill-primary", "fill-ring"], ["fill-ring", "fill-foreground"], ["fill-foreground", "fill-primary"]] as const;

/** A heater shield split by its partition (opening, footer and form reuse it). `uid` keeps the clip id unique on the page. */
export function Shield({ division = "plein", pair = 0, uid, className = "" }: { division?: Division; pair?: number; uid: string; className?: string }) {
  const [a, b] = TINCTURES[pair % TINCTURES.length];
  const clip = `shield-${uid}`;
  const second: Record<Division, string> = {
    plein: "",
    parti: "M60 0h60v130H60Z",
    coupe: "M0 64h120v66H0Z",
    tranche: "M0 0h120v0L0 130Z",
    ecartele: "M60 0h60v64H60ZM0 64h60v66H0Z",
    chevron: "M0 110L60 44l60 66v20H0Z",
  };
  return (
    <svg aria-hidden viewBox="0 0 120 130" className={className}>
      <defs><clipPath id={clip}><path d={SHIELD} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="120" height="130" className={a} />
        {second[division] && <path d={division === "tranche" ? "M120 0v130H0Z" : second[division]} className={b} />}
      </g>
      <path d={SHIELD} className="fill-none stroke-foreground" strokeWidth="3" />
    </svg>
  );
}
