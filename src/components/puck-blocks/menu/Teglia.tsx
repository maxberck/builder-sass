import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The trays (Teglia signature): each Roman pizza drawn as its rectangular tray, cut into `cut` slices on two rows;
// the first `left` slices are still on the counter (filled in red / yellow / blue by tray), the sold ones hatched.
// The legend writes the count out ("reste 5 parts sur 12"); the tray drawing is decorative.
export type Tray = { name: string; toppings: string; price: string; cut: number; left: number };
export type TegliaProps = { eyebrow: string; heading: string; intro: string; trays: Tray[]; footnote: string; tone: Tone } & Editable;

const blankTray: Tray = { name: "Nouvelle plaque", toppings: "", price: "", cut: 12, left: 12 };
const FILLS = ["bg-primary", "bg-muted", "bg-ring"];
const int = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : fallback);
/** Slices per tray clamped to 1-24 (default 12); slices left clamped to 0-cut (default: all). */
export function trayCells(cut: unknown, left: unknown) {
  const c = Math.min(24, Math.max(1, int(cut, 12)));
  return { cut: c, left: Math.min(c, Math.max(0, int(left, c))) };
}

export function Teglia({ eyebrow, heading, intro, trays, footnote, tone, puck, id }: TegliaProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (trays ?? []).filter((x) => x.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl border-b-2 border-current pb-6">
        {eyebrow && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl font-bold uppercase text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ul className="mx-auto max-w-6xl">
          {list.map((tray, i) => {
            const { cut, left } = trayCells(tray.cut, tray.left);
            return (
              <li key={i} className="grid items-center gap-6 border-b-2 border-current py-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
                <div aria-hidden className="grid grid-rows-2 gap-1 border-2 border-current bg-background p-1.5" style={{ gridTemplateColumns: `repeat(${Math.ceil(cut / 2)}, minmax(0, 1fr))` }}>
                  {Array.from({ length: cut }, (_, k) => (
                    <span key={k} data-slice={k < left ? "left" : "sold"} className={`aspect-[4/3] ${k < left ? FILLS[i % 3] : "bg-[repeating-linear-gradient(45deg,currentColor_0_1px,transparent_1px_6px)] opacity-30"}`} />
                  ))}
                </div>
                <div>
                  <h3 className="text-2xl font-bold uppercase">{tray.name}</h3>
                  {tray.toppings && <p className={`mt-1 text-pretty ${t.muted}`}>{tray.toppings}</p>}
                  <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
                    {tray.price && <span>{tray.price}</span>}
                    <span>{left === 0 ? "plaque vendue" : `reste ${left} part${left > 1 ? "s" : ""} sur ${cut}`}</span>
                  </p>
                  {editing && <ItemActions id={id} prop="trays" index={trays.indexOf(tray)} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="trays" blank={blankTray} addLabel="+ Ajouter une plaque" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const TegliaConfig: ComponentConfig<TegliaProps> = {
  label: "Plaques à la part",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    trays: {
      type: "array",
      label: "Trays on the counter",
      arrayFields: {
        name: { type: "text", label: "Pizza", contentEditable: true },
        toppings: { type: "textarea", label: "Toppings", contentEditable: true },
        price: { type: "text", label: "Price (per 100 g)", contentEditable: true },
        cut: { type: "number", label: "Slices in the tray (1-24)", min: 1, max: 24 },
        left: { type: "number", label: "Slices left", min: 0, max: 24 },
      },
      defaultItemProps: blankTray,
      getItemSummary: (item) => item.name || "Plaque",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Sur le comptoir",
    heading: "Les plaques du moment",
    intro: "",
    trays: [{ name: "Rossa", toppings: "tomate, origan, huile d'olive", price: "", cut: 12, left: 8 }],
    footnote: "",
    tone: "default",
  },
  render: Teglia,
};
