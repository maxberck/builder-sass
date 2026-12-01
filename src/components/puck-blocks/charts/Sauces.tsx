import type { ComponentConfig } from "@measured/puck";
import { pickVariant, TONES, toneField, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// The sauce chart (Friterie Pirotte signature): round dabs with a Ben-Day dot texture and a 0-3 heat scale.
// Dab colors are theme token pairs only (each pair is contrast-checked by themes.test.ts), never free colors.
const SWATCHES = [
  ["primary", "Brand"],
  ["ink", "Ink"],
  ["muted", "Muted"],
  ["card", "Paper"],
] as const;
export type Swatch = (typeof SWATCHES)[number][0];
const SWATCH_CLASS: Record<Swatch, string> = {
  primary: "bg-primary text-primary-foreground",
  ink: "bg-foreground text-background",
  // Border keeps the dab visible when the section itself is tone "muted".
  muted: "bg-muted text-foreground border-2 border-foreground/25",
  card: "bg-card text-card-foreground border border-border",
};
export const sauceSwatch = (v: unknown): Swatch => pickVariant(v, SWATCHES.map((s) => s[0]));
const heatOf = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.min(3, Math.max(0, Math.round(n))) : 0);

export type SaucesProps = {
  eyebrow: string;
  heading: string;
  intro: string;
  sauces: { name: string; base: string; heat: number; swatch: string; note: string }[];
  footnote: string;
  tone: Tone;
} & Editable;

const blankSauce = { name: "Nouvelle sauce", base: "", heat: 0, swatch: "primary", note: "" };

export function Sauces({ eyebrow, heading, intro, sauces, footnote, tone, puck, id }: SaucesProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = sauces.filter((s) => s.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-5xl text-center">
        {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mx-auto mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {shown.length > 0 && (
        <ul className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((s, i) => {
            const heat = heatOf(s.heat);
            return (
              <li key={i} className="text-center">
                <div className={`motion-card relative mx-auto grid aspect-square w-full max-w-[11rem] place-items-center overflow-hidden rounded-full p-4 ${SWATCH_CLASS[sauceSwatch(s.swatch)]}`}>
                  <span aria-hidden data-ornament="" className="absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1.5px,transparent_1.7px)] [background-size:10px_10px]" />
                  <h3 className="site-heading relative text-lg leading-tight break-words sm:text-2xl">{s.name}</h3>
                </div>
                {s.base && <p className={`mt-3 text-sm ${t.muted}`}>{s.base}</p>}
                <p className="mt-2 flex justify-center gap-1.5">
                  <span className="sr-only">Piquant : {heat}/3</span>
                  {[0, 1, 2].map((d) => (
                    <span key={d} aria-hidden className={`size-2.5 rounded-full border border-current ${d < heat ? "bg-current" : ""}`} />
                  ))}
                </p>
                {s.note && <p className={`mx-auto mt-2 max-w-[14rem] text-sm text-pretty ${t.muted}`}>{s.note}</p>}
                {editing && <ItemActions id={id} prop="sauces" index={sauces.indexOf(s)} />}
              </li>
            );
          })}
        </ul>
      )}
      {editing && <div className="mx-auto mt-6 max-w-5xl text-center"><ItemActions id={id} prop="sauces" blank={blankSauce} addLabel="+ Ajouter une sauce" /></div>}
      {footnote && <p className={`mx-auto mt-12 max-w-2xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const SaucesConfig: ComponentConfig<SaucesProps> = {
  label: "Nuancier de sauces",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    sauces: {
      type: "array",
      label: "Sauces",
      arrayFields: {
        name: { type: "text", label: "Sauce", contentEditable: true },
        base: { type: "text", label: "Base (what's in it)", contentEditable: true },
        heat: { type: "number", label: "Heat (0–3)", min: 0, max: 3, step: 1 },
        swatch: { type: "select", label: "Dab color (theme)", options: variantOptions(SWATCHES) },
        note: { type: "textarea", label: "Note", contentEditable: true },
      },
      defaultItemProps: blankSauce,
      getItemSummary: (item) => item.name || "Sauce",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "",
    heading: "Les sauces",
    intro: "",
    sauces: [{ name: "Sauce maison", base: "", heat: 1, swatch: "primary", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Sauces,
};
