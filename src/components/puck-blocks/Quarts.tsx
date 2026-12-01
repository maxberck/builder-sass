import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { glue, TONES, toneField, type Tone } from "./tones";

// The watches (Taverne du Phare signature, Op Art): the night told in the lighthouse keeper's watches — each watch a full-width
// band of black and off-white stripes that tighten as the night goes on (Bridget Riley's acceleration), with a solid panel
// carrying the hours, the dish and the glass served in that watch. Rows alternate panel left / right. Hover: brutal preset
// (0-blur inset press).
export type Watch = { from: string; to: string; dish: string; drink: string; note: string };
export type QuartsProps = { eyebrow: string; heading: string; intro: string; watches: Watch[]; footnote: string; tone: Tone } & Editable;

/** Op Art stripes at a given period (px), black on the page colour. Opening, footer and form reuse the class builder. */
export const stripes = (px: number, angle = 90) =>
  ({ backgroundImage: `repeating-linear-gradient(${angle}deg,var(--foreground) 0 ${px / 2}px,var(--background) ${px / 2}px ${px}px)` });
/** Period of watch i: 24 px down to 6 px, four pixels tighter per watch. */
export const watchPeriod = (i: number) => Math.max(6, 24 - Math.max(0, Math.floor(i)) * 4);

const blank: Watch = { from: "", to: "", dish: "Nouveau quart", drink: "", note: "" };

export function Quarts({ eyebrow, heading, intro, watches, footnote, tone, puck, id }: QuartsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (watches ?? []).filter((w) => w.dish);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-bold tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl leading-tight font-bold text-balance uppercase sm:text-5xl">{glue(heading)}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 space-y-3">
            {list.map((w, i) => (
              <li key={i} data-ornament="shape" className="motion-card relative border-2 border-foreground py-6 sm:py-8" style={stripes(watchPeriod(i))}>
                <div className={`relative mx-4 max-w-md border-2 border-foreground bg-card p-5 text-card-foreground sm:mx-8 ${i % 2 ? "sm:ml-auto" : ""}`}>
                  <p className="font-mono text-sm tabular-nums">
                    <span className="sr-only">Quart {i + 1} : </span>
                    {w.from}{w.to && <> – {w.to}</>}
                  </p>
                  <h3 className="mt-1 text-xl font-bold uppercase">{w.dish}</h3>
                  {w.drink && <p className="mt-1"><span className="text-primary">Au verre :</span> {w.drink}</p>}
                  {w.note && <p className="mt-2 text-sm text-muted-foreground">{w.note}</p>}
                  {editing && <div className="mt-2"><ItemActions id={id} prop="watches" index={watches.indexOf(w)} /></div>}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="watches" blank={blank} addLabel="+ Ajouter un quart" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const QuartsConfig: ComponentConfig<QuartsProps> = {
  label: "Quarts de nuit",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    watches: {
      type: "array",
      label: "Watches (the night in bands)",
      arrayFields: {
        from: { type: "text", label: "From", contentEditable: true },
        to: { type: "text", label: "To", contentEditable: true },
        dish: { type: "text", label: "Dish", contentEditable: true },
        drink: { type: "text", label: "By the glass", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.dish || "Quart",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La nuit, par quarts",
    heading: "Du premier feu au dernier verre",
    intro: "",
    watches: [{ from: "18 h", to: "20 h", dish: "Croquettes de crevettes grises", drink: "Blonde de l'abbaye", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Quarts,
};
