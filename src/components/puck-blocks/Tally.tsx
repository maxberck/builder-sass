import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The tally wall (Bombe signature, Graffiti #29): what is left on the grill tonight, counted the way a wall is counted — sprayed
// tally marks in groups of five (four strokes + the slash), stencil name and price beside them. `left` = 0 strikes the name and
// stencils « Fini ». The count is written out for screen readers. Hover: dramatic preset (the row lights up).
export type TallyRow = { name: string; note: string; price: string; left: number; of: number };
export type TallyProps = { eyebrow: string; heading: string; intro: string; rows: TallyRow[]; footnote: string; tone: Tone } & Editable;

const MAX = 60;
/** Groups of five for `n` marks (clamped 0–60, junk → 0): 12 → [5, 5, 2]. */
export function tallyGroups(n: unknown): number[] {
  const v = Math.max(0, Math.min(MAX, Math.round(Number(n) || 0)));
  return Array.from({ length: Math.ceil(v / 5) }, (_, i) => Math.min(5, v - i * 5));
}

/** One sprayed group: up to four uprights, the fifth mark slashes across them. Stroke = currentColor. */
export function TallyGroup({ n, className = "h-9 w-11" }: { n: number; className?: string }) {
  return (
    <svg aria-hidden data-ornament="" viewBox="0 0 44 36" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        {Array.from({ length: Math.min(4, n) }, (_, i) => <path key={i} d={`M${7 + i * 9} ${4 + (i % 2)}v${27 - (i % 2) * 2}`} />)}
        {n === 5 && <path d="M2 28 42 7" />}
      </g>
    </svg>
  );
}

/** Paint drips under a sprayed word (decorative, fixed lengths so server and client agree). */
export function Drips({ className = "text-primary" }: { className?: string }) {
  return (
    <span aria-hidden data-ornament="" className={`flex h-8 gap-[7%] pl-[4%] ${className}`}>
      {[60, 100, 35, 80, 20, 70].map((h, i) => <span key={i} className="w-1.5 rounded-b-full bg-current" style={{ height: `${h}%` }} />)}
    </span>
  );
}

const blankRow: TallyRow = { name: "Nouvelle brochette", note: "", price: "", left: 10, of: 10 };

export function Tally({ eyebrow, heading, intro, rows, footnote, tone, puck, id }: TallyProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (rows ?? []).filter((r) => r.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <header>
          {eyebrow && <p className="font-mono text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          <Drips />
          {intro && <p className={`mt-6 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ul className="border-t-2 border-current/30">
            {list.map((r, i) => {
              const left = tallyGroups(r.left).reduce((a, b) => a + b, 0);
              const of = Math.max(left, tallyGroups(r.of).reduce((a, b) => a + b, 0));
              return (
                <li key={i} className="motion-card grid gap-x-6 gap-y-3 border-b-2 border-current/30 py-5 sm:grid-cols-[minmax(0,14rem)_1fr_auto] sm:items-center">
                  <div className="min-w-0">
                    <h3 className={`font-mono text-lg font-bold tracking-[0.15em] uppercase ${left ? "" : "line-through opacity-60"}`}>{r.name}</h3>
                    {r.note && <p className={`text-sm text-pretty ${t.muted}`}>{r.note}</p>}
                  </div>
                  <div className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 text-primary">
                    {left ? tallyGroups(left).map((n, g) => <TallyGroup key={g} n={n} />) : <span className="border-2 border-current px-2 font-mono text-sm font-bold tracking-[0.3em] uppercase">Fini</span>}
                    <span className="tally-count sr-only">{left ? `Reste ${left} sur ${of} ce soir` : "Plus rien ce soir"}</span>
                  </div>
                  <p className="site-heading text-2xl tabular-nums sm:text-right">{r.price}</p>
                  {editing && <div className="sm:col-span-3"><ItemActions id={id} prop="rows" index={rows.indexOf(r)} /></div>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="rows" blank={blankRow} addLabel="+ Ajouter une ligne" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const TallyConfig: ComponentConfig<TallyProps> = {
  label: "Comptage du soir",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    rows: {
      type: "array",
      label: "Rows (what is left tonight)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        left: { type: "number", label: "Left tonight (0–60)", min: 0, max: MAX },
        of: { type: "number", label: "Made tonight (0–60)", min: 0, max: MAX },
      },
      defaultItemProps: blankRow,
      getItemSummary: (item) => item.name || "Ligne",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Ce soir",
    heading: "Ce qui reste",
    intro: "",
    rows: [{ name: "Adana", note: "", price: "9 €", left: 12, of: 40 }, { name: "Köfte", note: "", price: "8 €", left: 0, of: 30 }],
    footnote: "",
    tone: "default",
  },
  render: Tally,
};
