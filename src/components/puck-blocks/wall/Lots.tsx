import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The catalogue (Le Guéridon signature): today's cakes as numbered lots of an auction catalogue —
// lot number in small caps, the cake, where its plate comes from (flea-market provenance), price.
// A status containing « épuis » strikes the name; any status is shown as text. Hover: deco preset (motion-card border).
export type Lot = { name: string; provenance: string; note: string; price: string; image: string; status: string };
export type LotsProps = { eyebrow: string; heading: string; intro: string; lots: Lot[]; footnote: string; tone: Tone } & Editable;

const blankLot: Lot = { name: "Nouveau lot", provenance: "", note: "", price: "", image: "", status: "" };
const soldOut = (s: string | undefined) => /épuis/i.test(s ?? "");

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Lots({ eyebrow, heading, intro, lots, footnote, tone, puck, id }: LotsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (lots ?? []).filter((l) => l.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        <span aria-hidden data-ornament="" className="mx-auto mt-4 block h-3 w-32 bg-[radial-gradient(circle,var(--primary)_1.5px,transparent_2px)] bg-[length:10px_10px] opacity-60" />
        {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-12 grid max-w-6xl gap-x-12 border-t border-dotted border-current/40 lg:grid-cols-2">
          {list.map((l, i) => {
            const out = soldOut(l.status);
            return (
              <li key={i} className={`motion-card grid ${l.image ? "grid-cols-[4.5rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-start gap-4 border-b border-dotted border-current/40 py-5`}>
                {l.image && (
                  <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                    <img src={l.image} alt="" className="aspect-square w-full object-cover" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">Lot n° {String(i + 1).padStart(2, "0")}</p>
                  <h3 className={`mt-1 text-2xl ${out ? "line-through opacity-60" : ""}`}>{l.name}</h3>
                  {l.provenance && <p className="mt-1 text-sm italic">{l.provenance}</p>}
                  {l.note && <p className={`mt-1 text-sm text-pretty ${t.muted}`}>{l.note}</p>}
                  {editing && <ItemActions id={id} prop="lots" index={lots.indexOf(l)} />}
                </div>
                <div className="text-right">
                  {l.price && <p className="tabular-nums">{l.price}</p>}
                  {l.status && <p className="mt-1 text-xs text-muted-foreground italic">{out ? "Épuisé" : l.status}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="lots" blank={blankLot} addLabel="+ Ajouter un lot" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const LotsConfig: ComponentConfig<LotsProps> = {
  label: "Vente aux enchères",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    lots: {
      type: "array",
      label: "Lots (cakes of the day)",
      arrayFields: {
        name: { type: "text", label: "Cake", contentEditable: true },
        provenance: { type: "text", label: "Provenance (the plate)", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        image: { type: "text", label: "Image URL (optional)" },
        status: { type: "text", label: "Status (« épuisé » strikes it)" },
      },
      defaultItemProps: blankLot,
      getItemSummary: (item) => item.name || "Lot",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Catalogue du jour",
    heading: "Les gâteaux, par lot",
    intro: "",
    lots: [{ name: "Gâteau au citron", provenance: "", note: "", price: "", image: "", status: "" }],
    footnote: "",
    tone: "default",
  },
  render: Lots,
};
