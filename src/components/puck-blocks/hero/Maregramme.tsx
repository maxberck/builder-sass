import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The day's tide as the opening (Marégraphe de Roscoff, Ulm School): the name flush left, then one full-bleed curve of predicted
// water height over 0–24 h, drawn from the day's high and low waters by cosine interpolation (the tide-table method). Each
// extreme is a beacon dot with its time and height written out (`data-mark`: the curve plots the numbers it prints). Under it, a
// ribbon of live readings (`.site-ticker`, static and wrapped under reduced motion, paused on hover). Times and heights are
// matched and parsed, so they are edited in the sidebar, never inline.
export type Extreme = { time: string; height: number };
export type MaregrammeProps = {
  badge: string;
  heading: string;
  subheading: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  caption: string;
  extremes: Extreme[];
  unit: string;
  ticker: { text: string }[];
  tone: Tone;
} & Editable;

/** "06:28", "6h28", "06.28" -> 6.4667 h; anything else, or past 24:00 -> null. */
export const tideHour = (v: unknown) => {
  const m = typeof v === "string" ? /^\s*(\d{1,2})\s*[:hH.]\s*(\d{2})\s*$/.exec(v) : null;
  if (!m) return null;
  const [h, min] = [Number(m[1]), Number(m[2])];
  return min < 60 && h * 60 + min <= 1440 ? h + min / 60 : null;
};
export type TidePoint = { h: number; m: number; time: string };
/** Valid extremes (time parsed, height a finite number), sorted by hour. */
export const tidePoints = (rows: Extreme[] | undefined): TidePoint[] =>
  (rows ?? [])
    .flatMap((r) => {
      const h = tideHour(r.time);
      const m = typeof r.height === "number" ? r.height : Number(r.height);
      return h !== null && Number.isFinite(m) ? [{ h, m, time: String(r.time).trim() }] : [];
    })
    .sort((a, b) => a.h - b.h);
/** Height at hour x: cosine between successive extremes; past either end, the next half-cycle mirrors the previous one. */
export function tideAt(pts: TidePoint[], x: number) {
  if (pts.length < 2) return pts[0]?.m ?? 0;
  const [f, s, l, p] = [pts[0], pts[1], pts.at(-1)!, pts.at(-2)!];
  const ext = [{ h: f.h - (s.h - f.h), m: s.m }, ...pts, { h: l.h + (l.h - p.h), m: p.m }];
  for (let i = 1; i < ext.length; i++) if (x <= ext[i].h) {
    const [a, b] = [ext[i - 1], ext[i]];
    const k = b.h === a.h ? 1 : Math.min(1, Math.max(0, (x - a.h) / (b.h - a.h)));
    return a.m + ((b.m - a.m) * (1 - Math.cos(Math.PI * k))) / 2;
  }
  return ext.at(-1)!.m;
}
// Chart box in % of the band: the zero datum sits at 80 %, the scale top at 18 % (room for the labels above and below).
const TOP = 18;
const DATUM = 80;
export const scaleTop = (pts: TidePoint[]) => Math.max(1, Math.ceil(Math.max(0, ...pts.map((p) => p.m))));
export const yOf = (m: number, max: number) => DATUM - (Math.min(max, Math.max(0, m)) / max) * (DATUM - TOP);
/** SVG path over a 240 x 100 box (0.1 h per step), and the same line closed down to the datum. */
export function tidePath(pts: TidePoint[]) {
  if (pts.length < 2) return { line: "", area: "" };
  const max = scaleTop(pts);
  const line = Array.from({ length: 241 }, (_, i) => `${i ? "L" : "M"}${i},${yOf(tideAt(pts, i / 10), max).toFixed(2)}`).join(" ");
  return { line, area: `${line} L240,${DATUM} L0,${DATUM} Z` };
}
/** High or low water: above or below its neighbours' mean. */
const isHigh = (pts: TidePoint[], i: number) => {
  const n = [pts[i - 1], pts[i + 1]].filter(Boolean);
  return pts[i].m >= n.reduce((s, p) => s + p.m, 0) / n.length;
};
const metres = (m: number, unit: string) => `${m.toFixed(2).replace(".", ",")} ${unit || "m"}`;
const blank: Extreme = { time: "12:00", height: 5 };

export function Maregramme(props: MaregrammeProps) {
  const { badge, heading, subheading, primaryLabel, primaryHref, secondaryLabel, secondaryHref, caption, unit, tone, puck, id } = props;
  const t = TONES[tone] ?? TONES.default;
  const pts = tidePoints(props.extremes);
  const { line, area } = tidePath(pts);
  const max = scaleTop(pts);
  const tick = (props.ticker ?? []).map((l) => l.text).filter(Boolean);
  const editing = puck?.isEditing && id;
  return (
    <section className={`overflow-hidden ${t.section}`}>
      <div className="px-6 pt-10 sm:px-10 sm:pt-14 lg:pt-16">
        {badge && <p className={`text-sm tabular-nums ${t.muted}`}>{badge}</p>}
        <h1 className="mt-3 max-w-[16ch] text-5xl leading-[0.95] font-bold tracking-[-0.03em] text-balance break-words sm:text-7xl lg:text-8xl">{glue(heading)}</h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,36rem)_auto] lg:items-end lg:gap-12">
          {subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{subheading}</p>}
          {(primaryLabel || secondaryLabel) && (
            <div className="flex flex-wrap gap-3">
              {primaryLabel && <a href={primaryHref} className="motion-cta inline-flex min-h-11 items-center rounded-[var(--radius)] bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/85">{primaryLabel}</a>}
              {secondaryLabel && <a href={secondaryHref} className="inline-flex min-h-11 items-center rounded-[var(--radius)] border border-current/40 px-6 py-3 font-semibold underline-offset-4 hover:underline">{secondaryLabel}</a>}
            </div>
          )}
        </div>
      </div>
      {line && (
        <figure className="mt-10 sm:mt-14">
          {caption && <figcaption className={`px-6 text-sm sm:px-10 ${t.muted}`}>{caption}</figcaption>}
          <div className="relative mt-3 h-64 border-y border-border sm:h-80 lg:h-[22rem]">
            <svg data-mark="" viewBox="0 0 240 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
              {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2="240" y1={yOf(max * f, max)} y2={yOf(max * f, max)} className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
              <line x1="0" x2="240" y1={DATUM} y2={DATUM} className="stroke-foreground" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <path d={area} className="fill-muted" />
              <path d={line} className="fill-none stroke-primary" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            </svg>
            <p className={`absolute right-6 text-xs tabular-nums sm:right-10 ${t.muted}`} style={{ top: `${DATUM + 2}%` }}>0 {unit || "m"}</p>
            <p className={`absolute right-6 text-xs tabular-nums sm:right-10 ${t.muted}`} style={{ top: `${yOf(max * 0.75, max) - 7}%` }}>{String(max * 0.75).replace(".", ",")} {unit || "m"}</p>
            <ol>
              {pts.map((p, i) => {
                const high = isHigh(pts, i);
                const x = (p.h / 24) * 100;
                const right = x > 60;
                return (
                  <li key={i} className="absolute" style={{ left: `${x}%`, top: `${yOf(p.m, max)}%` }}>
                    <span className="absolute -mt-1.5 -ml-1.5 block size-3 rounded-full bg-ring" aria-hidden />
                    <span className={`absolute w-max text-sm leading-tight tabular-nums ${right ? "right-2 text-right" : "left-2"} ${high ? "bottom-3" : "top-3"}`}>
                      <span className="block font-semibold"><span aria-hidden>{high ? "PM" : "BM"}</span><span className="sr-only">{high ? "Pleine mer" : "Basse mer"}</span> {p.time}</span>
                      <span className="block">{metres(p.m, unit)}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-hidden className={`relative mx-0 h-6 text-xs tabular-nums ${t.muted}`}>
            {[0, 6, 12, 18, 24].map((h) => (
              <span key={h} className={`absolute top-1 ${h === 24 ? "right-1" : ""}`} style={h === 24 ? undefined : { left: `calc(${(h / 24) * 100}% + 0.25rem)` }}>{`${String(h).padStart(2, "0")}:00`}</span>
            ))}
          </div>
        </figure>
      )}
      {editing && (
        <div className="flex flex-wrap gap-x-2 px-6 pb-2">
          {(props.extremes ?? []).map((e, i) => <ItemActions key={i} id={id} prop="extremes" index={i} removeLabel={`Supprimer ${e.time || i + 1}`} />)}
          <ItemActions id={id} prop="extremes" blank={blank} addLabel="+ Ajouter une pleine ou basse mer" />
        </div>
      )}
      {tick.length > 0 && (
        <div className="site-ticker mt-4 border-t-2 border-foreground py-3 text-sm font-semibold tabular-nums">
          <div className="site-ticker-track flex w-max">
            <ul className="site-ticker-run flex">
              {tick.map((s, i) => <li key={i} className="border-r border-border px-6 whitespace-nowrap">{s}</li>)}
            </ul>
            <ul aria-hidden="true" className="site-ticker-copy site-ticker-run flex">
              {tick.map((s, i) => <li key={i} className="border-r border-border px-6 whitespace-nowrap">{s}</li>)}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export const MaregrammeConfig: ComponentConfig<MaregrammeProps> = {
  label: "Courbe de marée",
  fields: {
    badge: { type: "text", label: "Date et lieu", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    subheading: { type: "textarea", label: "Subheading", contentEditable: true },
    primaryLabel: { type: "text", label: "Primary button label", contentEditable: true },
    primaryHref: { type: "text", label: "Primary button link" },
    secondaryLabel: { type: "text", label: "Secondary button label", contentEditable: true },
    secondaryHref: { type: "text", label: "Secondary button link" },
    caption: { type: "text", label: "Légende de la courbe", contentEditable: true },
    extremes: {
      type: "array",
      label: "Pleines et basses mers du jour",
      arrayFields: { time: { type: "text", label: "Heure (hh:mm)" }, height: { type: "number", label: "Hauteur" } },
      defaultItemProps: blank,
      getItemSummary: (item) => item.time || "Heure",
    },
    unit: { type: "text", label: "Unité" },
    ticker: {
      type: "array",
      label: "Bandeau de mesures (vide = masqué)",
      arrayFields: { text: { type: "text", label: "Mesure" } },
      getItemSummary: (item) => item.text || "Mesure",
    },
    tone: toneField,
  },
  defaultProps: {
    badge: "",
    heading: "La marée du jour",
    subheading: "",
    primaryLabel: "",
    primaryHref: "#",
    secondaryLabel: "",
    secondaryHref: "#",
    caption: "Hauteur d'eau prédite, au-dessus du zéro des cartes",
    extremes: [{ time: "00:41", height: 1.32 }, { time: "06:28", height: 8.46 }, { time: "12:58", height: 1.18 }, { time: "18:47", height: 8.52 }],
    unit: "m",
    ticker: [],
    tone: "default",
  },
  render: Maregramme,
};
