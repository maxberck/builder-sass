import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { FISH, type FishShape, GOUGE, Fish } from "@/components/puck-blocks/surfaces/criee";

// The auction lots (Friture de la Senne signature, Linocut): this morning's fish bought at the Ostend auction, each printed as a
export type Lot = { name: string; lot: string; boat: string; portion: string; price: string; shape: FishShape; status: string };
export type CrieeProps = { eyebrow: string; heading: string; intro: string; lots: Lot[]; footnote: string; tone: Tone } & Editable;

export const fishOf = (v: unknown): FishShape => ((FISH as readonly unknown[]).includes(v) ? (v as FishShape) : "long");
const sold = (s: unknown) => typeof s === "string" && /épuis/i.test(s);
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
