import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The test strip (Atelier du Verre signature, Cyanotype): the wines by the glass placed on a photographic exposure strip —
// six steps from paper white to Prussian blue — by their days of skin contact (a white pressed straight off: 0 days; an amber
// wine left on its skins: months). Each wine is a numbered pin on the strip, written out in the legend with its grape, its
// days and its prices. Hover: dramatic preset (dim images light up, 1px lit ring).
export type Exposure = { name: string; producer: string; grape: string; days: number; glass: string; bottle: string };
export type PoseProps = { eyebrow: string; heading: string; intro: string; max: number; wines: Exposure[]; footnote: string; tone: Tone } & Editable;

/** Six exposure steps, paper to full blue (the strip, the opening's sheet and the footer reuse them). */
export const STEPS = ["bg-primary", "bg-primary/80", "bg-primary/55", "bg-primary/30", "bg-primary/15", "bg-card"] as const;
/** Days → % along the strip (0–100, clamped; max ≤ 0 or junk → 180 days). */
export function exposurePct(days: unknown, max: unknown): number {
  const m = typeof max === "number" && max > 0 ? max : 180;
  const d = typeof days === "number" && days > 0 ? days : 0;
  return Math.min(100, Math.round((d / m) * 1000) / 10);
}

const blank: Exposure = { name: "Nouveau vin", producer: "", grape: "", days: 0, glass: "", bottle: "" };

export function Pose({ eyebrow, heading, intro, max, wines, footnote, tone, puck, id }: PoseProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (wines ?? []).filter((w) => w.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl text-balance italic sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <>
            <div className="relative mt-14 pt-10" role="img" aria-label={`${list.length} vins placés sur une bande d'exposition selon leurs jours de macération (0 à ${typeof max === "number" && max > 0 ? max : 180} jours)`}>
              <div aria-hidden className="grid h-14 grid-cols-6 border border-primary">
                {STEPS.map((s, k) => <span key={k} className={s} />)}
              </div>
              {list.map((w, i) => (
                <span key={i} aria-hidden className={`absolute top-0 grid size-7 -translate-x-1/2 place-items-center rounded-full border border-primary bg-background font-mono text-xs tabular-nums ${i % 2 ? "top-[4.75rem]" : ""}`} style={{ left: `clamp(14px, ${exposurePct(w.days, max)}%, calc(100% - 14px))` }}>
                  {i + 1}
                </span>
              ))}
              <div aria-hidden className="mt-9 flex justify-between text-xs tracking-[0.2em] uppercase opacity-80">
                <span>0 jour</span>
                <span>{typeof max === "number" && max > 0 ? max : 180} jours</span>
              </div>
            </div>
            <ol className="mt-10 grid gap-x-12 gap-y-6 lg:grid-cols-2">
              {list.map((w, i) => (
                <li key={i} className="motion-card grid grid-cols-[2rem_1fr] gap-3 border-t border-border pt-4">
                  <span className="font-mono text-sm tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-2xl">{w.name}</h3>
                    <p className={`text-sm ${t.muted}`}>{w.producer}{w.producer && w.grape && " · "}{w.grape}</p>
                    <p className="mt-1 text-sm"><span className="font-mono tabular-nums">{typeof w.days === "number" && w.days > 0 ? w.days : 0}</span> jours sur peaux</p>
                    <p className="mt-1 flex gap-4 text-sm tabular-nums">
                      {w.glass && <span>Verre {w.glass}</span>}
                      {w.bottle && <span>Bouteille {w.bottle}</span>}
                    </p>
                    {editing && <div className="mt-2"><ItemActions id={id} prop="wines" index={wines.indexOf(w)} /></div>}
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="wines" blank={blank} addLabel="+ Ajouter un vin" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const PoseConfig: ComponentConfig<PoseProps> = {
  label: "Bande d’exposition",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    max: { type: "number", label: "End of the strip (days)", min: 1 },
    wines: {
      type: "array",
      label: "Wines (placed by days on skins)",
      arrayFields: {
        name: { type: "text", label: "Wine", contentEditable: true },
        producer: { type: "text", label: "Producer", contentEditable: true },
        grape: { type: "text", label: "Grape", contentEditable: true },
        days: { type: "number", label: "Days on skins", min: 0 },
        glass: { type: "text", label: "Glass price", contentEditable: true },
        bottle: { type: "text", label: "Bottle price", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Vin",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au verre",
    heading: "Temps de pose",
    intro: "",
    max: 180,
    wines: [{ name: "Pinot gris sur peaux", producer: "Domaine de Huy", grape: "pinot gris", days: 21, glass: "8 €", bottle: "38 €" }],
    footnote: "",
    tone: "default",
  },
  render: Pose,
};
