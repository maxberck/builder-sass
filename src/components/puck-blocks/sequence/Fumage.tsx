import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The smoking shift (Fumoir de l'Estacade signature, Documentary Photography): one batch of fish followed through the night
// as a photo report — each step a time stamp, a captioned photograph (« Fig. 3 — 05:40 ») and the measured fact (salt %,
// hours, °C, wood). Ruled rows, no boxes, no drawn fish: the photos and the numbers carry it. Hover: calm preset.
export type SmokeStep = { time: string; step: string; measure: string; note: string; image: string; imageAlt: string };
export type FumageProps = { eyebrow: string; heading: string; intro: string; batch: string; steps: SmokeStep[]; footnote: string; tone: Tone } & Editable;

const blank: SmokeStep = { time: "", step: "Nouvelle étape", measure: "", note: "", image: "", imageAlt: "" };

export function Fumage({ eyebrow, heading, intro, batch, steps, footnote, tone, puck, id }: FumageProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (steps ?? []).filter((s) => s.step);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="grid gap-6 border-b-2 border-current pb-8 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div>
            {eyebrow && <p className="text-sm tracking-[0.2em] uppercase">{eyebrow}</p>}
            {heading && <h2 className="mt-3 text-4xl leading-[1.02] text-balance uppercase sm:text-6xl">{glue(heading, Infinity)}</h2>}
            {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
          </div>
          {batch && <p className="font-mono text-sm whitespace-pre-line tabular-nums lg:text-right">{batch}</p>}
        </header>
        {list.length > 0 && (
          <ol>
            {list.map((s, i) => (
              <li key={i} className="motion-card grid gap-5 border-b border-current/25 py-8 sm:grid-cols-[7rem_1fr] lg:grid-cols-[7rem_minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
                <p className="font-mono text-3xl leading-none tabular-nums sm:text-4xl">{s.time}</p>
                {s.image ? (
                  <figure className="sm:col-start-2 lg:col-start-auto">
                    <div className="motion-media overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                      <img src={s.image} alt={s.imageAlt} loading="lazy" className="aspect-[4/3] w-full object-cover grayscale-[35%]" />
                    </div>
                    <figcaption className={`mt-2 font-mono text-xs tabular-nums ${t.muted}`}>
                      Fig. {i + 1}{s.time && <> — {s.time}</>}
                    </figcaption>
                  </figure>
                ) : (
                  <span aria-hidden className="hidden lg:block" />
                )}
                <div className="min-w-0 sm:col-start-2 lg:col-start-auto">
                  <h3 className="text-2xl leading-tight uppercase sm:text-3xl">{s.step}</h3>
                  {s.measure && <p className="mt-3 border-l-4 border-ring pl-3 font-mono text-sm tabular-nums">{s.measure}</p>}
                  {s.note && <p className={`mt-3 max-w-prose text-pretty ${t.muted}`}>{s.note}</p>}
                  {editing && <ItemActions id={id} prop="steps" index={steps.indexOf(s)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="steps" blank={blank} addLabel="+ Ajouter une étape" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const FumageConfig: ComponentConfig<FumageProps> = {
  label: "Reportage de fumage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    batch: { type: "textarea", label: "Batch (what goes in tonight)", contentEditable: true },
    steps: {
      type: "array",
      label: "Steps (in order)",
      arrayFields: {
        time: { type: "text", label: "Time stamp", contentEditable: true },
        step: { type: "text", label: "Step", contentEditable: true },
        measure: { type: "text", label: "Measure (salt, hours, °C, wood)", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Description (alt)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.step || "Étape",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La fournée",
    heading: "Une nuit au fumoir",
    intro: "",
    batch: "",
    steps: [{ time: "04:30", step: "Saumurage", measure: "8 % de sel · 6 h", note: "", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Fumage,
};
