import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The stopwatch (Velocità signature, Futurism): every drink at the bar timed in seconds, drawn as one arc on a stopwatch face,
// longest outside, each arc with its own dash pattern (never colour alone) and its number at the arc's end; a legend carries
// the text. Futurism celebrates speed: the counter is judged on the clock. Hover: brutal preset (ink press on the legend row).
export type Drink = { name: string; seconds: number; note: string; price: string };
export type CronometroProps = { eyebrow: string; heading: string; intro: string; lap: number; drinks: Drink[]; footnote: string; tone: Tone } & Editable;

/** Slanted speed lines in the current colour (hero, footer, form headers). */
export const SPEED = "bg-[repeating-linear-gradient(-24deg,transparent_0_18px,currentColor_18px_20px)]";
const DASHES = [undefined, "10 4", "3 4", "14 4 3 4", "1 5", "6 6"];
const MAX = 6;

/** Share of the lap (clamped 0–1, junk → 0). `lap` defaults to 60 s when missing or ≤ 0. */
export function lapShare(seconds: unknown, lap: unknown): number {
  const l = Number(lap) > 0 ? Number(lap) : 60;
  return Math.max(0, Math.min(1, (Number(seconds) || 0) / l));
}

/** SVG arc from 12 o'clock, clockwise, around (100,100). A full lap is drawn as two half arcs. */
export function arcPath(r: number, share: number): string {
  if (share <= 0) return "";
  const a = Math.min(share, 0.9999) * 2 * Math.PI;
  const [x, y] = [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
  return `M100 ${100 - r}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
}

const blank: Drink = { name: "Nouvelle boisson", seconds: 30, note: "", price: "" };

export function Cronometro({ eyebrow, heading, intro, lap, drinks, footnote, tone, puck, id }: CronometroProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (drinks ?? []).filter((d) => d.name).slice(0, MAX);
  const editing = puck?.isEditing && id;
  const l = Number(lap) > 0 ? Number(lap) : 60;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          {eyebrow && <p className="text-sm font-semibold tracking-[0.25em] text-primary uppercase italic">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl leading-none font-extrabold text-balance uppercase italic sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-5 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
          {list.length > 0 && (
            <ol className="mt-8 border-t-2 border-current">
              {list.map((d, i) => (
                <li key={i} className="motion-card grid grid-cols-[2rem_1fr_auto] items-baseline gap-3 border-b border-current/30 py-3">
                  <span className="font-mono text-sm text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <h3 className="font-bold uppercase italic">{d.name}</h3>
                    {d.note && <p className={`text-sm text-pretty ${t.muted}`}>{d.note}</p>}
                    {editing && <ItemActions id={id} prop="drinks" index={drinks.indexOf(d)} />}
                  </div>
                  <p className="text-right tabular-nums">
                    <span className="font-mono">{Math.round(Number(d.seconds) || 0)} s</span>
                    {d.price && <span className="block font-semibold">{d.price}</span>}
                  </p>
                </li>
              ))}
            </ol>
          )}
          {/* The dial holds 6 arcs: past that, an added drink would never show, so the add button gives way to a note. */}
          {editing && (list.length < MAX ? <div className="mt-4"><ItemActions id={id} prop="drinks" blank={blank} addLabel="+ Ajouter une boisson" /></div> : <p className="mt-4 text-sm" data-editor-control>Six boissons au maximum sur le cadran : supprimez-en une pour en ajouter.</p>)}
          {footnote && <p className={`mt-6 text-sm ${t.muted}`}>{footnote}</p>}
        </div>
        {list.length > 0 && (
          <figure className="mx-auto w-full max-w-sm">
            <svg viewBox="0 0 200 214" role="img" aria-label={`Chronomètre : ${list.length} boissons sur un tour de ${l} secondes`} className="w-full">
              <rect x="90" y="0" width="20" height="12" className="fill-current" />
              <g transform="translate(0 14)">
                <circle cx="100" cy="100" r="98" className="fill-card stroke-current" strokeWidth="3" />
                {Array.from({ length: 60 }, (_, k) => {
                  const a = (k / 60) * 2 * Math.PI;
                  const r1 = k % 5 ? 92 : 87;
                  return <line key={k} x1={100 + 96 * Math.sin(a)} y1={100 - 96 * Math.cos(a)} x2={100 + r1 * Math.sin(a)} y2={100 - r1 * Math.cos(a)} className="stroke-current" strokeWidth={k % 5 ? 0.8 : 2} />;
                })}
                {list.map((d, i) => {
                  const r = 78 - i * 12;
                  const s = lapShare(d.seconds, l);
                  const a = s * 2 * Math.PI;
                  return (
                    <g key={i}>
                      <circle cx="100" cy="100" r={r} fill="none" className="stroke-current" strokeOpacity="0.12" strokeWidth="7" />
                      <path d={arcPath(r, s)} fill="none" className="stroke-primary" strokeWidth="7" strokeDasharray={DASHES[i]} />
                      {s > 0 && <text x={100 + r * Math.sin(a)} y={100 - r * Math.cos(a) + 3} textAnchor="middle" className="fill-current font-mono text-[8px] font-bold">{i + 1}</text>}
                    </g>
                  );
                })}
                <circle cx="100" cy="100" r="4" className="fill-current" />
              </g>
            </svg>
            <figcaption className={`mt-2 text-center font-mono text-xs ${t.muted}`}>Un tour = {l} s</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

export const CronometroConfig: ComponentConfig<CronometroProps> = {
  label: "Chronomètre",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    lap: { type: "number", label: "One lap of the dial (seconds)", min: 10, max: 600 },
    drinks: {
      type: "array",
      label: "Drinks (max 6, longest first reads best)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        seconds: { type: "number", label: "Seconds at the bar", min: 0, max: 600 },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Boisson",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au comptoir",
    heading: "Le chrono",
    intro: "",
    lap: 60,
    drinks: [{ name: "Ristretto", seconds: 22, note: "", price: "1,80 €" }, { name: "Cappuccino", seconds: 45, note: "", price: "2,80 €" }],
    footnote: "",
    tone: "default",
  },
  render: Cronometro,
};
