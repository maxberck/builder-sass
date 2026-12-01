import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { EARS, type EarShape, Ear } from "@/components/puck-blocks/surfaces/herbier";

// The herbarium (Carnet de Mouture signature, Botanical illustration): each flour as a specimen sheet — the grain drawn as a
export type Grain = { common: string; latin: string; field: string; harvest: string; grind: string; bread: string; ear: EarShape };
export type HerbierProps = { eyebrow: string; heading: string; intro: string; grains: Grain[]; footnote: string; tone: Tone } & Editable;

/** Unknown / junk shape → froment (the sheet still draws a plate). */
export const earOf = (v: unknown): EarShape => (EARS as readonly unknown[]).includes(v) ? (v as EarShape) : "froment";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const blank: Grain = { common: "Nouvelle farine", latin: "", field: "", harvest: "", grind: "", bread: "", ear: "froment" };

export function Herbier({ eyebrow, heading, intro, grains, footnote, tone, puck, id }: HerbierProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (grains ?? []).filter((g) => g.common);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-5xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="italic">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 space-y-10">
            {list.map((g, i) => (
              <li key={i} className={`motion-card grid gap-6 rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground sm:grid-cols-[10rem_1fr] sm:p-10 ${i % 2 ? "lg:grid-cols-[1fr_12rem] lg:[&>figure]:order-2" : "lg:grid-cols-[12rem_1fr]"}`}>
                <figure className="relative mx-auto w-28 text-primary sm:w-full">
                  <Ear shape={earOf(g.ear)} className="mx-auto h-48 w-auto sm:h-60" />
                  <figcaption className="mt-2 text-center text-xs tracking-[0.2em] text-muted-foreground uppercase">Pl. {ROMAN[i] ?? i + 1}</figcaption>
                </figure>
                <div>
                  <h3 className="text-3xl">{g.common}</h3>
                  {g.latin && <p className="mt-1 text-lg text-muted-foreground italic">{g.latin}</p>}
                  {/* The herbarium label: ruled fields, as pinned to the bottom of a specimen sheet. */}
                  <dl className="mt-6 max-w-md border border-current/40 text-sm">
                    {([["Champ", g.field], ["Récolte", g.harvest], ["Mouture", g.grind], ["Pain", g.bread]] as const).map(([label, value]) =>
                      value ? (
                        <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] border-b border-current/20 last:border-0">
                          <dt className="border-r border-current/20 px-3 py-1.5 text-xs tracking-[0.15em] uppercase">{label}</dt>
                          <dd className="px-3 py-1.5">{value}</dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                  {editing && <div className="mt-3"><ItemActions id={id} prop="grains" index={grains.indexOf(g)} /></div>}
                </div>
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="grains" blank={blank} addLabel="+ Ajouter une farine" /></div>}
        {footnote && <p className={`mt-8 text-sm italic ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const HerbierConfig: ComponentConfig<HerbierProps> = {
  label: "Planches d’herbier",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    grains: {
      type: "array",
      label: "Grains (specimen sheets)",
      arrayFields: {
        common: { type: "text", label: "Name", contentEditable: true },
        latin: { type: "text", label: "Latin name", contentEditable: true },
        field: { type: "text", label: "Field / farmer", contentEditable: true },
        harvest: { type: "text", label: "Harvest", contentEditable: true },
        grind: { type: "text", label: "Grind (T80…)", contentEditable: true },
        bread: { type: "text", label: "Bread", contentEditable: true },
        ear: { type: "select", label: "Drawing", options: EARS.map((v) => ({ label: v, value: v })) },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.common || "Farine",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le carnet",
    heading: "Les grains du moulin",
    intro: "",
    grains: [{ common: "Froment", latin: "Triticum aestivum", field: "Lonzée, chez Michel", harvest: "Juillet 2026", grind: "T80, meule de pierre", bread: "Le pain du moulin", ear: "froment" }],
    footnote: "",
    tone: "default",
  },
  render: Herbier,
};
