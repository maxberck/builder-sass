import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The season words (Maison des Saisons signature, Ukiyo-e): the menu follows the 72 micro-seasons (kō, about five days each),
// so each course hangs as a tanzaku — a tall poem slip on a string — with the micro-season's name set vertically, its dates,
// and the course at the foot. The slip served now carries the red seal (read out « en ce moment »). Hover: calm preset.
export type Ko = { ko: string; dates: string; course: string; note: string };
export type KigoProps = { eyebrow: string; heading: string; intro: string; seasons: Ko[]; current: number; footnote: string; tone: Tone } & Editable;

/** 1-based index of the slip served now; 0, junk or out of range → none. */
export const currentKo = (current: unknown, n: number) => (typeof current === "number" && Number.isInteger(current) && current >= 1 && current <= n ? current - 1 : -1);

/** The red artist's seal (opening, footer, form): a square vermilion chop with one letter. */
export function Seal({ letter, className = "size-10 text-lg" }: { letter: string; className?: string }) {
  return <span aria-hidden className={`grid shrink-0 place-items-center border-2 border-ring bg-ring font-bold text-background ${className}`}>{letter.slice(0, 1)}</span>;
}
/** Bokashi: the graded Prussian-blue sky band of a woodblock print. */
export const BOKASHI = "bg-[linear-gradient(to_bottom,var(--primary),color-mix(in_oklab,var(--primary)_35%,var(--background))_55%,var(--background))]";

const blank: Ko = { ko: "Nouveau kō", dates: "", course: "", note: "" };

export function Kigo({ eyebrow, heading, intro, seasons, current, footnote, tone, puck, id }: KigoProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (seasons ?? []).filter((s) => s.ko);
  const now = currentKo(current, list.length);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <div className="relative mt-14">
            {/* The string the slips hang from. */}
            <span aria-hidden className="absolute inset-x-0 top-0 hidden h-px bg-foreground/50 sm:block" />
            <ol className="grid grid-cols-2 gap-x-4 gap-y-10 sm:flex sm:flex-wrap sm:justify-center">
              {list.map((s, i) => (
                <li key={i} className="motion-card relative flex flex-col items-center sm:w-36">
                  <span aria-hidden className="hidden h-6 w-px bg-foreground/50 sm:block" />
                  <div className={`relative flex min-h-64 w-full flex-col items-center border border-border px-3 pt-5 pb-4 sm:min-h-80 ${i === now ? "bg-card" : "bg-muted"} text-foreground`}>
                    <p className="site-heading text-2xl leading-snug sm:[writing-mode:vertical-rl]">{s.ko}</p>
                    {s.dates && <p className="mt-3 text-xs tracking-[0.15em] text-muted-foreground uppercase">{s.dates}</p>}
                    <div className="mt-auto w-full border-t border-border pt-3 text-center">
                      {s.course && <h3 className="text-sm font-bold">{s.course}</h3>}
                      {s.note && <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>}
                    </div>
                    {i === now && (
                      <span className="absolute -top-3 -right-3">
                        <Seal letter="今" className="size-9 text-base" />
                        <span className="sr-only">en ce moment</span>
                      </span>
                    )}
                  </div>
                  {editing && <div className="mt-2"><ItemActions id={id} prop="seasons" index={seasons.indexOf(s)} /></div>}
                </li>
              ))}
            </ol>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="seasons" blank={blank} addLabel="+ Ajouter un kō" /></div>}
        {footnote && <p className={`mt-10 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const KigoConfig: ComponentConfig<KigoProps> = {
  label: "Micro-saisons",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    seasons: {
      type: "array",
      label: "Micro-seasons (one slip each)",
      arrayFields: {
        ko: { type: "text", label: "Micro-season", contentEditable: true },
        dates: { type: "text", label: "Dates", contentEditable: true },
        course: { type: "text", label: "Course", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.ko || "Kō",
    },
    current: { type: "number", label: "Served now (slip n°, 0 = none)", min: 0 },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Les soixante-douze saisons",
    heading: "Ce qui pousse cette semaine",
    intro: "",
    seasons: [{ ko: "Premières gelées", dates: "23 – 27 oct.", course: "Céleri en croûte de sel", note: "" }],
    current: 1,
    footnote: "",
    tone: "default",
  },
  render: Kigo,
};
