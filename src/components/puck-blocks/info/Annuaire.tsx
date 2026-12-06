import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The week's tide yearbook page (Marégraphe de Roscoff signature, Ulm School): one ruled <table> row per day — the day, both
// tide coefficients with a bar as long as the larger one on the 20–120 scale (the one mark, `data-mark`, number printed beside
// it), the high waters, the low waters, a note. Below sm each row becomes a ruled block with its column names as labels
// (same cells, drawn once). No cards.
export type TideDay = { day: string; coef: number; coef2: number; high: string; low: string; note: string };
export type AnnuaireProps = { eyebrow: string; heading: string; intro: string; days: TideDay[]; footnote: string; tone: Tone } & Editable;

/** Coefficient bar length in % of the 20–120 scale (clamped; junk -> 0). */
export const coefPct = (...v: unknown[]) => {
  const n = Math.max(0, ...v.map((x) => (typeof x === "number" && Number.isFinite(x) ? x : 0)));
  return n ? Math.round(((Math.min(120, Math.max(20, n)) - 20) / 100) * 100) : 0;
};
const coefText = (a: unknown, b: unknown) => [a, b].filter((x) => typeof x === "number" && Number.isFinite(x) && x > 0).join(" / ");

const blank: TideDay = { day: "Nouveau jour", coef: 70, coef2: 70, high: "", low: "", note: "" };
const CELL = "py-3 align-top max-sm:grid max-sm:grid-cols-[7rem_minmax(0,1fr)] max-sm:gap-3 max-sm:py-1 max-sm:before:text-sm max-sm:before:content-[attr(data-label)] sm:pr-6";

export function Annuaire({ eyebrow, heading, intro, days, footnote, tone, puck, id }: AnnuaireProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (days ?? []).filter((d) => d.day);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-16 sm:px-10 sm:py-24 ${t.section}`}>
      <div className="max-w-6xl">
        <header className="max-w-3xl">
          {eyebrow && <p className={`text-sm tabular-nums ${t.muted}`}>{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-4xl leading-none font-bold tracking-[-0.02em] text-balance sm:text-5xl">{glue(heading)}</h2>}
          {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <table className="mt-10 w-full border-t-2 border-foreground text-left tabular-nums max-sm:block">
            <thead className="max-sm:sr-only">
              <tr className={`border-b border-border text-sm ${t.muted}`}>
                <th scope="col" className="py-3 pr-6 font-normal">Jour</th>
                <th scope="col" className="py-3 pr-6 font-normal">Coefficient</th>
                <th scope="col" className="py-3 pr-6 font-normal">Pleines mers</th>
                <th scope="col" className="py-3 pr-6 font-normal">Basses mers</th>
                <th scope="col" className="py-3 font-normal">Note</th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {list.map((d, i) => (
                <tr key={i} className="motion-card border-b border-border max-sm:block max-sm:py-3">
                  <th scope="row" className="py-3 pr-6 text-left align-top text-lg font-semibold max-sm:block">
                    {d.day}
                    {editing && <> <ItemActions id={id} prop="days" index={days.indexOf(d)} /></>}
                  </th>
                  <td data-label="Coefficient" className={`${CELL} sm:w-56`}>
                    <span>
                      <span className="block font-semibold">{coefText(d.coef, d.coef2)}</span>
                      <span data-mark="" aria-hidden className="mt-2 block h-1.5 bg-ring" style={{ width: `${coefPct(d.coef, d.coef2)}%` }} />
                    </span>
                  </td>
                  <td data-label="Pleines mers" className={`${CELL} whitespace-pre-line`}>{d.high}</td>
                  <td data-label="Basses mers" className={`${CELL} whitespace-pre-line`}>{d.low}</td>
                  <td data-label="Note" className={`${CELL} sm:pr-0 ${t.muted}`}>{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="days" blank={blank} addLabel="+ Ajouter un jour" /></div>}
        {footnote && <p className={`mt-6 max-w-prose text-sm text-pretty ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const AnnuaireConfig: ComponentConfig<AnnuaireProps> = {
  label: "Annuaire des marées",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    days: {
      type: "array",
      label: "Jours",
      arrayFields: {
        day: { type: "text", label: "Jour", contentEditable: true },
        coef: { type: "number", label: "Coefficient du matin", min: 0, max: 120 },
        coef2: { type: "number", label: "Coefficient du soir", min: 0, max: 120 },
        high: { type: "textarea", label: "Pleines mers (une par ligne)", contentEditable: true },
        low: { type: "textarea", label: "Basses mers (une par ligne)", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.day || "Jour",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "",
    heading: "Les marées de la semaine",
    intro: "",
    days: [{ day: "Lundi 7", coef: 78, coef2: 83, high: "06:28 — 8,46 m\n18:47 — 8,52 m", low: "00:41 — 1,32 m\n12:58 — 1,18 m", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Annuaire,
};
