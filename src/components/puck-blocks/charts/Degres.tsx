import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The serving scale (Glacier Mosan signature, Soft Utility): every flavour placed on one thermometer line at the temperature
// it is served at (a sorbet sits colder than a cream gelato), with its base and sugar written beside it. Soft rounded tags
// on a measured axis at lg (one tick per degree), a sorted list with a position bar below lg. The axis is data, not
// decoration. Hover: warm preset.
export type Flavour = { name: string; base: string; temp: number; sugar: string; note: string; price: string };
export type DegresProps = { eyebrow: string; heading: string; intro: string; min: number; max: number; flavours: Flavour[]; footnote: string; tone: Tone } & Editable;

/** Safe scale bounds: min < max, else −18…−8 °C (the range a gelato counter serves at). */
export function scaleOf(min: unknown, max: unknown): [number, number] {
  const a = Number(min), b = Number(max);
  return Number.isFinite(a) && Number.isFinite(b) && a < b ? [a, b] : [-18, -8];
}
/** Position of a temperature on the scale, 0–100 %, clamped. */
export function tempPct(temp: unknown, min: number, max: number) {
  const n = Number(temp);
  if (!Number.isFinite(n) || !(max > min)) return 0;
  return Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100));
}
const deg = (n: unknown) => `${String(Number(n) || 0).replace(".", ",").replace("-", "−")} °C`;

const blank: Flavour = { name: "Nouveau parfum", base: "", temp: -12, sugar: "", note: "", price: "" };

export function Degres({ eyebrow, heading, intro, min, max, flavours, footnote, tone, puck, id }: DegresProps) {
  const t = TONES[tone] ?? TONES.default;
  const [lo, hi] = scaleOf(min, max);
  const list = (flavours ?? []).filter((f) => f.name).slice().sort((a, b) => (Number(a.temp) || 0) - (Number(b.temp) || 0));
  const ticks = Array.from({ length: Math.min(41, Math.round(hi - lo) + 1) }, (_, i) => lo + i);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-medium tracking-[0.15em] text-primary uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl leading-tight font-bold tracking-tight text-balance lowercase sm:text-5xl">{glue(heading, Infinity)}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <>
            {/* lg: one axis, flavours alternating above / below their degree. */}
            <div className="relative mt-16 hidden h-80 lg:block" aria-hidden>
              <div className="absolute inset-x-0 top-1/2 h-0.5 rounded-full bg-foreground/70" />
              {ticks.map((d) => (
                <span key={d} className="absolute top-1/2 -translate-x-1/2" style={{ left: `${tempPct(d, lo, hi)}%` }}>
                  <span className={`block w-px bg-foreground/60 ${d % 2 === 0 ? "h-3" : "h-1.5"}`} />
                  {d % 2 === 0 && <span className="mt-1 block font-mono text-[0.65rem] tabular-nums">{String(d).replace("-", "−")}</span>}
                </span>
              ))}
              {list.map((f, i) => {
                const up = i % 2 === 0;
                const pct = tempPct(f.temp, lo, hi);
                return (
                  <div key={i} className={`absolute flex w-36 flex-col items-center ${up ? "bottom-1/2 pb-2" : "top-1/2 pt-8"}`} style={{ left: `clamp(4.5rem, ${pct}%, calc(100% - 4.5rem))`, transform: "translateX(-50%)" }}>
                    {!up && <span className="mb-1 h-6 w-px bg-ring" />}
                    <span className="motion-card rounded-[var(--radius)] bg-card px-3 py-2 text-center text-sm leading-tight text-card-foreground">
                      <span className="block font-semibold">{f.name}</span>
                      <span className="font-mono text-xs tabular-nums">{deg(f.temp)}</span>
                    </span>
                    {up && <span className="mt-1 h-6 w-px bg-ring" />}
                  </div>
                );
              })}
            </div>
            <ol className="mt-10 divide-y divide-border border-y border-border lg:mt-6">
              {list.map((f, i) => (
                <li key={i} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:items-center">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold">{f.name}</h3>
                    <p className={`text-sm ${t.muted}`}>
                      {f.base}
                      {f.base && f.sugar && " · "}
                      {f.sugar && <>sucre {f.sugar}</>}
                    </p>
                  </div>
                  <div className="lg:hidden">
                    <div className="relative h-2 rounded-full bg-muted" role="img" aria-label={`Servi à ${deg(f.temp)}`}>
                      <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${tempPct(f.temp, lo, hi)}%` }} />
                    </div>
                    <p className="mt-1 font-mono text-xs tabular-nums" aria-hidden>{deg(f.temp)}</p>
                  </div>
                  <p className={`hidden text-sm text-pretty lg:block ${t.muted}`}><span className="sr-only">Servi à {deg(f.temp)}. </span>{f.note}</p>
                  {f.note && <p className={`text-sm text-pretty lg:hidden ${t.muted}`}>{f.note}</p>}
                  {f.price && <p className="font-semibold tabular-nums sm:text-right">{f.price}</p>}
                  {editing && <ItemActions id={id} prop="flavours" index={flavours.indexOf(f)} />}
                </li>
              ))}
            </ol>
          </>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="flavours" blank={blank} addLabel="+ Ajouter un parfum" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const DegresConfig: ComponentConfig<DegresProps> = {
  label: "Échelle de températures",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    min: { type: "number", label: "Scale from (°C)" },
    max: { type: "number", label: "Scale to (°C)" },
    flavours: {
      type: "array",
      label: "Flavours (placed by serving temperature)",
      arrayFields: {
        name: { type: "text", label: "Flavour", contentEditable: true },
        base: { type: "text", label: "Base", contentEditable: true },
        temp: { type: "number", label: "Served at (°C)" },
        sugar: { type: "text", label: "Sugar", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Parfum",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La vitrine",
    heading: "servi à la bonne température",
    intro: "",
    min: -18,
    max: -8,
    flavours: [{ name: "Fior di latte", base: "lait entier", temp: -12, sugar: "18 %", note: "", price: "3,20 €" }],
    footnote: "",
    tone: "default",
  },
  render: Degres,
};
