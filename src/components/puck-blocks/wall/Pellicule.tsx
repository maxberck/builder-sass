import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The contact sheet (Café du Matin signature, Direct Flash Editorial): the market night as one roll of flash photographs —
// equal 3:2 frames on a black sheet (the contact sheet's named treatment), each with its frame number and the hour it was
// shot, and one frame picked for print with a hard primary outline and « tirage ». Only photographs, numbers and type.
// Hover: brutal preset (0-blur inset press).
export type Frame = { time: string; caption: string; image: string; imageAlt: string };
export type PelliculeProps = { eyebrow: string; heading: string; intro: string; roll: string; pick: number; frames: Frame[]; footnote: string; tone: Tone } & Editable;

/** Frame label on the film edge: « 01A », « 02A »… */
export const frameLabel = (i: number) => `${String(Math.max(0, Math.floor(i)) + 1).padStart(2, "0")}A`;
/** 1-based picked frame → 0-based index, or -1 (none) for 0, junk or out of range. */
export const pickedFrame = (pick: unknown, count: number) => {
  const n = Math.floor(Number(pick));
  return Number.isFinite(n) && n >= 1 && n <= count ? n - 1 : -1;
};

const blank: Frame = { time: "", caption: "Nouvelle vue", image: "", imageAlt: "" };

export function Pellicule({ eyebrow, heading, intro, roll, pick, frames, footnote, tone, puck, id }: PelliculeProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (frames ?? []).filter((f) => f.caption);
  const chosen = pickedFrame(pick, list.length);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="px-2 sm:px-0">
          {eyebrow && <p className="font-mono text-xs tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 max-w-3xl text-4xl leading-[0.95] text-balance uppercase sm:text-6xl">{glue(heading, Infinity)}</h2>}
          {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <div className="mt-10 bg-black px-3 pt-3 pb-4 text-white/85 sm:px-5">
            {roll && <p className="pb-3 font-mono text-[0.7rem] tracking-[0.2em] uppercase">{roll}</p>}
            <ol className="grid grid-cols-2 gap-x-2 gap-y-5 sm:gap-x-3 lg:grid-cols-4">
              {list.map((f, i) => (
                <li key={i} className="motion-card min-w-0">
                  <figure>
                    <div className={`motion-media aspect-[3/2] overflow-hidden bg-white/10 ${i === chosen ? "outline-3 outline-offset-2 outline-primary" : ""}`}>
                      {f.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                        <img src={f.image} alt={f.imageAlt} loading="lazy" className="size-full object-cover contrast-125" />
                      ) : null}
                    </div>
                    <figcaption className="mt-2 font-mono text-[0.7rem] leading-snug">
                      <span className="flex justify-between gap-2 tabular-nums">
                        <span>{frameLabel(i)}</span>
                        {f.time && <span>{f.time}</span>}
                      </span>
                      <span className="mt-0.5 block font-sans text-xs">{f.caption}</span>
                      {i === chosen && <span className="mt-1 inline-block bg-primary px-1.5 py-0.5 text-primary-foreground uppercase">tirage</span>}
                    </figcaption>
                  </figure>
                  {editing && <ItemActions id={id} prop="frames" index={frames.indexOf(f)} />}
                </li>
              ))}
            </ol>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="frames" blank={blank} addLabel="+ Ajouter une vue" /></div>}
        {footnote && <p className={`mt-6 px-2 text-sm sm:px-0 ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const PelliculeConfig: ComponentConfig<PelliculeProps> = {
  label: "Planche-contact",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    roll: { type: "text", label: "Roll label (film edge)", contentEditable: true },
    pick: { type: "number", label: "Frame picked for print (1 = first, 0 = none)", min: 0 },
    frames: {
      type: "array",
      label: "Frames (in shooting order)",
      arrayFields: {
        time: { type: "text", label: "Time", contentEditable: true },
        caption: { type: "text", label: "Caption", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Description (alt)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.caption || "Vue",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Rouleau de la nuit",
    heading: "De 4 h à 9 h",
    intro: "",
    roll: "",
    pick: 0,
    frames: [{ time: "04:10", caption: "Les premières caisses", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Pellicule,
};
