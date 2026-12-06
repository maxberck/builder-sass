import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { Heading, TONES, glue, headingField, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The day measured (Clepsydre signature, Light and Space): one lunch service drawn as a vertical axis from the seating to the
// day's sunset. Each course sits at its real minute — the air above a row is the time since the one before (1.5 px per minute,
// 2 px from lg) — and the empty stretch after the last cup is the afternoon the room keeps until the light goes. Name, facts,
// action and one daylight photo hold the left column (sticky from lg); the axis holds the right. Opens the home page (h1).
export type ClepsydreStep = { time: string; name: string; measure: string; note: string };
export type ClepsydreFact = { label: string; value: string };
export type ClepsydreProps = {
  eyebrow: string;
  heading: string;
  headingLevel?: "h2" | "h1";
  intro: string;
  facts: ClepsydreFact[];
  primaryLabel: string;
  primaryHref: string;
  image: string;
  imageAlt: string;
  steps: ClepsydreStep[];
  endLabel: string;
  endTime: string;
  endNote: string;
  footnote: string;
  tone: Tone;
} & Editable;

/** Minutes since midnight of « 12:00 », « 12 h 10 » or « 12h10 »; anything else → NaN. */
export const minutesOf = (time: unknown) => {
  const m = typeof time === "string" ? /^\s*(\d{1,2})\s*(?::|h)\s*(\d{2})?\s*$/i.exec(time) : null;
  if (!m) return NaN;
  const [h, min] = [Number(m[1]), Number(m[2] ?? 0)];
  return h < 24 && min < 60 ? h * 60 + min : NaN;
};
/** Air above a row, in minutes: the time since the previous row, 0 for junk or a step back, capped at 240. */
export const gapOf = (prev: unknown, cur: unknown) => {
  const d = minutesOf(cur) - minutesOf(prev);
  return Number.isFinite(d) && d > 0 ? Math.min(240, d) : 0;
};
const since = (start: unknown, cur: unknown) => {
  const d = minutesOf(cur) - minutesOf(start);
  return Number.isFinite(d) && d > 0 ? `+${d} min` : "";
};

const blank: ClepsydreStep = { time: "", name: "Nouveau temps", measure: "", note: "" };
const blankFact: ClepsydreFact = { label: "Nouveau", value: "" };

export function Clepsydre(props: ClepsydreProps) {
  const { eyebrow, heading, intro, facts, primaryLabel, primaryHref, image, imageAlt, steps, endLabel, endTime, endNote, footnote, tone, puck, id } = props;
  const t = TONES[tone] ?? TONES.default;
  const list = (steps ?? []).filter((s) => s.name);
  const shown = (facts ?? []).filter((f) => f.label || f.value);
  const editing = puck?.isEditing && id;
  const start = list[0]?.time;
  const last = list.at(-1)?.time;
  return (
    <section className={`px-6 pt-10 pb-20 sm:pt-14 lg:pb-28 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          {eyebrow && <p className="font-mono text-xs tabular-nums">{eyebrow}</p>}
          <Heading level={props.headingLevel} className="mt-3 text-6xl leading-[0.95] tracking-[-0.02em] text-balance sm:text-8xl">{heading}</Heading>
          {intro && <p className={`mt-5 max-w-prose text-lg text-pretty ${t.muted}`}>{intro}</p>}
          {primaryLabel && (
            <a href={primaryHref} className="motion-cta mt-7 inline-flex min-h-11 items-center rounded-[var(--radius)] bg-primary px-6 py-2.5 font-medium text-primary-foreground hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              {primaryLabel}
            </a>
          )}
          {image && (
            <div className="motion-media mt-8 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs, next/image needs allowlisted hosts */}
              <img src={image} alt={imageAlt} className="aspect-[16/9] w-full object-cover lg:aspect-[4/5]" />
            </div>
          )}
          {shown.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-6 gap-y-5 border-t-2 border-current pt-5 [&>*]:min-w-min [&>*]:flex-[1_1_26%]">
              {shown.map((f, i) => (
                <div key={i}>
                  <dt className={`text-sm ${t.muted}`}>{f.label}</dt>
                  <dd className="site-heading mt-1 text-3xl leading-none tabular-nums">{f.value}</dd>
                  {editing && <ItemActions id={id} prop="facts" index={facts.indexOf(f)} />}
                </div>
              ))}
            </dl>
          )}
          {editing && <div className="mt-3"><ItemActions id={id} prop="facts" blank={blankFact} addLabel="+ Ajouter un repère" /></div>}
        </div>
        {list.length > 0 && (
          <div className="min-w-0 [--clep-px:1.5px] lg:[--clep-px:2px]">
            <ol className="border-l-2 border-current">
              {list.map((s, i) => (
                <li key={i} className="motion-card relative pl-6 sm:pl-10" style={{ paddingTop: i ? `calc(var(--clep-px) * ${gapOf(list[i - 1].time, s.time)} + 1.25rem)` : 0 }}>
                  <div className="grid gap-x-6 gap-y-1 sm:grid-cols-[minmax(5.5rem,min-content)_minmax(0,1fr)]">
                    <p className="relative font-mono text-xl tabular-nums">
                      <span data-mark aria-hidden className="absolute top-[0.7em] -left-6 h-0.5 w-4 bg-primary sm:-left-10 sm:w-7" />
                      {s.time}
                      {i > 0 && <span className={`block text-xs ${t.muted}`}>{since(start, s.time)}</span>}
                    </p>
                    <div className="min-w-0">
                      <h3 className="site-heading text-2xl leading-tight text-balance">{glue(s.name, Infinity)}</h3>
                      {s.measure && <p className="mt-1 font-mono text-sm tabular-nums text-primary">{s.measure}</p>}
                      {s.note && <p className={`mt-1 max-w-prose text-pretty ${t.muted}`}>{s.note}</p>}
                      {editing && <ItemActions id={id} prop="steps" index={steps.indexOf(s)} />}
                    </div>
                  </div>
                </li>
              ))}
              {(endLabel || endTime) && (
                <li className="relative pl-6 sm:pl-10" style={{ paddingTop: `calc(var(--clep-px) * ${gapOf(last, endTime)} + 1.25rem)` }}>
                  <div className="border-t-2 border-current pt-4">
                    <p className="site-heading text-5xl leading-none tabular-nums sm:text-6xl">{endTime}</p>
                    {endLabel && <p className="mt-2 text-lg">{endLabel}</p>}
                    {endNote && <p className={`mt-1 max-w-prose text-pretty ${t.muted}`}>{endNote}</p>}
                  </div>
                </li>
              )}
            </ol>
            {editing && <div className="mt-4"><ItemActions id={id} prop="steps" blank={blank} addLabel="+ Ajouter un temps" /></div>}
            {footnote && <p className={`mt-10 text-sm text-pretty ${t.muted}`}>{footnote}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

export const ClepsydreConfig: ComponentConfig<ClepsydreProps> = {
  label: "Journée mesurée",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    headingLevel: headingField,
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    facts: {
      type: "array",
      label: "Repères",
      arrayFields: { label: { type: "text", label: "Libellé", contentEditable: true }, value: { type: "text", label: "Valeur", contentEditable: true } },
      defaultItemProps: blankFact,
      getItemSummary: (item) => item.label || "Repère",
    },
    primaryLabel: { type: "text", label: "Bouton", contentEditable: true },
    primaryHref: { type: "text", label: "Lien du bouton" },
    image: { type: "text", label: "Image URL" },
    imageAlt: { type: "text", label: "Description (alt)" },
    steps: {
      type: "array",
      label: "Temps (dans l'ordre)",
      arrayFields: {
        time: { type: "text", label: "Heure (hh:mm)" },
        name: { type: "text", label: "Temps", contentEditable: true },
        measure: { type: "text", label: "Mesure", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => [item.time, item.name].filter(Boolean).join(" · ") || "Temps",
    },
    endLabel: { type: "text", label: "Fin du jour", contentEditable: true },
    endTime: { type: "text", label: "Heure de fin (hh:mm)" },
    endNote: { type: "textarea", label: "Note de fin", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "",
    heading: "Un service, à midi",
    headingLevel: "h2",
    intro: "",
    facts: [{ label: "Places", value: "8" }],
    primaryLabel: "",
    primaryHref: "/contact",
    image: "",
    imageAlt: "",
    steps: [{ time: "12:00", name: "Premier temps", measure: "", note: "" }],
    endLabel: "Coucher du soleil",
    endTime: "16:37",
    endNote: "",
    footnote: "",
    tone: "default",
  },
  render: Clepsydre,
};
