import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { GILT, DAMASK, Scroll } from "@/components/puck-blocks/surfaces/salon";

// The salon hang (Volute signature, Baroque #2): the tasting menu hung frame to frame on a damask wall, like a 17th-c. picture
// gallery. Each course is a painting in a carved gilt frame (`size` sets its place in the hang), with a museum cartel under it
// (Roman numeral, dish, what is in it). A course without a photo is a dark canvas carrying its name. Hover: deco preset.
export const HANG = ["grand", "moyen", "petit"] as const;
export type HangSize = (typeof HANG)[number];
export type SalonCourse = { act: string; name: string; note: string; image: string; imageAlt: string; size: HangSize };
export type SalonProps = { eyebrow: string; heading: string; intro: string; courses: SalonCourse[]; price: string; footnote: string; tone: Tone } & Editable;

export const hangSize = (v: unknown): HangSize => (HANG.includes(v as HangSize) ? (v as HangSize) : "moyen");
// Centred salon hang: rows wrap around the axis, each size keeps its own width and frame ratio (no fixed row height to crush a frame).
const HANG_W: Record<HangSize, string> = { grand: "lg:w-[40%]", moyen: "lg:w-[28%]", petit: "lg:w-[22%]" };
const HANG_RATIO: Record<HangSize, string> = { grand: "aspect-[4/3]", moyen: "aspect-[4/5]", petit: "aspect-square" };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const blankCourse: SalonCourse = { act: "", name: "Nouveau plat", note: "", image: "", imageAlt: "", size: "moyen" };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Salon({ eyebrow, heading, intro, courses, price, footnote, tone, puck, id }: SalonProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (courses ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase [font-variant:small-caps]">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-6xl">{heading}</h2>}
        <Scroll className="mx-auto mt-4 h-6 w-28 text-ring" />
        {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        {price && <p className="site-heading mt-4 text-2xl tabular-nums">{price}</p>}
      </header>
      {list.length > 0 && (
        <ol data-ornament="shape" className={`mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-center gap-8 bg-muted p-5 text-foreground sm:gap-6 sm:p-8 lg:gap-8 ${DAMASK}`}>
          {list.map((c, i) => {
            const size = hangSize(c.size);
            return (
              <li key={i} className={`w-full sm:w-[calc(50%-0.75rem)] ${HANG_W[size]}`}>
                <div data-ornament="shape" className={`motion-card ${GILT}`}>
                  <div className={`overflow-hidden border-4 border-double border-ring/80 ${HANG_RATIO[size]}`}>
                    {c.image ? (
                      <div className="motion-media h-full overflow-hidden">
                        <img src={c.image} alt={c.imageAlt} className="size-full object-cover" />
                      </div>
                    ) : (
                      <p className="site-heading grid h-full place-items-center bg-foreground p-4 text-center text-xl text-balance [overflow-wrap:anywhere] text-background">{c.name}</p>
                    )}
                  </div>
                </div>
                {/* Museum cartel: the label pinned under the painting. */}
                <div className="mx-auto mt-3 w-full max-w-xs border border-ring/60 bg-card px-4 py-2 text-center text-card-foreground">
                  <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">{c.act || ROMAN[i] || i + 1}</p>
                  <h3 className="site-heading text-xl">{c.name}</h3>
                  {c.note && <p className="text-sm text-pretty text-muted-foreground italic">{c.note}</p>}
                  {editing && <ItemActions id={id} prop="courses" index={courses.indexOf(c)} />}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="courses" blank={blankCourse} addLabel="+ Ajouter un tableau" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const SalonConfig: ComponentConfig<SalonProps> = {
  label: "Salon de tableaux",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    price: { type: "text", label: "Price", contentEditable: true },
    courses: {
      type: "array",
      label: "Courses (hung in order)",
      arrayFields: {
        act: { type: "text", label: "Label (default: Roman numeral)", contentEditable: true },
        name: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "textarea", label: "Cartel note", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Image alt" },
        size: { type: "select", label: "Frame size", options: HANG.map((v) => ({ label: v, value: v })) },
      },
      defaultItemProps: blankCourse,
      getItemSummary: (item) => item.name || "Tableau",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le menu",
    heading: "La galerie",
    intro: "",
    price: "",
    courses: [{ act: "", name: "Huître", note: "", image: "", imageAlt: "", size: "grand" }, { act: "", name: "Homard", note: "", image: "", imageAlt: "", size: "petit" }],
    footnote: "",
    tone: "default",
  },
  render: Salon,
};
