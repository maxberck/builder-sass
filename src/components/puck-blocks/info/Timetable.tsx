import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// Week menu as a timetable (Cantine du Canal signature): days are columns at lg (a real <table>, ruled, no boxes),
// each topped by a Memphis pattern strip; below lg each day is a ruled block. Row labels are editable.
export type TimetableDay = { day: string; soup: string; main: string; veggie: string; dessert: string; note: string };
export type TimetableLabels = { soup: string; main: string; veggie: string; dessert: string };
export type TimetableProps = { eyebrow: string; heading: string; intro: string; labels: TimetableLabels; days: TimetableDay[]; footnote: string; tone: Tone } & Editable;

const blankDay: TimetableDay = { day: "Jour", soup: "", main: "", veggie: "", dessert: "", note: "" };
const ROWS = ["soup", "main", "veggie", "dessert"] as const;
const DEFAULT_LABELS: TimetableLabels = { soup: "Soupe", main: "Plat", veggie: "Végé", dessert: "Dessert" };
// Decorative strips only (text never sits on them): dots, stripes, zigzag, solid.
const STRIPS = [
  "bg-[radial-gradient(var(--foreground)_2px,transparent_2.5px)] bg-[length:10px_10px]",
  "bg-[repeating-linear-gradient(45deg,var(--primary)_0_5px,transparent_5px_11px)]",
  "bg-muted",
  "bg-[repeating-linear-gradient(90deg,var(--foreground)_0_3px,transparent_3px_9px)]",
  "bg-primary",
];

export function Timetable({ eyebrow, heading, intro, labels, days, footnote, tone, puck, id }: TimetableProps) {
  const t = TONES[tone] ?? TONES.default;
  const L = { ...DEFAULT_LABELS, ...(labels ?? {}) };
  const cols = (days ?? []).filter((d) => d.day);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="inline-block -rotate-1 rounded-full border-[3px] border-current px-4 py-1 text-sm font-bold">{eyebrow}</p>}
        {heading && <h2 className="mt-5 text-5xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {cols.length > 0 && (
        <>
          <table className="mx-auto mt-12 hidden w-full max-w-6xl table-fixed border-collapse lg:table">
            <thead>
              <tr>
                <td className="w-24" />
                {cols.map((d, i) => (
                  <th key={i} scope="col" className="px-3 pb-3 text-left align-bottom">
                    <span aria-hidden data-ornament="" className={`mb-3 block h-5 rounded-full border-[3px] border-current ${STRIPS[i % STRIPS.length]}`} />
                    <span className="site-heading text-2xl">{d.day}</span>
                    {editing && <ItemActions id={id} prop="days" index={days.indexOf(d)} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r} className="border-t-[3px] border-current">
                  <th scope="row" className="py-4 pr-3 text-left align-top text-xs font-bold tracking-[0.15em] uppercase">{L[r]}</th>
                  {cols.map((d, i) => (
                    <td key={i} className="px-3 py-4 align-top text-sm text-pretty">{d[r]}</td>
                  ))}
                </tr>
              ))}
              {cols.some((d) => d.note) && (
                <tr className="border-t-[3px] border-current">
                  <td />
                  {cols.map((d, i) => (
                    <td key={i} className={`px-3 pt-3 align-top text-xs ${t.muted}`}>{d.note}</td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
          <ol className="mx-auto mt-10 max-w-6xl space-y-10 lg:hidden">
            {cols.map((d, i) => (
              <li key={i}>
                <span aria-hidden data-ornament="" className={`block h-4 w-32 rounded-full border-[3px] border-current ${STRIPS[i % STRIPS.length]}`} />
                <h3 className="mt-3 text-3xl">{d.day}</h3>
                <dl className="mt-3 border-t-[3px] border-current">
                  {ROWS.filter((r) => d[r]).map((r) => (
                    <div key={r} className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-current/30 py-2.5">
                      <dt className="text-xs font-bold tracking-[0.15em] uppercase">{L[r]}</dt>
                      <dd className="text-sm">{d[r]}</dd>
                    </div>
                  ))}
                </dl>
                {d.note && <p className={`mt-2 text-xs ${t.muted}`}>{d.note}</p>}
                {editing && <ItemActions id={id} prop="days" index={days.indexOf(d)} />}
              </li>
            ))}
          </ol>
        </>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="days" blank={blankDay} addLabel="+ Ajouter un jour" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const TimetableConfig: ComponentConfig<TimetableProps> = {
  label: "Menu de la semaine",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    labels: {
      type: "object",
      label: "Row labels",
      objectFields: { soup: { type: "text" }, main: { type: "text" }, veggie: { type: "text" }, dessert: { type: "text" } },
    },
    days: {
      type: "array",
      label: "Days (one column each)",
      arrayFields: {
        day: { type: "text", label: "Day", contentEditable: true },
        soup: { type: "textarea", label: "Row 1 (soup)", contentEditable: true },
        main: { type: "textarea", label: "Row 2 (main)", contentEditable: true },
        veggie: { type: "textarea", label: "Row 3 (veggie)", contentEditable: true },
        dessert: { type: "textarea", label: "Row 4 (dessert)", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blankDay,
      getItemSummary: (item) => item.day || "Jour",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Cette semaine",
    heading: "Le menu de la semaine",
    intro: "",
    labels: DEFAULT_LABELS,
    days: [{ day: "Lundi", soup: "", main: "Plat du jour", veggie: "", dessert: "", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Timetable,
};
