import type { CSSProperties } from "react";
import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The year as a ring (Cendre signature): one vegetable per month placed around an open brush circle (ensō) at lg,
// a plain ruled list below lg. The first entry starts at 12 o'clock; `highlight` marks the month served now.
export type AlmanacMonth = { month: string; vegetable: string; producer: string; note: string };
export type AlmanacProps = { eyebrow: string; heading: string; intro: string; highlight: string; months: AlmanacMonth[]; footnote: string; tone: Tone } & Editable;

/** Position of item i of n on a ring of radius r (% of the box), starting at 12 o'clock, clockwise. */
const blankMonth: AlmanacMonth = { month: "Mois", vegetable: "Légume", producer: "", note: "" };

export function ringPos(i: number, n: number, r = 44) {
  const a = (-90 + (360 / Math.max(1, n)) * i) * (Math.PI / 180);
  return { x: +(50 + r * Math.cos(a)).toFixed(2), y: +(50 + r * Math.sin(a)).toFixed(2) };
}

export function Almanac({ eyebrow, heading, intro, highlight, months, footnote, tone, puck, id }: AlmanacProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (months ?? []).filter((m) => m.month || m.vegetable);
  const editing = puck?.isEditing && id;
  const now = (m: AlmanacMonth) => !!highlight && m.month.toLowerCase() === highlight.toLowerCase();
  return (
    <section className={`site-grain px-6 py-24 sm:py-28 ${t.section}`}>
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[minmax(0,20rem)_1fr] lg:items-center lg:gap-16">
        <header>
          {eyebrow && <p className={`text-sm ${t.muted}`}>{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
          {intro && <p className={`mt-5 leading-relaxed text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <div className="relative mt-12 lg:mt-0 lg:aspect-square">
            <svg aria-hidden viewBox="0 0 100 100" data-ornament="" className="absolute inset-[16%] hidden text-primary lg:block">
              <path d="M50 8c22 0 41 17 42 40 1 24-17 43-41 44C27 93 8 75 8 51 8 33 19 17 37 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            </svg>
            <ol className="border-t border-current/25 lg:contents">
              {list.map((m, i) => {
                const { x, y } = ringPos(i, list.length);
                const style = { "--x": `${x}%`, "--y": `${y}%` } as CSSProperties;
                return (
                  <li key={i} style={style} className={`grid grid-cols-[6.5rem_1fr] gap-3 border-b border-current/25 py-3 lg:absolute lg:top-[var(--y)] lg:left-[var(--x)] lg:block lg:w-28 xl:w-36 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:border-0 lg:py-0 lg:text-center ${now(m) ? "text-primary" : ""}`}>
                    <span className={`text-sm ${now(m) ? "" : t.muted}`}>{m.month}{now(m) && <span className="sr-only"> (ce mois-ci)</span>}</span>
                    <span>
                      <span className="site-heading block text-lg leading-tight lg:text-base xl:text-xl">{m.vegetable}</span>
                      {m.producer && <span className={`block text-xs ${t.muted}`}>{m.producer}</span>}
                      {m.note && <span className={`mt-1 block text-sm lg:hidden ${t.muted}`}>{m.note}</span>}
                      {editing && <ItemActions id={id} prop="months" index={months.indexOf(m)} />}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="months" blank={blankMonth} addLabel="+ Ajouter un mois" /></div>}
      {footnote && <p className={`mx-auto mt-12 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const AlmanacConfig: ComponentConfig<AlmanacProps> = {
  label: "Almanach",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    highlight: { type: "text", label: "Month served now (same spelling as below)" },
    months: {
      type: "array",
      label: "Months (clockwise from the top)",
      arrayFields: {
        month: { type: "text", label: "Month" },
        vegetable: { type: "text", label: "Vegetable", contentEditable: true },
        producer: { type: "text", label: "Grower", contentEditable: true },
        note: { type: "text", label: "Note (shown on mobile)", contentEditable: true },
      },
      defaultItemProps: blankMonth,
      getItemSummary: (item) => [item.month, item.vegetable].filter(Boolean).join(" · ") || "Mois",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Un légume par mois",
    heading: "L'année",
    intro: "",
    highlight: "",
    months: [{ month: "Janvier", vegetable: "Poireau", producer: "", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Almanac,
};
