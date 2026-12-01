import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The auction lots (Friture de la Senne signature, Linocut): this morning's fish bought at the Ostend auction, each printed as a
// carved block — a black lino block with the fish cut out in paper white, gouge strokes across the water — then its lot,
// boat, the portion fried and the price, like the pencilled caption under a print (« épreuve n / N »). A sold-out fish leaves
// the block blank and strikes the name. Hover: brutal preset (0-blur inset press).
export const FISH = ["long", "plat", "rond"] as const;
export type FishShape = (typeof FISH)[number];
export type Lot = { name: string; lot: string; boat: string; portion: string; price: string; shape: FishShape; status: string };
export type CrieeProps = { eyebrow: string; heading: string; intro: string; lots: Lot[]; footnote: string; tone: Tone } & Editable;

export const fishOf = (v: unknown): FishShape => ((FISH as readonly unknown[]).includes(v) ? (v as FishShape) : "long");
const sold = (s: unknown) => typeof s === "string" && /épuis/i.test(s);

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

const blank: Lot = { name: "Nouveau poisson", lot: "", boat: "", portion: "", price: "", shape: "long", status: "" };

export function Criee({ eyebrow, heading, intro, lots, footnote, tone, puck, id }: CrieeProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (lots ?? []).filter((l) => l.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-bold tracking-[0.2em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl leading-none text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((l, i) => {
              const out = sold(l.status);
              return (
                <li key={i} className={`motion-card ${i % 3 === 1 ? "lg:mt-10" : ""}`}>
                  <div className={`relative aspect-[7/5] overflow-hidden bg-foreground ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                    <div aria-hidden data-ornament="" className={`absolute inset-0 opacity-25 ${GOUGE}`} />
                    {!out && <Fish shape={fishOf(l.shape)} className="absolute inset-[12%] size-[76%]" />}
                  </div>
                  <p className="mt-3 font-mono text-xs tracking-wide text-muted-foreground">
                    épreuve {i + 1} / {list.length}{l.lot && <> · lot {l.lot}</>}{l.boat && <> · {l.boat}</>}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-3">
                    <h3 className={`text-2xl ${out ? "line-through opacity-60" : ""}`}>{l.name}</h3>
                    {out ? <span className="shrink-0 text-sm font-bold uppercase">Épuisé</span> : l.price && <span className="shrink-0 font-bold tabular-nums">{l.price}</span>}
                  </div>
                  {l.portion && <p className={`text-sm ${t.muted}`}>{l.portion}</p>}
                  {editing && <div className="mt-2"><ItemActions id={id} prop="lots" index={lots.indexOf(l)} /></div>}
                </li>
              );
            })}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="lots" blank={blank} addLabel="+ Ajouter un poisson" /></div>}
        {footnote && <p className={`mt-10 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const CrieeConfig: ComponentConfig<CrieeProps> = {
  label: "Criée",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    lots: {
      type: "array",
      label: "Fish from the auction (carved blocks)",
      arrayFields: {
        name: { type: "text", label: "Fish", contentEditable: true },
        lot: { type: "text", label: "Lot n°", contentEditable: true },
        boat: { type: "text", label: "Boat", contentEditable: true },
        portion: { type: "text", label: "Portion", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        shape: { type: "select", label: "Shape", options: FISH.map((v) => ({ label: v, value: v })) },
        status: { type: "text", label: "Status (« épuisé » blanks the block)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Poisson",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Criée d'Ostende, 6 h",
    heading: "Le poisson du jour",
    intro: "",
    lots: [{ name: "Cabillaud", lot: "214", boat: "O.82", portion: "180 g, pâte à la bière", price: "14 €", shape: "long", status: "" }],
    footnote: "",
    tone: "default",
  },
  render: Criee,
};
