import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// A cave's wine list as its own object (Vermeil signature): region -> wine, producer, village, three price columns.
// Flat list tagged with a region (easy to edit in Puck), grouped in first-seen order like Menu.
export type Wine = { region: string; name: string; producer: string; village: string; vintage: string; glass: string; bottle: string; takeaway: string };
export type WineListProps = { eyebrow: string; heading: string; intro: string; wines: Wine[]; footnote: string; tone: Tone } & Editable;

const blankWine: Wine = { region: "", name: "Nouveau vin", producer: "", village: "", vintage: "", glass: "", bottle: "", takeaway: "" };
const COLS = "sm:grid-cols-[1fr_4.5rem_6.5rem_6rem]";
const PRICES = [["glass", "Verre"], ["bottle", "Bouteille"], ["takeaway", "À emporter"]] as const;

export function WineList({ eyebrow, heading, intro, wines, footnote, tone, puck, id }: WineListProps) {
  const t = TONES[tone] ?? TONES.default;
  const editing = puck?.isEditing && id;
  const regions: { title: string; wines: Wine[] }[] = [];
  for (const w of wines.filter((x) => x.name)) {
    const title = w.region.trim();
    (regions.find((r) => r.title === title) ?? regions[regions.push({ title, wines: [] }) - 1]).wines.push(w);
  }
  return (
    <section className={`px-6 py-20 sm:py-28 ${t.section}`}>
      <header className="mx-auto max-w-4xl">
        {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-5xl font-light text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-5 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {regions.length > 0 && (
        <div className="mx-auto mt-14 max-w-4xl space-y-14">
          {regions.map((r, ri) => (
            <div key={ri}>
              <h3 className="flex items-baseline justify-between gap-4 border-b border-current/50 pb-2 text-3xl italic sm:text-4xl">
                <span className="min-w-0 break-words">{r.title || "La cave"}</span>
                <span className={`font-mono text-xs not-italic tabular-nums ${t.muted}`}>{String(r.wines.length).padStart(2, "0")}</span>
              </h3>
              <div className={`hidden gap-x-4 pt-3 text-right text-xs tracking-[0.2em] uppercase sm:grid ${COLS} ${t.muted}`}>
                <span />
                {PRICES.map(([, label]) => <span key={label}>{label}</span>)}
              </div>
              <ul>
                {r.wines.map((w, i) => (
                  <li key={i} className={`grid grid-cols-1 gap-x-4 border-b border-current/15 py-4 ${COLS}`}>
                    <div className="min-w-0">
                      <p className="text-lg break-words">
                        <span className="font-medium">{w.name}</span>
                        {w.vintage && <span className="tabular-nums"> {w.vintage}</span>}
                      </p>
                      {(w.producer || w.village) && <p className={`text-sm ${t.muted}`}>{[w.producer, w.village].filter(Boolean).join(" · ")}</p>}
                      {editing && <ItemActions id={id} prop="wines" index={wines.indexOf(w)} />}
                    </div>
                    <dl className="mt-2 flex gap-5 text-sm sm:contents">
                      {PRICES.map(([k, label]) => (
                        <div key={k} className="sm:text-right">
                          <dt className={`text-xs sm:sr-only ${t.muted}`}>{label}</dt>
                          <dd className="tabular-nums sm:text-base">{w[k] || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
              </ul>
              {editing && <ItemActions id={id} prop="wines" blank={{ ...blankWine, region: r.title }} addLabel="+ Ajouter un vin" />}
            </div>
          ))}
        </div>
      )}
      {footnote && <p className={`mx-auto mt-10 max-w-4xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const WineListConfig: ComponentConfig<WineListProps> = {
  label: "Liste des vins",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    wines: {
      type: "array",
      label: "Wines (grouped by region)",
      arrayFields: {
        region: { type: "text", label: "Region" },
        name: { type: "text", label: "Wine / cuvée", contentEditable: true },
        producer: { type: "text", label: "Producer" },
        village: { type: "text", label: "Village" },
        vintage: { type: "text", label: "Vintage", contentEditable: true },
        glass: { type: "text", label: "Glass price", contentEditable: true },
        bottle: { type: "text", label: "Bottle price", contentEditable: true },
        takeaway: { type: "text", label: "Take-away price", contentEditable: true },
      },
      defaultItemProps: blankWine,
      getItemSummary: (item) => [item.region, item.name].filter(Boolean).join(" · ") || "Vin",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La cave",
    heading: "Les vins",
    intro: "",
    wines: [{ region: "Région", name: "Cuvée", producer: "Domaine", village: "Village", vintage: "2022", glass: "", bottle: "", takeaway: "" }],
    footnote: "",
    tone: "default",
  },
  render: WineList,
};
