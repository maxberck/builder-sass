import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The orchard plan (Pommeraie signature, Arts & Crafts): the house orchard drawn as a planting plan — rows of crowns, each tree
// numbered and lettered by what it becomes (C cidre, S sirop, T table, P poiré), so the letter carries the use as well as the
// colour; a numbered legend gives the variety and the harvest month. Hover: calm preset (hairline darkens).
export const USES = ["cidre", "sirop", "table", "poire"] as const;
export type Use = (typeof USES)[number];
export const fruitUse = (v: unknown): Use => (USES.includes(v as Use) ? (v as Use) : "cidre");
const USE = { cidre: ["C", "fill-primary", "fill-primary-foreground"], sirop: ["S", "fill-ring", "fill-background"], table: ["T", "fill-muted", "fill-foreground"], poire: ["P", "fill-card", "fill-foreground"] } as const;
const LABEL: Record<Use, string> = { cidre: "Cidre", sirop: "Sirop", table: "Table", poire: "Poiré" };

export type OrchardTree = { variety: string; row: number; use: Use; harvest: string; note: string };
export type OrchardProps = { eyebrow: string; heading: string; intro: string; trees: OrchardTree[]; footnote: string; tone: Tone } & Editable;

/** Hand-printed leaf pattern (Morris-style band): alternating leaves in primary, berries in ring, on the muted ground. */
export const MORRIS =
  "bg-muted bg-[radial-gradient(ellipse_5px_11px_at_25%_50%,var(--primary)_92%,transparent),radial-gradient(ellipse_11px_5px_at_75%_25%,var(--primary)_92%,transparent),radial-gradient(circle_at_75%_78%,var(--ring)_3px,transparent_3.5px),radial-gradient(circle_at_10%_15%,var(--ring)_2.5px,transparent_3px)] bg-[length:36px_36px]";

/** Trees grouped by row (1–8, junk → 1), rows in ascending order, trees numbered in list order. */
export function plantRows(trees: OrchardTree[]): [number, (OrchardTree & { n: number })[]][] {
  const rows = new Map<number, (OrchardTree & { n: number })[]>();
  trees.forEach((t, i) => {
    const r = Math.max(1, Math.min(8, Math.round(Number(t.row) || 1)));
    rows.set(r, [...(rows.get(r) ?? []), { ...t, n: i + 1 }]);
  });
  return [...rows].sort((a, b) => a[0] - b[0]);
}

const blank: OrchardTree = { variety: "Nouvel arbre", row: 1, use: "cidre", harvest: "", note: "" };

export function Orchard({ eyebrow, heading, intro, trees, footnote, tone, puck, id }: OrchardProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (trees ?? []).filter((x) => x.variety);
  const editing = puck?.isEditing && id;
  const rows = plantRows(list);
  const used = USES.filter((u) => list.some((x) => fruitUse(x.use) === u));
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm italic">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
            <figure className="border-4 border-double border-current/40 bg-card p-4 text-card-foreground sm:p-6">
              <div className="space-y-4">
                {rows.map(([r, ts]) => (
                  <div key={r} className="flex items-center gap-3">
                    <span className="w-14 shrink-0 text-xs tracking-[0.2em] uppercase [font-variant:small-caps]">Rang {r}</span>
                    <svg viewBox={`0 0 ${Math.max(ts.length, 4) * 44} 44`} className="h-11 w-full" role="img" aria-label={`Rang ${r} : ${ts.map((x) => `${x.n}, ${typeof x.variety === "string" ? x.variety : ""}`).join(" ; ")}`}>
                      <line x1="0" y1="40" x2={Math.max(ts.length, 4) * 44} y2="40" className="stroke-current" strokeOpacity="0.35" strokeDasharray="2 4" />
                      {ts.map((x, k) => {
                        const [letter, fill, ink] = USE[fruitUse(x.use)];
                        return (
                          <g key={k} transform={`translate(${22 + k * 44} 20)`}>
                            <circle r="17" className={`${fill} stroke-current`} strokeWidth="1.5" />
                            <text y="-2" textAnchor="middle" className={`${ink} text-[10px] font-bold`}>{letter}</text>
                            <text y="10" textAnchor="middle" className={`${ink} font-mono text-[9px]`}>{x.n}</text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                ))}
              </div>
              <figcaption className="mt-5 flex flex-wrap gap-x-5 gap-y-1 border-t border-current/20 pt-3 text-sm">
                {used.map((u) => <span key={u}><strong>{USE[u][0]}</strong> {LABEL[u]}</span>)}
              </figcaption>
            </figure>
            <ol className="border-t border-current/30">
              {list.map((x, i) => (
                <li key={i} className="motion-card grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 border-b border-current/30 py-3">
                  <span className="font-mono text-sm tabular-nums">{i + 1}</span>
                  <div className="min-w-0">
                    <h3 className="site-heading text-xl">{x.variety}</h3>
                    {x.note && <p className={`text-sm text-pretty ${t.muted}`}>{x.note}</p>}
                    {editing && <ItemActions id={id} prop="trees" index={trees.indexOf(x)} />}
                  </div>
                  <p className="text-right text-sm">
                    <span className="block italic">{LABEL[fruitUse(x.use)]}</span>
                    {x.harvest && <span className={t.muted}>{x.harvest}</span>}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="trees" blank={blank} addLabel="+ Ajouter un arbre" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const OrchardConfig: ComponentConfig<OrchardProps> = {
  label: "Plan du verger",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    trees: {
      type: "array",
      label: "Trees (numbered in this order)",
      arrayFields: {
        variety: { type: "text", label: "Variety", contentEditable: true },
        row: { type: "number", label: "Row (1–8)", min: 1, max: 8 },
        use: { type: "select", label: "Becomes", options: USES.map((u) => ({ label: LABEL[u], value: u })) },
        harvest: { type: "text", label: "Harvest", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.variety || "Arbre",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le verger",
    heading: "Le plan",
    intro: "",
    trees: [{ variety: "Reinette de Blenheim", row: 1, use: "cidre", harvest: "octobre", note: "" }, { variety: "Cwastresse double", row: 2, use: "sirop", harvest: "septembre", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Orchard,
};
