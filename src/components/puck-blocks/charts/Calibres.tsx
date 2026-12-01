import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The noodle gauges (Lamian de Forest signature, Type Specimen): the pulled widths shown the way a foundry specimen shows a
// typeface — one row per width, the name set in the display face on a size ladder (« corps 18 » up to « corps 72 »), a measured
// rule as thick as the noodle (the one mark: 1 mm = 3 px), the millimetres, the bowl it goes in. Hover: deco preset.
export type Gauge = { name: string; meaning: string; mm: number; bowl: string; note: string };
export type CalibresProps = { eyebrow: string; heading: string; intro: string; gauges: Gauge[]; price: string; footnote: string; tone: Tone } & Editable;

/** Specimen ladder: row i is set at corps 18, 24, 30, 36, 48, 60, 72 (then stays at 72). */
export const LADDER = [18, 24, 30, 36, 48, 60, 72] as const;
export const corps = (i: number) => LADDER[Math.min(LADDER.length - 1, Math.max(0, Math.floor(i)))];
/** Rule thickness in px for a width in mm (3 px per mm, 1–30 px). */
export const ruleOf = (mm: unknown) => {
  const n = Number(mm);
  return Number.isFinite(n) && n > 0 ? Math.min(30, Math.max(1, Math.round(n * 3))) : 1;
};
const mmText = (n: unknown) => `${String(Number(n) || 0).replace(".", ",")} mm`;

const blank: Gauge = { name: "Nouveau calibre", meaning: "", mm: 3, bowl: "", note: "" };

export function Calibres({ eyebrow, heading, intro, gauges, price, footnote, tone, puck, id }: CalibresProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (gauges ?? []).filter((g) => g.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="grid gap-4 border-b border-current pb-6 lg:grid-cols-[2fr_1fr] lg:items-end">
          <div>
            {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
            {heading && <h2 className="mt-3 text-4xl leading-none text-balance sm:text-6xl">{glue(heading, Infinity)}</h2>}
            {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
          </div>
          {price && <p className="text-sm lg:text-right">{price}</p>}
        </header>
        {list.length > 0 && (
          <ol>
            {list.map((g, i) => (
              <li key={i} className="motion-card grid gap-x-8 gap-y-2 border-b border-current/20 py-5 sm:grid-cols-[6rem_minmax(0,1fr)] lg:grid-cols-[6rem_minmax(0,1fr)_14rem] lg:items-center">
                <p className="font-mono text-xs tabular-nums">
                  <span className="block">corps {corps(i)}</span>
                  <span className={t.muted}>{mmText(g.mm)}</span>
                </p>
                <div className="min-w-0">
                  <h3 className="site-heading leading-[0.95]" style={{ fontSize: `clamp(1.5rem, ${(corps(i) / 16) * 0.75}rem + 1vw, ${corps(i) / 16}rem)` }}>{g.name}</h3>
                  {g.meaning && <p className={`mt-1 text-sm italic ${t.muted}`}>{g.meaning}</p>}
                  <div role="img" aria-label={`Épaisseur : ${mmText(g.mm)}`} className="mt-3 w-full max-w-md rounded-full bg-primary" style={{ height: `${ruleOf(g.mm)}px` }} />
                </div>
                <div className="text-sm sm:col-start-2 lg:col-start-auto">
                  {g.bowl && <p className="font-semibold">{g.bowl}</p>}
                  {g.note && <p className={`mt-1 text-pretty ${t.muted}`}>{g.note}</p>}
                  {editing && <ItemActions id={id} prop="gauges" index={gauges.indexOf(g)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="gauges" blank={blank} addLabel="+ Ajouter un calibre" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const CalibresConfig: ComponentConfig<CalibresProps> = {
  label: "Calibres de nouilles",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    gauges: {
      type: "array",
      label: "Widths (thinnest first)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        meaning: { type: "text", label: "What the name means", contentEditable: true },
        mm: { type: "number", label: "Width (mm)", min: 0 },
        bowl: { type: "text", label: "Bowl it goes in", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Calibre",
    },
    price: { type: "text", label: "Price line", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Spécimen",
    heading: "Sept calibres",
    intro: "",
    gauges: [{ name: "Maoxi", meaning: "fin comme un cheveu", mm: 1, bowl: "Bouillon clair", note: "" }],
    price: "",
    footnote: "",
    tone: "default",
  },
  render: Calibres,
};
