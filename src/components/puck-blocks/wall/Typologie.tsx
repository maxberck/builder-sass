import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The typology (Champignonnière signature, Scanography): every mushroom grown in the cave photographed the same way, on the
// black bed, and laid out as a typology grid (Bernd & Hilla Becher) — equal square frames are the named treatment, numbered
// « Typ. 01 », each with a caption table: common name, Latin name, substrate, days to fruit, weight. Photos only, no drawn
// mushrooms. Hover: calm preset (the frame's hairline brightens).
export type Specimen = { name: string; latin: string; substrate: string; fruiting: string; weight: string; image: string; imageAlt: string };
export type TypologieProps = { eyebrow: string; heading: string; intro: string; specimens: Specimen[]; footnote: string; tone: Tone } & Editable;

/** « Typ. 01 » numbering. */
export const typNumber = (i: number) => `Typ. ${String(Math.max(0, Math.floor(i)) + 1).padStart(2, "0")}`;

const blank: Specimen = { name: "Nouvelle espèce", latin: "", substrate: "", fruiting: "", weight: "", image: "", imageAlt: "" };

export function Typologie({ eyebrow, heading, intro, specimens, footnote, tone, puck, id }: TypologieProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (specimens ?? []).filter((s) => s.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
            {heading && <h2 className="mt-3 text-5xl leading-[0.95] text-balance italic sm:text-7xl">{glue(heading, Infinity)}</h2>}
          </div>
          {intro && <p className={`max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
            {list.map((s, i) => (
              <li key={i} className="motion-card min-w-0">
                <div className="motion-media aspect-square overflow-hidden border border-current/20 bg-background">
                  {s.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                    <img src={s.image} alt={s.imageAlt} loading="lazy" className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center font-mono text-xs">{typNumber(i)}</span>
                  )}
                </div>
                <p className="mt-3 font-mono text-[0.7rem] tracking-[0.15em] uppercase">{typNumber(i)}</p>
                <h3 className="mt-1 text-xl leading-tight sm:text-2xl">{s.name}</h3>
                {s.latin && <p className={`text-sm italic ${t.muted}`}>{s.latin}</p>}
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-current/20 pt-2 text-xs sm:text-sm">
                  {s.substrate && <><dt className={t.muted}>substrat</dt><dd>{s.substrate}</dd></>}
                  {s.fruiting && <><dt className={t.muted}>pousse</dt><dd className="tabular-nums">{s.fruiting}</dd></>}
                  {s.weight && <><dt className={t.muted}>cueillette</dt><dd className="tabular-nums">{s.weight}</dd></>}
                </dl>
                {editing && <ItemActions id={id} prop="specimens" index={specimens.indexOf(s)} />}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="specimens" blank={blank} addLabel="+ Ajouter une espèce" /></div>}
        {footnote && <p className={`mt-10 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const TypologieConfig: ComponentConfig<TypologieProps> = {
  label: "Typologie photo",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    specimens: {
      type: "array",
      label: "Specimens (one photo each)",
      arrayFields: {
        name: { type: "text", label: "Common name", contentEditable: true },
        latin: { type: "text", label: "Latin name", contentEditable: true },
        substrate: { type: "text", label: "Substrate", contentEditable: true },
        fruiting: { type: "text", label: "Days to fruit", contentEditable: true },
        weight: { type: "text", label: "Harvest weight", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Description (alt)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Espèce",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Typologie",
    heading: "Ce qui pousse dans la cave",
    intro: "",
    specimens: [{ name: "Pleurote grise", latin: "Pleurotus ostreatus", substrate: "paille de froment", fruiting: "9 jours", weight: "220 g la grappe", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Typologie,
};
