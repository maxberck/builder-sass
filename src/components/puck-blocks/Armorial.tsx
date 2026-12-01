import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The armorial (Clos des Vignes signature, Heraldry): each cuvée blazoned like a coat of arms — a shield divided by its
// partition (plain, per pale, per fess, per bend, quarterly, chevron) in the house tinctures (or = primary, gules = ring,
// argent = foreground, sable = background), the blazon written out in italics as the heralds read it, then the plot, the grape,
// the vintage and the prices. Shields hang in a row like an armorial roll. Hover: dramatic preset (dim images light up).
export const DIVISIONS = ["plein", "parti", "coupe", "tranche", "ecartele", "chevron"] as const;
export type Division = (typeof DIVISIONS)[number];
export type Cuvee = { name: string; blazon: string; division: Division; plot: string; grape: string; vintage: string; price: string };
export type ArmorialProps = { eyebrow: string; heading: string; intro: string; cuvees: Cuvee[]; footnote: string; tone: Tone } & Editable;

export const divisionOf = (v: unknown): Division => ((DIVISIONS as readonly unknown[]).includes(v) ? (v as Division) : "plein");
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

const blank: Cuvee = { name: "Nouvelle cuvée", blazon: "", division: "plein", plot: "", grape: "", vintage: "", price: "" };

export function Armorial({ eyebrow, heading, intro, cuvees, footnote, tone, puck, id }: ArmorialProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (cuvees ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          {eyebrow && <p className="text-sm tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((c, i) => (
              <li key={i} className="motion-card text-center">
                <Shield division={divisionOf(c.division)} pair={i} uid={`roll-${i}`} className="mx-auto h-auto w-28 sm:w-32" />
                <h3 className="mt-5 text-3xl">{c.name}</h3>
                {c.blazon && <p className={`mx-auto mt-1 max-w-xs italic ${t.muted}`}>{c.blazon}</p>}
                <dl className="mx-auto mt-4 max-w-xs divide-y divide-border border-y border-border text-sm">
                  {([["Parcelle", c.plot], ["Cépage", c.grape], ["Millésime", c.vintage], ["Prix", c.price]] as const).map(([label, value]) =>
                    value ? (
                      <div key={label} className="flex justify-between gap-4 py-1.5">
                        <dt className="tracking-[0.15em] uppercase">{label}</dt>
                        <dd className="text-right tabular-nums">{value}</dd>
                      </div>
                    ) : null,
                  )}
                </dl>
                {editing && <div className="mt-2 flex justify-center"><ItemActions id={id} prop="cuvees" index={cuvees.indexOf(c)} /></div>}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4 flex justify-center"><ItemActions id={id} prop="cuvees" blank={blank} addLabel="+ Ajouter une cuvée" /></div>}
        {footnote && <p className={`mt-12 text-center text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const ArmorialConfig: ComponentConfig<ArmorialProps> = {
  label: "Armorial",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    cuvees: {
      type: "array",
      label: "Cuvées (one coat of arms each)",
      arrayFields: {
        name: { type: "text", label: "Cuvée", contentEditable: true },
        blazon: { type: "text", label: "Blazon (written)", contentEditable: true },
        division: { type: "select", label: "Partition", options: DIVISIONS.map((v) => ({ label: v, value: v })) },
        plot: { type: "text", label: "Plot", contentEditable: true },
        grape: { type: "text", label: "Grape", contentEditable: true },
        vintage: { type: "text", label: "Vintage", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Cuvée",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "L'armorial",
    heading: "Les cuvées du clos",
    intro: "",
    cuvees: [{ name: "Les Terrasses", blazon: "Parti d'or et de gueules", division: "parti", plot: "Terrasse III", grape: "Solaris", vintage: "2024", price: "19 € la bouteille" }],
    footnote: "",
    tone: "default",
  },
  render: Armorial,
};
