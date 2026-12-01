import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { GlyphIcon, GLYPHS, glyphOf, type Glyph } from "@/components/puck-blocks/surfaces/glyphs";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The tick sheet (Panier Vapeur signature): the paper order sheet of a dim sum house — code, pictogram, basket, pieces, price,
// next steamer-out time and an empty box to tick. `stamped` (1-based row, 0 = none) shows one row ticked with the red stamp
// ring as the example. Hover: warm preset (motion-card tint).
export type TickRow = { code: string; glyph: Glyph; name: string; count: string; price: string; next: string };
export type TickSheetProps = {
  eyebrow: string; heading: string; intro: string; rows: TickRow[]; stamped: number; footnote: string; tone: Tone;
} & Editable;

/** 0-based index of the stamped row, or -1 (0, junk or out of range = none). */
export const stampedRow = (stamped: unknown, n: number) => {
  const i = Math.round(Number(stamped)) - 1;
  return Number.isFinite(i) && i >= 0 && i < n ? i : -1;
};

const blankRow: TickRow = { code: "", glyph: "basket", name: "Nouveau panier", count: "", price: "", next: "" };

export function TickSheet({ eyebrow, heading, intro, rows, stamped, footnote, tone, puck, id }: TickSheetProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (rows ?? []).filter((r) => r.name);
  const hit = stampedRow(stamped, list.length);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-5xl">
        {eyebrow && <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl font-bold text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
        {list.length > 0 && (
          <div className="mt-10 rounded-[var(--radius)] border-2 border-current bg-card p-3 text-card-foreground sm:p-5">
            <p aria-hidden className="hidden grid-cols-[3.5rem_2rem_1fr_3rem_4.5rem_4.5rem_2.5rem] gap-3 border-b-2 border-current pb-2 font-mono text-[0.65rem] uppercase sm:grid">
              <span>Code</span><span /><span>Panier</span><span>Pcs</span><span>Prix</span><span>Sortie</span><span>Qté</span>
            </p>
            <ol>
              {list.map((r, i) => (
                <li key={i} className="motion-card grid grid-cols-[3.5rem_2rem_1fr_2.5rem] items-center gap-x-3 gap-y-1 border-b border-dashed border-current/30 py-3 last:border-0 sm:grid-cols-[3.5rem_2rem_1fr_3rem_4.5rem_4.5rem_2.5rem]">
                  <span className="font-mono text-sm font-bold text-primary">{r.code}</span>
                  <GlyphIcon name={glyphOf(r.glyph)} className="size-7" />
                  <span className="min-w-0">
                    <span className="font-semibold">{r.name}</span>
                    {editing && <ItemActions id={id} prop="rows" index={rows.indexOf(r)} />}
                  </span>
                  <span className="relative grid size-8 place-items-center justify-self-end border-2 border-current sm:order-last">
                    {i === hit && (
                      <>
                        <span aria-hidden className="absolute -inset-2.5 rotate-12 rounded-full border-2 border-double border-primary" />
                        <span aria-hidden className="font-bold text-primary">✓</span>
                        <span className="sr-only">exemple coché</span>
                      </>
                    )}
                  </span>
                  <span className="col-span-4 flex flex-wrap gap-x-4 pl-[6.25rem] text-sm text-muted-foreground tabular-nums sm:col-span-1 sm:contents sm:pl-0 sm:text-foreground">
                    <span>{r.count}</span>
                    <span>{r.price}</span>
                    <span className="font-mono text-xs">{r.next}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="rows" blank={blankRow} addLabel="+ Ajouter un panier" /></div>}
        {footnote && <p className={`mt-6 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const TickSheetConfig: ComponentConfig<TickSheetProps> = {
  label: "Feuille à cocher",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    rows: {
      type: "array",
      label: "Baskets (order sheet rows)",
      arrayFields: {
        code: { type: "text", label: "Code (D01…)" },
        glyph: { type: "select", label: "Pictogram", options: GLYPHS.map((g) => ({ label: g, value: g })) },
        name: { type: "text", label: "Basket", contentEditable: true },
        count: { type: "text", label: "Pieces", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        next: { type: "text", label: "Next out of the steamer", contentEditable: true },
      },
      defaultItemProps: blankRow,
      getItemSummary: (item) => item.name || "Panier",
    },
    stamped: { type: "number", label: "Example ticked row (1 = first, 0 = none)", min: 0 },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La fiche",
    heading: "Cochez, tendez, mangez",
    intro: "",
    rows: [{ code: "D01", glyph: "dumpling", name: "Har gow", count: "4", price: "6,80 €", next: "12 h 20" }],
    stamped: 1,
    footnote: "",
    tone: "default",
  },
  render: TickSheet,
};
