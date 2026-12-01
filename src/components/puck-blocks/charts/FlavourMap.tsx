import type { ComponentConfig } from "@measured/puck";
import { clampPct } from "@/components/puck-blocks/editorial/Spread";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// Today's flavours on two axes (Pistil signature): x = `xLow` → `xHigh`, y = `yLow` (bottom) → `yHigh` (top), on a
// pointillist field. Points use Spread's inset box (a point at 0 or 100 stays whole) and link to a numbered legend.
export type Flavour = { name: string; x: number; y: number; note: string; status: string };
export type FlavourMapProps = { eyebrow: string; heading: string; intro: string; xLow: string; xHigh: string; yLow: string; yHigh: string; flavours: Flavour[]; footnote: string; tone: Tone } & Editable;

const blankFlavour: Flavour = { name: "Nouveau parfum", x: 50, y: 50, note: "", status: "" };

export function FlavourMap({ eyebrow, heading, intro, xLow, xHigh, yLow, yHigh, flavours, footnote, tone, puck, id }: FlavourMapProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (flavours ?? []).filter((f) => f.name);
  const editing = puck?.isEditing && id;
  // shortcut: anchors are parfum-1..n, so two FlavourMaps on one page share ids; prefix per block if that ever happens.
  const anchor = (i: number) => `parfum-${i + 1}`;
  const out = (f: Flavour) => /épuis/i.test(f.status);
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="inline-block rounded-full bg-muted px-4 py-1 text-sm font-medium text-foreground">{eyebrow}</p>}
        {heading && <h2 className="mt-4 text-4xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <div className="mx-auto mt-12 grid max-w-6xl gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <figure className="text-xs font-medium">
            <p className="text-center">{yHigh}</p>
            <div data-ornament="shape" className="relative mt-2 aspect-square w-full rounded-[var(--radius)] bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_16%,transparent)_1.5px,transparent_2px)] bg-[length:10px_10px]">
              <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-current/40" />
              <span aria-hidden className="absolute inset-y-0 left-1/2 border-l border-dashed border-current/40" />
              <div className="absolute inset-[14px]">
                {list.map((f, i) => (
                  <a key={i} href={`#${anchor(i)}`} aria-label={typeof f.name === "string" ? f.name : undefined}
                    className={`motion-card absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-bold outline-offset-4 ring-2 ring-primary/40 ring-offset-2 ring-offset-background ${out(f) ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"}`}
                    style={{ left: `${clampPct(f.x)}%`, top: `${100 - clampPct(f.y)}%` }}>
                    {i + 1}
                  </a>
                ))}
              </div>
            </div>
            <div className="mt-2 flex justify-between gap-4"><span>← {xLow}</span><span className="text-right">{xHigh} →</span></div>
            <p className="mt-1 text-center">{yLow}</p>
          </figure>
          <ol className="divide-y divide-current/15">
            {list.map((f, i) => (
              <li key={i} id={anchor(i)} className="grid scroll-mt-24 grid-cols-[2rem_1fr] gap-3 py-3">
                <span className="site-heading text-xl text-primary tabular-nums">{i + 1}</span>
                <span>
                  <strong className={`site-heading text-lg font-normal ${out(f) ? "line-through opacity-80" : ""}`}>{f.name}</strong>
                  {f.status && <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">{f.status}</span>}
                  {f.note && <span className={`block text-sm ${t.muted}`}>{f.note}</span>}
                  {editing && <ItemActions id={id} prop="flavours" index={flavours.indexOf(f)} />}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="flavours" blank={blankFlavour} addLabel="+ Ajouter un parfum" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const FlavourMapConfig: ComponentConfig<FlavourMapProps> = {
  label: "Plan des parfums",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    xLow: { type: "text", label: "Horizontal axis, left", contentEditable: true },
    xHigh: { type: "text", label: "Horizontal axis, right", contentEditable: true },
    yLow: { type: "text", label: "Vertical axis, bottom", contentEditable: true },
    yHigh: { type: "text", label: "Vertical axis, top", contentEditable: true },
    flavours: {
      type: "array",
      label: "Flavours (placed on the two axes)",
      arrayFields: {
        name: { type: "text", label: "Flavour", contentEditable: true },
        x: { type: "number", label: "Left → right (0-100)", min: 0, max: 100 },
        y: { type: "number", label: "Bottom → top (0-100)", min: 0, max: 100 },
        note: { type: "text", label: "Note", contentEditable: true },
        status: { type: "text", label: "Status (« épuisé » strikes it)" },
      },
      defaultItemProps: blankFlavour,
      getItemSummary: (item) => item.name || "Parfum",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Aujourd'hui",
    heading: "La carte des parfums",
    intro: "",
    xLow: "acidulé",
    xHigh: "crémeux",
    yLow: "doux",
    yHigh: "intense",
    flavours: [{ name: "Pistache", x: 75, y: 70, note: "", status: "" }],
    footnote: "",
    tone: "default",
  },
  render: FlavourMap,
};
