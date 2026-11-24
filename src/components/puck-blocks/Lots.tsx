import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "./tones";

// The catalogue (Le Guéridon signature): today's cakes as numbered lots of an auction catalogue —
// lot number in small caps, the cake, where its plate comes from (flea-market provenance), price.
// A status containing « épuis » strikes the name; any status is shown as text. Hover: deco preset (motion-card border).
export type Lot = { name: string; provenance: string; note: string; price: string; image: string; status: string };
export type LotsProps = { eyebrow: string; heading: string; intro: string; lots: Lot[]; footnote: string; tone: Tone };

const soldOut = (s: string | undefined) => /épuis/i.test(s ?? "");

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Lots({ eyebrow, heading, intro, lots, footnote, tone }: LotsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (lots ?? []).filter((l) => l.name);
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        <span aria-hidden className="mx-auto mt-4 block h-3 w-32 bg-[radial-gradient(circle,var(--primary)_1.5px,transparent_2px)] bg-[length:10px_10px] opacity-60" />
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
      {footnote && <p className={`mx-auto mt-8 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const LotsConfig: ComponentConfig<LotsProps> = {
  fields: {
    eyebrow: { type: "text", label: "Eyebrow" },
    heading: { type: "text", label: "Heading" },
    intro: { type: "textarea", label: "Intro" },
    lots: {
      type: "array",
      label: "Lots (cakes of the day)",
      arrayFields: {
        name: { type: "text", label: "Cake" },
        provenance: { type: "text", label: "Provenance (the plate)" },
        note: { type: "textarea", label: "Note" },
        price: { type: "text", label: "Price" },
        image: { type: "text", label: "Image URL (optional)" },
        status: { type: "text", label: "Status (« épuisé » strikes it)" },
      },
      defaultItemProps: { name: "Nouveau lot", provenance: "", note: "", price: "", image: "", status: "" },
      getItemSummary: (item) => item.name || "Lot",
    },
    footnote: { type: "text", label: "Footnote" },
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
