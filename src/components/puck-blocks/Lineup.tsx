import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The line-up (Sôm signature, Psychedelia): the week billed like a 1967 concert poster — each night's headliner dish huge in the
// display face, the support acts smaller (« avec … »), the day and the kitchen hours in small caps, nights alternating ink
// colours on a vibrating ring field. Hover: dramatic preset (the night lights up).
export type Night = { day: string; headliner: string; support: string; hours: string; note: string };
export type LineupProps = { eyebrow: string; heading: string; intro: string; nights: Night[]; footnote: string; tone: Tone } & Editable;

/** Vibrating concentric bands (decorative fields behind posters, footers, forms). */
export const RINGS =
  "bg-[repeating-radial-gradient(circle_at_50%_50%,var(--primary)_0_10px,var(--background)_10px_20px,var(--ring)_20px_26px,var(--background)_26px_36px)]";
const INKS = ["text-primary", "text-ring", "text-foreground"];

const blank: Night = { day: "Nouveau soir", headliner: "", support: "", hours: "", note: "" };

export function Lineup({ eyebrow, heading, intro, nights, footnote, tone, puck, id }: LineupProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (nights ?? []).filter((n) => n.day);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <div data-ornament="shape" className={`mx-auto max-w-4xl rounded-[calc(var(--radius)*2)] p-3 sm:p-5 ${RINGS}`}>
        <div className="rounded-[var(--radius)] bg-background px-5 py-12 text-center text-foreground sm:px-12">
          {eyebrow && <p className="text-sm tracking-[0.35em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl leading-none text-balance text-primary sm:text-7xl">{heading}</h2>}
          {intro && <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground">{intro}</p>}
          {list.length > 0 && (
            <ol className="mt-10 divide-y divide-dashed divide-border">
              {list.map((n, i) => (
                <li key={i} className="motion-card py-6">
                  <p className="text-xs tracking-[0.3em] uppercase">
                    {n.day}
                    {n.hours && <span className="text-muted-foreground"> · {n.hours}</span>}
                  </p>
                  {n.headliner && <h3 className={`site-heading mt-2 text-4xl leading-none text-balance sm:text-5xl ${INKS[i % INKS.length]}`}>{n.headliner}</h3>}
                  {n.support && <p className="mt-2 text-lg">avec {n.support}</p>}
                  {n.note && <p className="mx-auto mt-2 max-w-md text-sm text-pretty text-muted-foreground">{n.note}</p>}
                  {editing && <ItemActions id={id} prop="nights" index={nights.indexOf(n)} />}
                </li>
              ))}
            </ol>
          )}
          {editing && <div className="mt-4"><ItemActions id={id} prop="nights" blank={blank} addLabel="+ Ajouter un soir" /></div>}
          {footnote && <p className="mt-8 text-sm text-muted-foreground">{footnote}</p>}
        </div>
      </div>
    </section>
  );
}

export const LineupConfig: ComponentConfig<LineupProps> = {
  label: "Affiche de concert",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    nights: {
      type: "array",
      label: "Nights (headliner dish + support)",
      arrayFields: {
        day: { type: "text", label: "Day", contentEditable: true },
        headliner: { type: "text", label: "Headliner dish", contentEditable: true },
        support: { type: "text", label: "Support (« avec … »)", contentEditable: true },
        hours: { type: "text", label: "Kitchen hours", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.day || "Soir",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Cette semaine",
    heading: "À l'affiche",
    intro: "",
    nights: [{ day: "Jeudi", headliner: "Khao soi", support: "som tam, riz gluant", hours: "18 h – 1 h", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Lineup,
};
