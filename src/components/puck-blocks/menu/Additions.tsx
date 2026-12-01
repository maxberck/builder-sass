import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// « L'addition type »: up to three example bills over one price list. The totals are computed from the numbers (never typed, so
// they cannot disagree with the prices), set large in ruled rows; the table beside them shows how many of each line.
export type Bill = { label: string; people: number };
export type Line = { name: string; price: number; q1: number; q2: number; q3: number };
export type AdditionsProps = { eyebrow: string; heading: string; intro: string; bills: Bill[]; lines: Line[]; footnote: string; tone: Tone } & Editable;

const QTY = ["q1", "q2", "q3"] as const;
const count = (v: unknown) => Math.max(0, Math.floor(Number(v)) || 0);
const cents = (v: unknown) => Math.max(0, Math.round(Number(v) * 100) || 0);
/** Total of bill `i`, in cents. Junk and negative numbers count for nothing. */
export const billTotal = (lines: readonly Line[], i: number) => lines.reduce((sum, l) => sum + cents(l.price) * count(l[QTY[i]]), 0);
export const euros = (c: number) => `${c % 100 ? (c / 100).toFixed(2).replace(".", ",") : c / 100} €`;

const blank: Line = { name: "Nouvelle ligne", price: 5, q1: 1, q2: 2, q3: 4 };

export function Additions({ eyebrow, heading, intro, bills, lines, footnote, tone, puck, id }: AdditionsProps) {
  const t = TONES[tone] ?? TONES.default;
  const rows = (lines ?? []).filter((l) => l.name);
  // The index is the quantity column: kept when a bill without a name is hidden.
  const shown = (bills ?? []).slice(0, QTY.length).flatMap((b, i) => (b.label ? [{ ...b, i, total: billTotal(rows, i) }] : []));
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">{glue(heading)}</h2>}
        {intro && <p className={`mt-4 max-w-prose ${t.muted}`}>{intro}</p>}
        {rows.length > 0 && shown.length > 0 && (
          <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <dl className="border-t-2 border-current">
              {shown.map((b) => (
                <div key={b.i} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b border-current/30 py-4">
                  <dt className="min-w-0 font-medium">
                    {b.label}
                    {Number(b.people) > 1 && <span className={`block text-sm font-normal ${t.muted}`}>{euros(Math.round(b.total / Number(b.people)))} par personne</span>}
                  </dt>
                  <dd className="site-heading ml-auto text-[clamp(2.5rem,9vw,6rem)] leading-none whitespace-nowrap tabular-nums">{euros(b.total)}</dd>
                </div>
              ))}
            </dl>
            <table className="w-full self-start border-collapse text-left text-sm">
              <thead>
                <tr className="align-bottom">
                  <td />
                  {shown.map((b) => <th key={b.i} scope="col" className="w-[21%] pb-3 pl-2 text-right text-xs font-medium break-words">{b.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((l, i) => (
                  <tr key={i} className="border-t border-current/30 align-top">
                    <th scope="row" className="py-3 font-normal">
                      {l.name} <span className={`block tabular-nums ${t.muted}`}>{euros(cents(l.price))}</span>
                      {editing && <ItemActions id={id} prop="lines" index={lines.indexOf(l)} />}
                    </th>
                    {shown.map((b) => <td key={b.i} className="py-3 pl-2 text-right tabular-nums">{count(l[QTY[b.i]]) || "–"}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="lines" blank={blank} addLabel="+ Ajouter une ligne" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const AdditionsConfig: ComponentConfig<AdditionsProps> = {
  label: "L’addition type",
  fields: {
    eyebrow: { type: "text", label: "Surtitre", contentEditable: true },
    heading: { type: "text", label: "Titre", contentEditable: true },
    intro: { type: "textarea", label: "Introduction", contentEditable: true },
    bills: {
      type: "array",
      label: "Additions",
      // Always three: the nth one reads the nth quantity of each line. An empty name hides it.
      min: 3,
      max: 3,
      arrayFields: {
        // The name is drawn twice (total, table column): the sidebar edits both.
        label: { type: "text", label: "Nom" },
        people: { type: "number", label: "Nombre de personnes", min: 1 },
      },
      getItemSummary: (item) => item.label || "Masquée",
    },
    lines: {
      type: "array",
      label: "Lignes",
      arrayFields: {
        name: { type: "text", label: "Plat ou boisson", contentEditable: true },
        price: { type: "number", label: "Prix à l’unité, en euros", min: 0 },
        q1: { type: "number", label: "Quantité, 1re addition", min: 0 },
        q2: { type: "number", label: "Quantité, 2e addition", min: 0 },
        q3: { type: "number", label: "Quantité, 3e addition", min: 0 },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Ligne",
    },
    footnote: { type: "text", label: "Note de bas", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Combien ça coûte",
    heading: "L’addition type",
    intro: "",
    bills: [
      { label: "Seul à midi", people: 1 },
      { label: "À deux", people: 2 },
      { label: "À quatre", people: 4 },
    ],
    lines: [
      { name: "Plat du jour", price: 18, q1: 1, q2: 2, q3: 4 },
      { name: "Dessert", price: 7.5, q1: 0, q2: 1, q3: 4 },
      { name: "Verre de vin", price: 6, q1: 1, q2: 2, q3: 6 },
      { name: "Café", price: 2.5, q1: 1, q2: 2, q3: 3 },
    ],
    footnote: "Service compris.",
    tone: "default",
  },
  render: Additions,
};
