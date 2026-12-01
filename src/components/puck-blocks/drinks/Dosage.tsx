import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The recipes (Comptoir Dosage signature, Concrete Poetry): each cocktail written as a concrete poem — its ingredients
// stacked as words whose size is their dose (the gin set big, the dash of bitters small), each followed by its millilitres
// in mono. The poem is the recipe; nothing is drawn. Hover: brutal preset (0-blur inset press).
export type Part = { word: string; ml: number };
export type Drink = { name: string; glass: string; price: string; note: string; parts: Part[] };
export type DosageProps = { eyebrow: string; heading: string; intro: string; drinks: Drink[]; footnote: string; tone: Tone } & Editable;

/** Font size (rem) of an ingredient: 1 rem for a dash, up to 4 rem for the largest dose of the drink. */
export function doseRem(ml: unknown, max: number): number {
  const n = Number(ml);
  if (!Number.isFinite(n) || n <= 0 || !(max > 0)) return 1;
  return Math.round((1 + Math.min(1, n / max) * 3) * 100) / 100;
}
const ml = (n: unknown) => { const v = Number(n); return Number.isFinite(v) && v > 0 ? `${String(v).replace(".", ",")} ml` : "un trait"; };

const blank: Drink = { name: "Nouveau verre", glass: "", price: "", note: "", parts: [{ word: "gin", ml: 40 }] };

export function Dosage({ eyebrow, heading, intro, drinks, footnote, tone, puck, id }: DosageProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (drinks ?? []).filter((d) => d.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-28 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm tracking-[0.35em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl leading-none text-balance lowercase sm:text-6xl">{glue(heading, Infinity)}</h2>}
          {intro && <p className={`mt-5 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-14 grid gap-x-16 gap-y-16 lg:grid-cols-2">
            {list.map((d, i) => {
              const parts = (d.parts ?? []).filter((p) => p.word);
              const max = Math.max(0, ...parts.map((p) => Number(p.ml) || 0));
              return (
                <li key={i} className="motion-card min-w-0 border-t-2 border-current pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm tracking-[0.2em] uppercase">
                    <h3 className="font-semibold">{d.name}</h3>
                    {d.price && <span className="tabular-nums tracking-normal">{d.price}</span>}
                  </div>
                  {parts.length > 0 && (
                    <ul className="mt-6 space-y-1">
                      {parts.map((p, k) => (
                        <li key={k} className="flex flex-wrap items-baseline gap-x-3 leading-[0.95]">
                          <span className={`site-heading max-w-full lowercase ${k % 2 ? "text-primary" : ""}`} style={{ fontSize: `${doseRem(p.ml, max)}rem` }}>{p.word}</span>
                          <span className={`shrink-0 font-mono text-xs tabular-nums ${t.muted}`}>{ml(p.ml)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(d.glass || d.note) && (
                    <p className={`mt-5 max-w-sm text-sm text-pretty ${t.muted}`}>
                      {d.glass && <span className="text-foreground">{d.glass}</span>}
                      {d.glass && d.note && " — "}
                      {d.note}
                    </p>
                  )}
                  {editing && <ItemActions id={id} prop="drinks" index={drinks.indexOf(d)} />}
                </li>
              );
            })}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="drinks" blank={blank} addLabel="+ Ajouter un verre" /></div>}
        {footnote && <p className={`mt-12 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const DosageConfig: ComponentConfig<DosageProps> = {
  label: "Poèmes de dosage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    drinks: {
      type: "array",
      label: "Drinks (one poem each)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        glass: { type: "text", label: "Glass / ice", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        parts: {
          type: "array",
          label: "Ingredients (word sized by dose)",
          arrayFields: { word: { type: "text", label: "Ingredient" }, ml: { type: "number", label: "Dose (ml, 0 = a dash)", min: 0 } },
          defaultItemProps: { word: "sirop", ml: 10 },
          getItemSummary: (p) => p.word || "Ingrédient",
        },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Verre",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au verre",
    heading: "la dose fait le mot",
    intro: "",
    drinks: [{ name: "Escaut", glass: "coupe glacée", price: "13 €", note: "", parts: [{ word: "genièvre", ml: 45 }, { word: "vermouth blanc", ml: 20 }, { word: "amer", ml: 0 }] }],
    footnote: "",
    tone: "default",
  },
  render: Dosage,
};
