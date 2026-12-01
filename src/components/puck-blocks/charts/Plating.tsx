import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// The plating plan (Mine de Plomb signature): each course drawn from above as a pencil construction drawing.
// Components sit at an angle (clockwise from 12 o'clock) and a ring (0 = centre, 100 = rim); a dashed leader runs from each
// to a numbered tick on the rim. The numbered legend carries every fact as text; the drawing is decorative.
// Hover (calm preset + this block): the plate's leaders turn from pencil dashes to solid lines.
export type PlatePart = { label: string; angle: number; ring: number };
export type Plate = { course: string; name: string; note: string; price: string; parts: PlatePart[] };
export type PlatingProps = { eyebrow: string; heading: string; intro: string; plates: Plate[]; footnote: string; tone: Tone } & Editable;

const blankPlate: Plate = { course: "", name: "Nouvelle assiette", note: "", price: "", parts: [{ label: "Élément", angle: 0, ring: 0 }] };
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
/** Point on a 200 x 200 plate: angle in degrees clockwise from 12 o'clock, ring 0-100 % of the well (radius 70), clamped. */
export function platePoint(angle: unknown, ring: unknown, radius = 70) {
  const a = ((num(angle, 0) % 360) + 360) % 360;
  const r = (Math.min(100, Math.max(0, num(ring, 0))) / 100) * radius;
  const rad = (a * Math.PI) / 180;
  return { x: +(100 + r * Math.sin(rad)).toFixed(2), y: +(100 - r * Math.cos(rad)).toFixed(2) };
}

export function Plating({ eyebrow, heading, intro, plates, footnote, tone, puck, id }: PlatingProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (plates ?? []).filter((p) => p.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="site-heading text-lg text-primary">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-14 max-w-6xl space-y-16">
          {list.map((plate, pi) => {
            const parts = (plate.parts ?? []).filter((x) => x.label);
            return (
              <li key={pi} className="group grid items-center gap-8 border-t border-dashed border-current/30 pt-10 lg:grid-cols-2 lg:gap-16">
                <svg aria-hidden viewBox="-12 -12 224 224" className={`mx-auto w-full max-w-sm text-current ${pi % 2 ? "lg:order-2" : ""}`}>
                  <g fill="none" stroke="currentColor">
                    <circle cx="100" cy="100" r="96" strokeWidth="1" />
                    <circle cx="100" cy="100" r="78" strokeWidth="0.75" strokeDasharray="1 3" />
                    <path d="M100 0v200M0 100h200" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.4" />
                  </g>
                  {parts.map((part, i) => {
                    const p = platePoint(part.angle, part.ring);
                    const rim = platePoint(part.angle, 100, 96);
                    const tag = platePoint(part.angle, 100, 106);
                    return (
                      <g key={i} className="text-primary">
                        <line x1={p.x} y1={p.y} x2={rim.x} y2={rim.y} stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2.5" className="group-hover:[stroke-dasharray:none]" />
                        <circle cx={p.x} cy={p.y} r="3.5" fill="currentColor" />
                        <text x={tag.x} y={tag.y} fontSize="10" textAnchor="middle" dominantBaseline="central" fill="currentColor" className="site-heading">{i + 1}</text>
                      </g>
                    );
                  })}
                </svg>
                <div>
                  {plate.course && <p className="site-heading text-primary">{plate.course}</p>}
                  <h3 className="mt-1 text-3xl text-balance">{plate.name}</h3>
                  {plate.note && <p className={`mt-3 max-w-md text-pretty ${t.muted}`}>{plate.note}</p>}
                  {parts.length > 0 && (
                    <ol className="mt-5 space-y-1.5">
                      {parts.map((part, i) => (
                        <li key={i} className="grid grid-cols-[1.75rem_1fr] items-baseline gap-2">
                          <span className="site-heading text-primary">{i + 1}</span>
                          <span>{part.label}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {plate.price && <p className="mt-4 tabular-nums">{plate.price}</p>}
                  {editing && <ItemActions id={id} prop="plates" index={plates.indexOf(plate)} />}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="plates" blank={blankPlate} addLabel="+ Ajouter une assiette" /></div>}
      {footnote && <p className={`mx-auto mt-12 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const PlatingConfig: ComponentConfig<PlatingProps> = {
  label: "Plan de dressage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    plates: {
      type: "array",
      label: "Plates (drawn from above)",
      arrayFields: {
        course: { type: "text", label: "Course (Premier service…)", contentEditable: true },
        name: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price / supplement", contentEditable: true },
        parts: {
          type: "array",
          label: "Components on the plate",
          arrayFields: {
            label: { type: "text", label: "Component" },
            angle: { type: "number", label: "Angle (0 = top, 90 = right)", min: 0, max: 359 },
            ring: { type: "number", label: "Distance from centre (0-100)", min: 0, max: 100 },
          },
          defaultItemProps: { label: "Élément", angle: 0, ring: 50 },
          getItemSummary: (item) => item.label || "Élément",
        },
      },
      defaultItemProps: blankPlate,
      getItemSummary: (item) => item.name || "Assiette",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le dessin avant l'assiette",
    heading: "Chaque service, vu d'en haut",
    intro: "",
    plates: [{ course: "Premier service", name: "Betterave, babeurre", note: "", price: "", parts: [{ label: "Betterave rôtie", angle: 0, ring: 0 }, { label: "Babeurre", angle: 120, ring: 60 }] }],
    footnote: "",
    tone: "default",
  },
  render: Plating,
};
