import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// Tasting menu as a timeline: numbered courses on one hairline rail. Mobile: rail on the left;
// lg: rail in the middle, courses alternate sides and overlap vertically for a staggered rhythm.
export type CoursesProps = {
  eyebrow: string;
  heading: string;
  intro: string;
  courses: { name: string; note: string; producer: string; origin: string }[];
  footnote: string;
  tone: Tone;
} & Editable;

const blankCourse = { name: "Nouveau service", note: "", producer: "", origin: "" };

export function Courses({ eyebrow, heading, intro, courses, footnote, tone, puck, id }: CoursesProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = courses.filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-28 ${t.section}`}>
      <header className="mx-auto max-w-2xl">
        {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-4 text-4xl font-light text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-5 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {shown.length > 0 && (
        <ol className="relative mx-auto mt-16 max-w-5xl">
          <span aria-hidden className="absolute inset-y-0 left-[1.125rem] w-px bg-current/25 lg:left-1/2" />
          {shown.map((c, i) => {
            const right = i % 2 === 1;
            const from = [c.producer, c.origin].filter(Boolean).join(" · ");
            return (
              <li key={i} className={`relative pb-12 pl-14 lg:w-1/2 lg:pb-16 ${right ? "lg:ml-auto lg:pl-14" : "lg:pr-14 lg:pl-0 lg:text-right"} ${i ? "lg:-mt-10" : ""}`}>
                <span className={`absolute top-0 left-0 grid size-9 place-items-center rounded-full border border-current/30 font-mono text-xs ${t.section} ${right ? "lg:-left-[1.125rem]" : "lg:right-[-1.125rem] lg:left-auto"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="pt-1 text-xl text-balance sm:text-2xl">{c.name}</h3>
                {c.note && <p className={`mt-2 text-pretty ${t.muted}`}>{c.note}</p>}
                {from && <p className="mt-3 font-mono text-xs tracking-wide uppercase">{from}</p>}
                {editing && <ItemActions id={id} prop="courses" index={courses.indexOf(c)} />}
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto max-w-2xl"><ItemActions id={id} prop="courses" blank={blankCourse} addLabel="+ Ajouter un service" /></div>}
      {footnote && <p className={`mx-auto mt-4 max-w-2xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const CoursesConfig: ComponentConfig<CoursesProps> = {
  label: "Menu dégustation",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    courses: {
      type: "array",
      label: "Courses (in serving order)",
      arrayFields: {
        name: { type: "text", label: "Course", contentEditable: true },
        note: { type: "textarea", label: "Tasting note", contentEditable: true },
        producer: { type: "text", label: "Producer" },
        origin: { type: "text", label: "Origin (village, market)" },
      },
      defaultItemProps: blankCourse,
      getItemSummary: (item) => item.name || "Service",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Menu dégustation",
    heading: "Dans l'ordre où ils arrivent",
    intro: "",
    courses: [
      { name: "Premier service", note: "Ce qu'on goûte, en une phrase.", producer: "Producteur", origin: "Village" },
      { name: "Deuxième service", note: "", producer: "", origin: "" },
    ],
    footnote: "",
    tone: "default",
  },
  render: Courses,
};
