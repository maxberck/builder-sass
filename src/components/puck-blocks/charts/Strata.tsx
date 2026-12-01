import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// Praline cross-sections (Maison Ghislain signature): each praline drawn as a dome cut in half, its layers stacked
// top (shell) to bottom, heights proportional to their thickness in mm. The legend repeats every layer as text.
export type StrataLayer = { name: string; mm: number };
export type Praline = { name: string; price: string; note: string; layers: StrataLayer[] };
export type StrataProps = { eyebrow: string; heading: string; intro: string; pralines: Praline[]; footnote: string; tone: Tone } & Editable;

/** Layer heights in % of the dome; non-positive or non-numbers -> 0; all zero -> equal shares. */
export const strataShares = (layers: Pick<StrataLayer, "mm">[]) => {
  const mm = layers.map((l) => (typeof l.mm === "number" && l.mm > 0 ? l.mm : 0));
  const total = mm.reduce((a, b) => a + b, 0);
  return total ? mm.map((m) => (m / total) * 100) : mm.map(() => (mm.length ? 100 / mm.length : 0));
};

// Theme-token fills only, cycled from the shell down.
const blankPraline: Praline = { name: "Nouvelle praline", price: "", note: "", layers: [{ name: "Coque", mm: 1.5 }, { name: "Ganache", mm: 6 }] };
const FILLS = ["bg-foreground", "bg-primary", "bg-muted", "bg-card", "bg-muted-foreground"];
const mmText = (mm: number) => `${String(mm).replace(".", ",")} mm`;

export function Strata({ eyebrow, heading, intro, pralines, footnote, tone, puck, id }: StrataProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (pralines ?? []).filter((p) => p.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        <p aria-hidden className="mt-4 text-primary">— ✦ —</p>
        {intro && <p className={`mt-3 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-14 grid max-w-5xl gap-x-16 gap-y-12 lg:grid-cols-2">
          {list.map((p, i) => {
            const layers = (p.layers ?? []).filter((l) => l.name);
            const shares = strataShares(layers);
            return (
              <li key={i} className="grid grid-cols-[7rem_1fr] items-start gap-6 sm:grid-cols-[9rem_1fr]">
                <div aria-hidden data-ornament="shape" className="flex aspect-[3/2] w-full flex-col overflow-hidden rounded-t-full border-2 border-foreground">
                  {layers.map((l, j) => shares[j] > 0 && <span key={j} className={FILLS[j % FILLS.length]} style={{ height: `${shares[j]}%` }} />)}
                </div>
                <div className="min-w-0">
                  <h3 className="site-heading text-2xl">
                    <span className="text-sm tracking-[0.2em] uppercase">{`N° ${i + 1} · `}</span>{p.name}
                  </h3>
                  {p.price && <p className="mt-1 text-sm tabular-nums">{p.price}</p>}
                  {layers.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm">
                      {layers.map((l, j) => (
                        <li key={j} className="flex items-center gap-2">
                          <span aria-hidden className={`size-3 shrink-0 border border-foreground ${FILLS[j % FILLS.length]}`} />
                          <span className="min-w-0 flex-1">{l.name}</span>
                          {typeof l.mm === "number" && l.mm > 0 && <span className={`tabular-nums ${t.muted}`}>{mmText(l.mm)}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.note && <p className={`site-heading mt-3 italic ${t.muted}`}>{p.note}</p>}
                  {editing && <ItemActions id={id} prop="pralines" index={pralines.indexOf(p)} />}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto mt-6 max-w-5xl"><ItemActions id={id} prop="pralines" blank={blankPraline} addLabel="+ Ajouter une praline" /></div>}
      {footnote && <p className={`mx-auto mt-12 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const StrataConfig: ComponentConfig<StrataProps> = {
  label: "Coupes de pralinés",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    pralines: {
      type: "array",
      label: "Pralines (cross-sections)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        layers: {
          type: "array",
          label: "Layers, shell first",
          arrayFields: { name: { type: "text", label: "Layer" }, mm: { type: "number", label: "Thickness (mm)", min: 0 } },
          defaultItemProps: { name: "Ganache", mm: 4 },
          getItemSummary: (item) => item.name || "Couche",
        },
      },
      defaultItemProps: blankPraline,
      getItemSummary: (item) => item.name || "Praline",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "En coupe",
    heading: "Ce qu'il y a dedans",
    intro: "",
    pralines: [{ name: "Praliné noisette", price: "", note: "", layers: [{ name: "Coque noire", mm: 1.5 }, { name: "Praliné", mm: 8 }] }],
    footnote: "",
    tone: "default",
  },
  render: Strata,
};
