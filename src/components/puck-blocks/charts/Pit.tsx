import type { CSSProperties } from "react";
import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// The pit board (La Fosse signature): each cut is a bar from the hour it went into the smoke to the hour it is ready,
// on one day axis from `start` to `end`. The times are also written out, so the bars are never the only carrier.
export type PitCut = { name: string; lit: number; ready: number; wood: string; price: string; status: string };
export type PitProps = { eyebrow: string; heading: string; intro: string; start: number; end: number; cuts: PitCut[]; footnote: string; tone: Tone } & Editable;

const blankCut: PitCut = { name: "Nouvelle pièce", lit: 6, ready: 12, wood: "", price: "", status: "" };
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Hour -> position on the day axis in %, clamped; non-numbers -> 0; a bad range falls back to 0-24 h. */
export const hourPct = (h: unknown, start: unknown, end: unknown) => {
  const [s, e] = num(start) && num(end) && end > start ? [start, end] : [0, 24];
  return num(h) ? Math.min(100, Math.max(0, ((h - s) / (e - s)) * 100)) : 0;
};

/** 11.5 -> "11 h 30", 5 -> "5 h". */
export const hhmm = (h: number) => {
  const hour = Math.floor(h);
  const min = Math.round((h - hour) * 60);
  return min ? `${hour} h ${String(min).padStart(2, "0")}` : `${hour} h`;
};

export function Pit({ eyebrow, heading, intro, start, end, cuts, footnote, tone, puck, id }: PitProps) {
  const t = TONES[tone] ?? TONES.default;
  const [s, e] = num(start) && num(end) && end > start ? [start, end] : [0, 24];
  const list = (cuts ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  const step = e - s > 12 ? 4 : 2;
  const ticks = Array.from({ length: Math.floor((e - s) / step) + 1 }, (_, i) => s + i * step);
  return (
    <section className={`px-4 py-20 sm:px-6 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className={`font-mono text-xs uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl uppercase text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <div className="mx-auto mt-12 max-w-6xl border-t-4 border-current">
          <div aria-hidden className="relative h-8 lg:ml-[16rem]">
            {ticks.map((h) => (
              <span key={h} className="absolute top-2 -translate-x-1/2 font-mono text-xs tabular-nums first:translate-x-0 last:-translate-x-full" style={{ left: `${hourPct(h, s, e)}%` }}>
                {hhmm(h)}
              </span>
            ))}
          </div>
          <ol>
            {list.map((c, i) => {
              const out = /épuis/i.test(c.status);
              const a = hourPct(c.lit, s, e);
              const style = { left: `${a}%`, width: `${Math.max(2, hourPct(c.ready, s, e) - a)}%` } as CSSProperties;
              return (
                <li key={i} className="grid gap-2 border-b border-current/30 py-4 lg:grid-cols-[15rem_1fr] lg:items-center lg:gap-4">
                  <div>
                    <p className={`site-heading text-xl uppercase ${out ? "line-through opacity-80" : ""}`}>{c.name}</p>
                    <p className={`font-mono text-xs ${t.muted}`}>{[c.wood, c.price].filter(Boolean).join(" · ")}</p>
                    {editing && <ItemActions id={id} prop="cuts" index={cuts.indexOf(c)} />}
                  </div>
                  <div>
                    <div className="relative h-7 bg-current/10">
                      <span aria-hidden className={`absolute inset-y-0 border-2 border-foreground ${out ? "bg-muted" : "bg-primary"}`} style={style} />
                    </div>
                    <p className="mt-1.5 font-mono text-xs">
                      {num(c.lit) && `Au fumoir ${hhmm(c.lit)}`}{num(c.ready) && ` → prêt ${hhmm(c.ready)}`}
                      {c.status && <strong className="ml-2 uppercase">{c.status}</strong>}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="cuts" blank={blankCut} addLabel="+ Ajouter une pièce" /></div>}
      {footnote && <p className={`mx-auto mt-6 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const PitConfig: ComponentConfig<PitProps> = {
  label: "Plan de fumage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    start: { type: "number", label: "Axis start (hour)", min: 0, max: 23 },
    end: { type: "number", label: "Axis end (hour)", min: 1, max: 24 },
    cuts: {
      type: "array",
      label: "Cuts (bar from smoke to ready)",
      arrayFields: {
        name: { type: "text", label: "Cut", contentEditable: true },
        lit: { type: "number", label: "Into the smoke (hour, 5.5 = 5 h 30)", min: 0, max: 24 },
        ready: { type: "number", label: "Ready (hour)", min: 0, max: 24 },
        wood: { type: "text", label: "Wood / weight" },
        price: { type: "text", label: "Price" },
        status: { type: "text", label: "Status (« épuisé » strikes it)" },
      },
      defaultItemProps: blankCut,
      getItemSummary: (item) => item.name || "Pièce",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La fosse",
    heading: "Ce qui fume aujourd'hui",
    intro: "",
    start: 4,
    end: 16,
    cuts: [{ name: "Poitrine de bœuf", lit: 5, ready: 11.5, wood: "chêne", price: "", status: "" }],
    footnote: "",
    tone: "default",
  },
  render: Pit,
};
