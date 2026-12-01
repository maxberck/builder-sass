import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// The mezze table seen from above with numbered pins (Sumac signature). Pins sit on percentage coordinates
// inside a box inset by half a pin, so a pin at 0 % or 100 % stays whole; the legend repeats every dish as text.
export type SpreadPin = { x: number; y: number; name: string; note: string; price: string };
export type SpreadProps = { eyebrow: string; heading: string; intro: string; image: string; imageAlt: string; pins: SpreadPin[]; tone: Tone } & Editable;

/** Editor input -> 0..100 (non-numbers land in the centre). */
export const clampPct = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 50);

/** True when two pin centres are closer than `size` px on an image of `width` x `height` px (seed gate for 390 px phones). */
export function pinsOverlap(pins: Pick<SpreadPin, "x" | "y">[], width: number, height: number, size = 30): boolean {
  const pts = pins.map((p) => [(clampPct(p.x) / 100) * (width - size), (clampPct(p.y) / 100) * (height - size)]);
  return pts.some(([ax, ay], i) => pts.slice(i + 1).some(([bx, by]) => Math.hypot(ax - bx, ay - by) < size));
}

const blankPin: SpreadPin = { x: 50, y: 50, name: "Nouveau plat", note: "", price: "" };

export function Spread({ eyebrow, heading, intro, image, imageAlt, pins, tone, puck, id }: SpreadProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = pins.filter((p) => p.name);
  const editing = puck?.isEditing && id;
  // shortcut: anchors are spread-1..n, so two Spread blocks on one page share ids; use a per-block prefix if that ever happens.
  const anchor = (i: number) => `spread-${i + 1}`;
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      <div className={`mx-auto mt-10 grid max-w-6xl gap-10 ${image ? "lg:grid-cols-[1.5fr_1fr] lg:items-start" : ""}`}>
        {image && (
          <figure className="relative overflow-hidden rounded-[var(--radius)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
            <img src={image} alt={imageAlt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-[0.875rem]">
              {shown.map((p, i) => (
                <a
                  key={i}
                  href={`#${anchor(i)}`}
                  aria-label={typeof p.name === "string" ? `${i + 1}. ${p.name}` : undefined}
                  style={{ left: `${clampPct(p.x)}%`, top: `${clampPct(p.y)}%` }}
                  className="absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary font-mono text-xs font-bold text-primary-foreground ring-2 ring-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {i + 1}
                </a>
              ))}
            </div>
          </figure>
        )}
        {shown.length > 0 && (
          <ol className="divide-y divide-current/15 border-y border-current/15">
            {shown.map((p, i) => (
              <li key={i} id={anchor(i)} className="flex scroll-mt-24 gap-4 py-4 target:bg-muted">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-current/40 font-mono text-xs">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="site-heading min-w-0 text-lg break-words">{p.name}</h3>
                    {p.price && <span className="shrink-0 tabular-nums">{p.price}</span>}
                  </div>
                  {p.note && <p className={`mt-1 text-sm text-pretty ${t.muted}`}>{p.note}</p>}
                  {editing && <ItemActions id={id} prop="pins" index={pins.indexOf(p)} />}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="pins" blank={blankPin} addLabel="+ Ajouter un plat" /></div>}
    </section>
  );
}

const pct = (label: string) => ({ type: "number" as const, label, min: 0, max: 100, step: 1 });

export const SpreadConfig: ComponentConfig<SpreadProps> = {
  label: "Table vue de haut",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    image: { type: "text", label: "Overhead photo URL" },
    imageAlt: { type: "text", label: "Photo description (alt)" },
    pins: {
      type: "array",
      label: "Dishes on the photo (numbered pins)",
      arrayFields: {
        x: pct("Pin position from left (0–100 %)"),
        y: pct("Pin position from top (0–100 %)"),
        name: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blankPin,
      getItemSummary: (item) => item.name || "Plat",
    },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "",
    heading: "La table",
    intro: "",
    image: "",
    imageAlt: "",
    pins: [{ x: 30, y: 40, name: "Premier plat", note: "", price: "" }],
    tone: "default",
  },
  render: Spread,
};
