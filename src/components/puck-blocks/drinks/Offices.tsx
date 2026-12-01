import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The arcade (Ogive signature): the night cut into canonical offices (Vêpres, Complies, Matines), each a column under a
// pointed arch with its time on the keystone and its drinks marked ¶. `current` (1-based, 0 = none) flags the office being
// served, read out « en cours ». Three columns side by side at lg, stacked below. Hover: dramatic preset (motion-card).
export type OfficeDrink = { name: string; spirit: string; price: string };
export type Office = { name: string; time: string; note: string; drinks: OfficeDrink[] };
export type OfficesProps = { eyebrow: string; heading: string; intro: string; offices: Office[]; current: number; footnote: string; tone: Tone } & Editable;

/** 0-based index of the office flagged « en cours », or -1. */
export const currentOffice = (current: unknown, n: number) => {
  const i = Math.round(Number(current)) - 1;
  return Number.isFinite(i) && i >= 0 && i < n ? i : -1;
};

const blankOffice: Office = { name: "Nouvel office", time: "", note: "", drinks: [] };
// Pointed (equilateral-ish) arch: two curves meeting at the keystone.
const ARCH = "M1 99V52C1 28 22 9 50 1c28 8 49 27 49 51v47";

export function Offices({ eyebrow, heading, intro, offices, current, footnote, tone, puck, id }: OfficesProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (offices ?? []).filter((o) => o.name);
  const now = currentOffice(current, list.length);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow && <p className="text-sm tracking-[0.3em] text-primary uppercase [font-variant:small-caps]">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-14 grid max-w-6xl gap-10 lg:grid-cols-3 lg:gap-6">
          {list.map((o, i) => (
            <li key={i} className="motion-card relative">
              <div className="relative">
                <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" data-ornament="" className="block h-24 w-full text-primary sm:h-28">
                  <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </svg>
                <p className="site-heading absolute inset-x-0 top-10 text-center text-2xl text-primary sm:top-12">{o.time}</p>
              </div>
              <div className="-mt-px border-x border-b border-primary px-6 pb-6">
                <h3 className="text-center text-3xl">{o.name}</h3>
                {i === now && <p className="mt-1 text-center text-xs tracking-[0.2em] text-primary uppercase">en cours</p>}
                {o.note && <p className={`mt-2 text-center text-sm italic ${t.muted}`}>{o.note}</p>}
                {(o.drinks ?? []).length > 0 && (
                  <ul className="mt-5 space-y-2">
                    {o.drinks.filter((d) => d.name).map((d, k) => (
                      <li key={k} className="grid grid-cols-[auto_1fr_auto] gap-x-2 border-b border-primary/20 pb-2">
                        <span aria-hidden className="text-primary">¶</span>
                        <span><span className="font-semibold">{d.name}</span> <span className={`block text-sm ${t.muted}`}>{d.spirit}</span></span>
                        <span className="tabular-nums">{d.price}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {editing && <ItemActions id={id} prop="offices" index={offices.indexOf(o)} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="offices" blank={blankOffice} addLabel="+ Ajouter un office" /></div>}
      {footnote && <p className={`mx-auto mt-10 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const OfficesConfig: ComponentConfig<OfficesProps> = {
  label: "Offices de la nuit",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    offices: {
      type: "array",
      label: "Offices (parts of the night)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        time: { type: "text", label: "Time", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        drinks: {
          type: "array",
          label: "Drinks",
          arrayFields: {
            name: { type: "text", label: "Drink" },
            spirit: { type: "text", label: "What's in it" },
            price: { type: "text", label: "Price" },
          },
          getItemSummary: (item) => item.name || "Verre",
        },
      },
      defaultItemProps: blankOffice,
      getItemSummary: (item) => item.name || "Office",
    },
    current: { type: "number", label: "Office being served (1 = first, 0 = none)", min: 0 },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "La nuit",
    heading: "Trois offices",
    intro: "",
    offices: [{ name: "Vêpres", time: "18 h", note: "", drinks: [{ name: "Rosace", spirit: "Genièvre, Lillet, rose", price: "13 €" }] }],
    current: 0,
    footnote: "",
    tone: "default",
  },
  render: Offices,
};
