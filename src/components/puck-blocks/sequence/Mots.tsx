import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The courses as words (Table de Durbuy signature, Exaggerated Type): each course reduced to one word set across the whole
// measure in the condensed display face — « Truite », « Ail des ours » — numbered 01 / 07, with the dish, the producer and the
// wine in a small column beside it. Rows alternate flush left / flush right; the type is the image. Hover: dramatic preset.
export type Course = { word: string; dish: string; producer: string; wine: string };
export type MotsProps = { eyebrow: string; heading: string; intro: string; courses: Course[]; price: string; footnote: string; tone: Tone } & Editable;

/** « 03 / 07 » counter. */
export const courseCount = (i: number, n: number) => `${String(i + 1).padStart(2, "0")} / ${String(Math.max(n, i + 1)).padStart(2, "0")}`;

const blank: Course = { word: "Mot", dish: "", producer: "", wine: "" };

export function Mots({ eyebrow, heading, intro, courses, price, footnote, tone, puck, id }: MotsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (courses ?? []).filter((c) => c.word);
  const editing = puck?.isEditing && id;
  return (
    <section className={`overflow-hidden px-6 py-20 sm:py-28 ${t.section}`}>
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-current pb-6">
          <div className="max-w-2xl">
            {eyebrow && <p className="text-sm tracking-[0.3em] uppercase">{eyebrow}</p>}
            {heading && <h2 className="mt-2 text-3xl leading-tight text-balance italic sm:text-4xl">{glue(heading, Infinity)}</h2>}
            {intro && <p className={`mt-3 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
          </div>
          {price && <p className="site-heading text-5xl leading-none tabular-nums sm:text-7xl">{price}</p>}
        </header>
        {list.length > 0 && (
          <ol>
            {list.map((c, i) => (
              <li key={i} className={`motion-card grid items-end gap-x-10 gap-y-3 border-b border-current/25 py-6 ${i % 2 ? "lg:grid-cols-[16rem_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_16rem]"}`}>
                <p className={`min-w-0 ${i % 2 ? "lg:order-2 lg:text-right" : ""}`}>
                  <span className={`block font-mono text-xs tabular-nums ${t.muted}`}><span className="sr-only">Plat </span>{courseCount(i, list.length)}</span>
                  <span className="site-heading block text-[min(var(--site-cap,99rem),clamp(4rem,19vw,12rem))] leading-[0.82] uppercase">{c.word}</span>
                </p>
                <div className={`min-w-0 text-sm ${i % 2 ? "lg:order-1" : ""}`}>
                  {c.dish && <h3 className="text-base leading-snug font-bold">{c.dish}</h3>}
                  {c.producer && <p className={`mt-1 ${t.muted}`}>{c.producer}</p>}
                  {c.wine && <p className="mt-1 italic">{c.wine}</p>}
                  {editing && <ItemActions id={id} prop="courses" index={courses.indexOf(c)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="courses" blank={blank} addLabel="+ Ajouter un plat" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const MotsConfig: ComponentConfig<MotsProps> = {
  label: "Mots géants",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    courses: {
      type: "array",
      label: "Courses (one big word each)",
      arrayFields: {
        word: { type: "text", label: "The word", contentEditable: true },
        dish: { type: "text", label: "Dish", contentEditable: true },
        producer: { type: "text", label: "Producer", contentEditable: true },
        wine: { type: "text", label: "Wine", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.word || "Plat",
    },
    price: { type: "text", label: "Price of the meal", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le repas",
    heading: "Sept mots, sept plats",
    intro: "",
    courses: [{ word: "Truite", dish: "Truite de l'Ourthe, beurre noisette", producer: "", wine: "" }],
    price: "",
    footnote: "",
    tone: "default",
  },
  render: Mots,
};
