import type { CSSProperties } from "react";
import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// Maturity axis (Alpage signature): cheeses placed on a measured line from 0 to `max` months, sorted by age.
// lg: one horizontal axis, labels alternate above/below on 2 heights so neighbours never collide.
// Below lg: the same list as a vertical rail (no horizontal scroll at 390 px).
export type Cheese = { name: string; months: number; milk: string; origin: string; note: string };
const blankCheese: Cheese = { name: "Nouveau fromage", months: 6, milk: "", origin: "", note: "" };
export type AffinageProps = { eyebrow: string; heading: string; intro: string; max: number; unit: string; cheeses: Cheese[]; footnote: string; tone: Tone } & Editable;

/** Position on the axis in %, clamped to [0, 100]; bad numbers sit at 0. */
export const agePct = (months: unknown, max: unknown) => {
  const m = typeof months === "number" && Number.isFinite(months) ? months : 0;
  const x = typeof max === "number" && max > 0 ? max : 36;
  return Math.min(100, Math.max(0, (m / x) * 100));
};

export function Affinage({ eyebrow, heading, intro, max, unit, cheeses, footnote, tone, puck, id }: AffinageProps) {
  const t = TONES[tone] ?? TONES.default;
  const top = typeof max === "number" && max > 0 ? max : 36;
  const list = (cheeses ?? []).filter((c) => c.name).sort((a, b) => agePct(a.months, top) - agePct(b.months, top));
  const editing = puck?.isEditing && id;
  const ticks = Array.from({ length: 7 }, (_, i) => Math.round((top / 6) * i));
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
        {eyebrow && <p className="text-sm font-bold lg:col-span-12"><span aria-hidden className="text-primary">● </span>{eyebrow}</p>}
        {heading && <h2 className="text-5xl leading-[0.9] font-bold tracking-tight sm:text-6xl lg:col-span-7">{heading}</h2>}
        {intro && <p className="text-pretty lg:col-span-4 lg:col-start-9">{intro}</p>}
      </header>
      {list.length > 0 && (
        <div className="relative mx-auto mt-14 max-w-6xl lg:h-[30rem]">
          {/* Axis + ticks (lg only) */}
          <div aria-hidden className="absolute inset-x-0 top-1/2 hidden h-[3px] bg-current lg:block" />
          {ticks.map((m) => (
            <span key={m} aria-hidden className="absolute top-1/2 hidden -translate-x-1/2 pt-3 text-xs font-bold tabular-nums lg:block" style={{ left: `${(m / top) * 100}%` }}>
              {m}
            </span>
          ))}
          <ol className="border-l-[3px] border-current pl-6 lg:contents">
            {list.map((c, i) => {
              const pct = agePct(c.months, top);
              const up = i % 2 === 0;
              const shift = pct > 88 ? "lg:-translate-x-full lg:text-right" : pct < 12 ? "" : "lg:-translate-x-1/2 lg:text-center";
              const style = { "--x": `${pct}%` } as CSSProperties;
              return (
                <li key={i} style={style} className={`relative py-4 lg:absolute lg:left-[var(--x)] lg:w-44 lg:py-0 ${shift} ${up ? `lg:bottom-1/2 ${i % 4 === 0 ? "lg:mb-[8.5rem]" : "lg:mb-6"}` : `lg:top-1/2 ${i % 4 === 1 ? "lg:mt-[9.5rem]" : "lg:mt-10"}`}`}>
                  <span aria-hidden className="absolute top-6 -left-[1.95rem] size-3 rounded-full bg-primary lg:hidden" />
                  <p className="font-bold tabular-nums text-primary">{`${c.months} ${unit}`}</p>
                  <p className="text-lg leading-tight font-bold">{c.name}</p>
                  <p className={`text-sm ${t.muted}`}>{[c.milk, c.origin].filter(Boolean).join(" · ")}</p>
                  {c.note && <p className="mt-1 text-sm lg:hidden">{c.note}</p>}
                  {editing && <ItemActions id={id} prop="cheeses" index={cheeses.indexOf(c)} />}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="cheeses" blank={blankCheese} addLabel="+ Ajouter un fromage" /></div>}
      {list.some((c) => c.note) && (
        <dl className="mx-auto mt-6 hidden max-w-6xl gap-x-8 gap-y-2 text-sm lg:grid lg:grid-cols-3">
          {list.filter((c) => c.note).map((c, i) => (
            <div key={i} className="border-t border-current pt-2"><dt className="font-bold">{c.name}</dt><dd className={t.muted}>{c.note}</dd></div>
          ))}
        </dl>
      )}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const AffinageConfig: ComponentConfig<AffinageProps> = {
  label: "Axe d’affinage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    max: { type: "number", label: "Axis end (months)", min: 1 },
    unit: { type: "text", label: "Unit (mois)" },
    cheeses: {
      type: "array",
      label: "Cheeses (placed by age)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        months: { type: "number", label: "Age", min: 0 },
        milk: { type: "text", label: "Milk" },
        origin: { type: "text", label: "Origin / maker" },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blankCheese,
      getItemSummary: (item) => item.name || "Fromage",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Affinage",
    heading: "De la tomme au vieux",
    intro: "",
    max: 36,
    unit: "mois",
    cheeses: [{ name: "Tomme", months: 3, milk: "Vache", origin: "", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Affinage,
};
