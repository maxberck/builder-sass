import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// Roast profiles (Brûlerie de la Batte signature): bean temperature over minutes, one line per coffee, each with its
// own dash pattern (never colour alone), a tick at first crack and at the drop, and the same facts in a table.
export type Roast = { name: string; origin: string; points: string; crack: number; drop: number };
export type RoastCurveProps = { eyebrow: string; heading: string; intro: string; minutes: number; maxTemp: number; roasts: Roast[]; footnote: string; tone: Tone } & Editable;

/** "0:200, 1:95\n2:110" -> points (decimals with a dot); pairs that aren't two numbers are skipped. */
export const parsePoints = (text: unknown) =>
  (typeof text === "string" ? text : "")
    .split(/[,\n;]+/)
    .map((pair) => pair.split(":").map((n) => n.trim()))
    .filter((p) => p.length === 2 && p.every((n) => n !== "" && Number.isFinite(Number(n))) && Number(p[0]) >= 0)
    .map(([min, temp]) => ({ min: Number(min), temp: Number(temp) }));

const LINES = [
  { stroke: "text-primary", dash: undefined },
  { stroke: "text-foreground", dash: "6 4" },
  { stroke: "text-muted-foreground", dash: "1.5 3" },
];
const blankRoast: Roast = { name: "Nouveau café", origin: "", points: "0:200, 1:100, 5:160, 9:196, 11:210", crack: 9, drop: 11 };
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const mins = (m: number) => { const whole = Math.floor(m); const s = Math.round((m - whole) * 60); return s ? `${whole} min ${String(s).padStart(2, "0")}` : `${whole} min`; };

/** Temperature on a curve at minute `m` (linear between points). */
const tempAt = (pts: { min: number; temp: number }[], m: number) => {
  for (let i = 1; i < pts.length; i++) if (pts[i].min >= m) {
    const [a, b] = [pts[i - 1], pts[i]];
    return b.min === a.min ? b.temp : a.temp + ((b.temp - a.temp) * (m - a.min)) / (b.min - a.min);
  }
  return pts.at(-1)?.temp ?? 0;
};

export function RoastCurve({ eyebrow, heading, intro, minutes, maxTemp, roasts, footnote, tone, puck, id }: RoastCurveProps) {
  const t = TONES[tone] ?? TONES.default;
  const X = num(minutes) && minutes > 0 ? minutes : 14;
  const Y = num(maxTemp) && maxTemp > 0 ? maxTemp : 240;
  const x = (m: number) => Math.min(100, Math.max(0, (m / X) * 100));
  const y = (c: number) => 60 - Math.min(60, Math.max(0, (c / Y) * 60));
  const list = (roasts ?? []).filter((r) => r.name).slice(0, LINES.length).map((r) => ({ ...r, at: roasts?.indexOf(r) ?? -1, pts: parsePoints(r.points).sort((a, b) => a.min - b.min) }));
  const editing = puck?.isEditing && id;
  const drawn = list.filter((r) => r.pts.length >= 2);
  const tick = (r: (typeof list)[number], m: unknown, k: string, cls: string) =>
    num(m) && <line key={k} x1={x(m)} x2={x(m)} y1={y(tempAt(r.pts, m)) - 4} y2={y(tempAt(r.pts, m)) + 4} stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" className={cls} />;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className={`font-mono text-xs uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <div className="mx-auto mt-12 grid max-w-6xl gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          {drawn.length > 0 && (
            <figure className="rounded-[var(--radius)] border border-current/30 p-4 sm:p-6">
              <div className="grid grid-cols-[2.5rem_1fr] gap-2">
                <div aria-hidden className="flex flex-col justify-between py-1 text-right font-mono text-[0.7rem] tabular-nums">
                  <span>{`${Y}°`}</span><span>{`${Math.round(Y / 2)}°`}</span><span>0°</span>
                </div>
                <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden data-mark="" className="aspect-[5/3] w-full border-b border-l border-current/50">
                  {[15, 30, 45].map((g) => <line key={g} x1={0} x2={100} y1={g} y2={g} stroke="currentColor" strokeOpacity={0.12} vectorEffect="non-scaling-stroke" />)}
                  {drawn.map((r, i) => {
                    const line = LINES[list.indexOf(r)];
                    return (
                      <g key={i} className={line.stroke}>
                        <polyline points={r.pts.map((p) => `${x(p.min)},${y(p.temp)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={2.5} strokeDasharray={line.dash} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                        {tick(r, r.crack, "c", "")}
                        {tick(r, r.drop, "d", "")}
                      </g>
                    );
                  })}
                </svg>
                <span />
                <div aria-hidden className="flex justify-between font-mono text-[0.7rem] tabular-nums">
                  <span>0</span><span>{`${Math.round(X / 2)} min`}</span><span>{`${X} min`}</span>
                </div>
              </div>
              <figcaption className={`mt-3 text-xs ${t.muted}`}>Les traits courts marquent le premier crack puis la sortie du tambour.</figcaption>
            </figure>
          )}
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-current font-mono text-xs uppercase">
                <th scope="col" className="py-2 pr-2 font-normal">Café</th>
                <th scope="col" className="py-2 pr-2 font-normal">1er crack</th>
                <th scope="col" className="py-2 pr-2 font-normal">Sortie</th>
                <th scope="col" className="py-2 font-normal">Fin</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={i} className="border-b border-current/25 align-top">
                  <th scope="row" className="py-3 pr-2 font-normal">
                    <span className={`flex items-center gap-2 ${LINES[i].stroke}`}>
                      <svg aria-hidden viewBox="0 0 24 4" data-mark="" className="w-6 shrink-0"><line x1={0} x2={24} y1={2} y2={2} stroke="currentColor" strokeWidth={2.5} strokeDasharray={LINES[i].dash} /></svg>
                      <strong className="site-heading text-current">{r.name}</strong>
                    </span>
                    {r.origin && <span className={`mt-0.5 block text-xs ${t.muted}`}>{r.origin}</span>}
                    {editing && <ItemActions id={id} prop="roasts" index={r.at} />}
                  </th>
                  <td className="py-3 pr-2 font-mono tabular-nums">{num(r.crack) ? mins(r.crack) : "—"}</td>
                  <td className="py-3 pr-2 font-mono tabular-nums">{num(r.drop) ? mins(r.drop) : "—"}</td>
                  <td className="py-3 font-mono tabular-nums">{r.pts.length ? `${Math.round(r.pts.at(-1)!.temp)} °C` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && roasts.length < LINES.length && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="roasts" blank={blankRoast} addLabel="+ Ajouter un café" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const RoastCurveConfig: ComponentConfig<RoastCurveProps> = {
  label: "Courbes de torréfaction",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    minutes: { type: "number", label: "Axis end (minutes)", min: 1 },
    maxTemp: { type: "number", label: "Axis top (°C)", min: 1 },
    roasts: {
      type: "array",
      label: "Roasts (3 lines max)",
      arrayFields: {
        name: { type: "text", label: "Coffee", contentEditable: true },
        origin: { type: "text", label: "Origin / farm", contentEditable: true },
        points: { type: "textarea", label: "Curve: minute:°C pairs, comma separated (0:200, 1:95, 4:150…)" },
        crack: { type: "number", label: "First crack (minute, 8.5 = 8 min 30)", min: 0 },
        drop: { type: "number", label: "Drop (minute)", min: 0 },
      },
      defaultItemProps: blankRoast,
      getItemSummary: (item) => item.name || "Café",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Torréfaction",
    heading: "Les courbes de la semaine",
    intro: "",
    minutes: 14,
    maxTemp: 240,
    roasts: [{ name: "Éthiopie", origin: "", points: "0:200, 1:95, 4:150, 8:192, 10:205", crack: 8, drop: 10 }],
    footnote: "",
    tone: "default",
  },
  render: RoastCurve,
};
