import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The meal as a spectrum (Brume signature, Ethereal #4): each course is one pale colour taken from its main ingredient, set
// side by side from the first course to the last like a strip of watercolour washes rising out of the mist. Text never sits on a
// swatch (contrast stays the theme's); the swatch is data, like Glassware's beer colour, so it is the one hex a block accepts.
export type SpectrumCourse = { name: string; ingredient: string; producer: string; note: string; swatch: string };
export type SpectrumProps = { eyebrow: string; heading: string; intro: string; courses: SpectrumCourse[]; price: string; footnote: string; tone: Tone } & Editable;

/** A swatch is a 6-digit hex (`#d8e2c8`); anything else falls back to the theme's muted token. */
export const swatchOf = (v: unknown): string => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "var(--muted)");

/** Morning mist: the section's own colour rising over whatever sits under it (decorative, no blur). */
export const MIST = "bg-gradient-to-b from-background via-background/70 to-transparent";

const blank: SpectrumCourse = { name: "Nouveau service", ingredient: "", producer: "", note: "", swatch: "#dde3e2" };

export function Spectrum({ eyebrow, heading, intro, courses, price, footnote, tone, puck, id }: SpectrumProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (courses ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-28 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-xl text-center">
          {eyebrow && <p className="text-xs tracking-[0.35em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl font-light text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-5 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-14 grid gap-y-8 lg:mt-20 lg:grid-flow-col lg:auto-cols-fr lg:gap-x-3">
            {list.map((c, i) => (
              <li key={i} className="motion-card grid grid-cols-[3.5rem_1fr] items-start gap-x-5 lg:grid-cols-1 lg:gap-x-0">
                {/* The wash: solid at the base, fading into the paper at the top (mist), taller in the middle of the meal. */}
                <div
                  aria-hidden
                  data-mark="" className="relative h-20 w-14 overflow-hidden rounded-[var(--radius)] lg:h-[var(--h)] lg:w-full"
                  style={{ backgroundColor: swatchOf(c.swatch), ["--h" as string]: `${12 + Math.round(Math.sin(((i + 0.5) / list.length) * Math.PI) * 8)}rem` }}
                >
                  <div data-ornament="shape" className={`absolute inset-x-0 top-0 h-1/2 ${MIST}`} />
                </div>
                <div className="lg:mt-5">
                  <p className="font-mono text-xs tabular-nums opacity-70">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="site-heading mt-1 text-2xl leading-tight">{c.name}</h3>
                  {c.ingredient && <p className="mt-1 text-sm tracking-[0.15em] uppercase">{c.ingredient}</p>}
                  {c.producer && <p className={`mt-1 text-sm italic ${t.muted}`}>{c.producer}</p>}
                  {c.note && <p className={`mt-2 text-sm text-pretty ${t.muted}`}>{c.note}</p>}
                  {editing && <ItemActions id={id} prop="courses" index={courses.indexOf(c)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-6"><ItemActions id={id} prop="courses" blank={blank} addLabel="+ Ajouter un service" /></div>}
        {(price || footnote) && (
          <div className="mx-auto mt-14 max-w-xl border-t border-current/15 pt-6 text-center">
            {price && <p className="site-heading text-3xl">{price}</p>}
            {footnote && <p className={`mt-2 text-sm ${t.muted}`}>{footnote}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

export const SpectrumConfig: ComponentConfig<SpectrumProps> = {
  label: "Spectre de lavis",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    courses: {
      type: "array",
      label: "Courses (in serving order)",
      arrayFields: {
        name: { type: "text", label: "Course", contentEditable: true },
        ingredient: { type: "text", label: "Main ingredient", contentEditable: true },
        producer: { type: "text", label: "Producer", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        swatch: { type: "text", label: "Swatch colour (#rrggbb, the ingredient's colour)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Service",
    },
    price: { type: "text", label: "Price", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le menu",
    heading: "Sept services",
    intro: "",
    courses: [{ name: "Truite", ingredient: "Truite de l'Amblève", producer: "", note: "", swatch: "#e7d5c9" }, { name: "Céleri", ingredient: "Céleri-rave", producer: "", note: "", swatch: "#e4e2cf" }],
    price: "",
    footnote: "",
    tone: "default",
  },
  render: Spectrum,
};
