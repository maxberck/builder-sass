import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The fermentation log (Fermenterie signature, Micrographics): every jar on the shelf as one cell of a small-multiples
// table (Tufte) — jar code, what is in it, salt or sugar (brine), the day it started, a pH sparkline drawn from the real readings and a
// days-elapsed bar against its target. Cells share hairlines (gap-px on the border colour), the small multiple is the named
// treatment, and every mark has its numbers written next to it. Hover: warm preset.
export type Jar = { code: string; name: string; brine: string; started: string; days: number; target: number; readings: string; note: string };
export type BocauxProps = { eyebrow: string; heading: string; intro: string; jars: Jar[]; footnote: string; tone: Tone } & Editable;

/** "0:5.8, 3:4,9, 7:4.1" → [{ day, ph }], sorted by day; junk pairs and pH outside 0–14 are skipped. */
export function phPoints(readings: unknown): { day: number; ph: number }[] {
  if (typeof readings !== "string") return [];
  return readings
    .split(/[;,]\s+|;/)
    .map((pair) => pair.split(":").map((v) => Number(v.trim().replace(",", "."))))
    .filter(([d, p]) => Number.isFinite(d) && Number.isFinite(p) && d >= 0 && p >= 0 && p <= 14)
    .map(([day, ph]) => ({ day, ph }))
    .sort((a, b) => a.day - b.day);
}
/** Share of the target reached, 0–100. */
export const dayShare = (days: unknown, target: unknown) => {
  const d = Number(days), t = Number(target);
  return Number.isFinite(d) && Number.isFinite(t) && t > 0 ? Math.min(100, Math.max(0, Math.round((d / t) * 100))) : 0;
};
const fmt = (n: number) => String(n).replace(".", ",");

function Spark({ points }: { points: { day: number; ph: number }[] }) {
  if (points.length < 2) return null;
  const last = points[points.length - 1].day || 1;
  // pH 3 (bottom) to 7 (top): the range a lacto-ferment travels.
  const xy = points.map((p) => `${((p.day / last) * 116 + 2).toFixed(1)},${(40 - ((Math.min(7, Math.max(3, p.ph)) - 3) / 4) * 36 - 2).toFixed(1)}`);
  return (
    <svg viewBox="0 0 120 40" data-mark="" className="h-10 w-full text-ring" aria-hidden>
      <line x1="0" x2="120" y1="38" y2="38" stroke="currentColor" strokeOpacity=".3" strokeWidth="1" />
      <polyline points={xy.join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={xy[xy.length - 1].split(",")[0]} cy={xy[xy.length - 1].split(",")[1]} r="2.5" fill="currentColor" />
    </svg>
  );
}

const blank: Jar = { code: "B-00", name: "Nouveau bocal", brine: "", started: "", days: 0, target: 14, readings: "", note: "" };

export function Bocaux({ eyebrow, heading, intro, jars, footnote, tone, puck, id }: BocauxProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (jars ?? []).filter((j) => j.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="font-mono text-xs tracking-[0.2em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-3xl leading-tight text-balance sm:text-5xl">{glue(heading, Infinity)}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {list.map((j, i) => {
              const pts = phPoints(j.readings);
              const share = dayShare(j.days, j.target);
              return (
                <li key={i} className="motion-card flex flex-col gap-3 bg-card p-5 text-card-foreground">
                  <div className="flex items-baseline justify-between gap-3 font-mono text-xs tabular-nums">
                    <span className="font-bold text-primary">{j.code}</span>
                    {j.started && <span>depuis le {j.started}</span>}
                  </div>
                  <h3 className="text-lg leading-snug font-semibold">{j.name}</h3>
                  {j.brine && <p className="font-mono text-xs">sel {j.brine}</p>}
                  {pts.length > 1 && (
                    <figure>
                      <Spark points={pts} />
                      <figcaption className="font-mono text-[0.7rem] text-muted-foreground tabular-nums">
                        pH {fmt(pts[0].ph)} → {fmt(pts[pts.length - 1].ph)} en {fmt(pts[pts.length - 1].day)} j
                      </figcaption>
                    </figure>
                  )}
                  <div className="mt-auto">
                    <div className="h-1.5 bg-muted" role="img" aria-label={`Jour ${Number(j.days) || 0} sur ${Number(j.target) || 0}`}>
                      <div className="h-full bg-primary" style={{ width: `${share}%` }} />
                    </div>
                    <p className="mt-1 font-mono text-xs tabular-nums" aria-hidden>j {Number(j.days) || 0} / {Number(j.target) || 0}</p>
                  </div>
                  {j.note && <p className="text-sm text-muted-foreground">{j.note}</p>}
                  {editing && <ItemActions id={id} prop="jars" index={jars.indexOf(j)} />}
                </li>
              );
            })}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="jars" blank={blank} addLabel="+ Ajouter un bocal" /></div>}
        {footnote && <p className={`mt-8 font-mono text-xs ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const BocauxConfig: ComponentConfig<BocauxProps> = {
  label: "Journal des bocaux",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    jars: {
      type: "array",
      label: "Jars (one cell each)",
      arrayFields: {
        code: { type: "text", label: "Jar code", contentEditable: true },
        name: { type: "text", label: "What is in it", contentEditable: true },
        brine: { type: "text", label: "Salt / sugar", contentEditable: true },
        started: { type: "text", label: "Started on", contentEditable: true },
        days: { type: "number", label: "Days so far", min: 0 },
        target: { type: "number", label: "Target days", min: 1 },
        readings: { type: "text", label: "pH readings (day:pH, …)" },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => `${item.code || ""} ${item.name || "Bocal"}`.trim(),
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Journal des bocaux",
    heading: "Sur l'étagère",
    intro: "",
    jars: [{ code: "B-01", name: "Chou blanc, carvi", brine: "2 %", started: "3.11", days: 10, target: 21, readings: "0:6.1, 3:4.8, 7:4.0, 10:3.7", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Bocaux,
};
