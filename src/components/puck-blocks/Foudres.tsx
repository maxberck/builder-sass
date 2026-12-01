import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, glue, toneField, type Tone } from "./tones";

// The casks (Lambic café signature, Colour Field): every foudre in the cellar as one horizontal field of flat colour, stacked
// like a Rothko canvas — the band's height grows with the cask's volume, its colour is the beer's (straw, cream, kriek, night,
// all verified token pairs), and the type sits straight on the field: number, beer, age, next tapping. No shapes, no edges
// drawn: only fields and type. Hover: dramatic preset.
export type Cask = { number: string; beer: string; age: string; hl: number; tapping: string; field: string };
export type FoudresProps = { eyebrow: string; heading: string; intro: string; casks: Cask[]; footnote: string; tone: Tone } & Editable;

const FIELDS = {
  paille: "bg-primary text-primary-foreground",
  creme: "bg-foreground text-background",
  griotte: "bg-card text-card-foreground",
  nuit: "bg-muted text-foreground",
} as const;
export const FIELD_NAMES = Object.keys(FIELDS) as (keyof typeof FIELDS)[];
/** Field colour of a cask; unknown → paille. */
export const fieldOf = (f: unknown): keyof typeof FIELDS => (FIELD_NAMES.includes(f as keyof typeof FIELDS) ? (f as keyof typeof FIELDS) : "paille");
/** Band height in rem: 6 rem plus 0.12 rem per hectolitre, capped at 16 (a 44 hl foudre ≈ 11 rem). */
export const bandRem = (hl: unknown) => {
  const n = Number(hl);
  return Number.isFinite(n) && n > 0 ? Math.min(16, 6 + n * 0.12) : 6;
};
/** The field classes, for the opening, footer and form of the same site. */
export const FIELD_CLASSES = FIELDS;

const blank: Cask = { number: "Foudre 0", beer: "Nouveau lambic", age: "", hl: 20, tapping: "", field: "paille" };

export function Foudres({ eyebrow, heading, intro, casks, footnote, tone, puck, id }: FoudresProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (casks ?? []).filter((c) => c.beer);
  const editing = puck?.isEditing && id;
  return (
    <section className={`py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl px-6">
        {eyebrow && <p className="text-sm tracking-[0.25em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 max-w-3xl text-4xl leading-[1.02] text-balance sm:text-6xl">{glue(heading, Infinity)}</h2>}
        {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-12 max-w-6xl space-y-2 px-3 sm:px-6">
          {list.map((c, i) => (
            <li key={i} className={`motion-card grid content-center gap-4 px-6 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:px-10 ${FIELDS[fieldOf(c.field)]}`} style={{ minHeight: `${bandRem(c.hl)}rem` }}>
              <p className="site-heading text-3xl leading-none sm:text-5xl">{c.number}</p>
              <div className="min-w-0">
                <h3 className="text-xl leading-snug font-semibold sm:text-2xl">{c.beer}</h3>
                <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums">
                  {c.age && <div className="flex gap-2"><dt className="opacity-80">âge</dt><dd>{c.age}</dd></div>}
                  {Number(c.hl) > 0 && <div className="flex gap-2"><dt className="opacity-80">volume</dt><dd>{c.hl} hl</dd></div>}
                  {c.tapping && <div className="flex gap-2"><dt className="opacity-80">mise en perce</dt><dd>{c.tapping}</dd></div>}
                </dl>
                {editing && <ItemActions id={id} prop="casks" index={casks.indexOf(c)} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="mx-auto max-w-6xl px-6">
        {editing && <div className="mt-4"><ItemActions id={id} prop="casks" blank={blank} addLabel="+ Ajouter un foudre" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const FoudresConfig: ComponentConfig<FoudresProps> = {
  label: "Foudres en aplats",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    casks: {
      type: "array",
      label: "Casks (one colour field each)",
      arrayFields: {
        number: { type: "text", label: "Cask", contentEditable: true },
        beer: { type: "text", label: "Beer inside", contentEditable: true },
        age: { type: "text", label: "Age", contentEditable: true },
        hl: { type: "number", label: "Volume (hl)", min: 0 },
        tapping: { type: "text", label: "Next tapping", contentEditable: true },
        field: { type: "select", label: "Field colour", options: [{ label: "Paille", value: "paille" }, { label: "Crème", value: "creme" }, { label: "Griotte", value: "griotte" }, { label: "Nuit", value: "nuit" }] },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.number || "Foudre",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La cave",
    heading: "Les foudres",
    intro: "",
    casks: [{ number: "Foudre 3", beer: "Lambic de deux ans", age: "26 mois", hl: 44, tapping: "mars", field: "paille" }],
    footnote: "",
    tone: "default",
  },
  render: Foudres,
};
