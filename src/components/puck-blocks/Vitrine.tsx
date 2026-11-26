import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "./tones";
import { ItemActions, type Editable } from "./editing";

// Pâtisserie display case (Lierre signature): pastries stand on glass shelves (grouped by `shelf`, first-seen order),
// each with a price tag hanging under the shelf. A status containing « épuis » turns the tag into « Épuisé » and strikes the name.
export type VitrineItem = { shelf: string; name: string; price: string; note: string; image: string; status: string };
export type VitrineProps = { eyebrow: string; heading: string; intro: string; items: VitrineItem[]; footnote: string; tone: Tone } & Editable;

const blankPastry: VitrineItem = { shelf: "Ce matin", name: "Nouvelle pâtisserie", price: "", note: "", image: "", status: "" };
const soldOut = (s: string) => /épuis/i.test(s);

export function shelves(items: VitrineItem[]) {
  const map = new Map<string, VitrineItem[]>();
  for (const it of items) if (it.name) map.set(it.shelf, [...(map.get(it.shelf) ?? []), it]);
  return [...map];
}

export function Vitrine({ eyebrow, heading, intro, items, footnote, tone, puck, id }: VitrineProps) {
  const t = TONES[tone] ?? TONES.default;
  const groups = shelves(items ?? []);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-5xl text-center">
        {eyebrow && <p className="site-heading text-lg italic text-primary">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mx-auto mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {groups.length > 0 && (
        <div className="mx-auto mt-14 max-w-5xl space-y-32">
          {groups.map(([shelf, row], s) => (
            <div key={s}>
              {shelf && <h3 className="text-center text-xs tracking-[0.3em] uppercase">{shelf}</h3>}
              <ul className="mt-6 grid grid-cols-2 items-end gap-x-6 gap-y-28 px-2 pb-0 sm:grid-cols-3 sm:border-b-[6px] sm:border-primary/25 sm:shadow-[0_14px_16px_-14px_var(--foreground)] lg:flex lg:justify-center lg:gap-10">
                {row.map((it, i) => {
                  const out = soldOut(it.status);
                  return (
                    <li key={i} className="relative flex flex-col items-center border-b-[6px] border-primary/25 shadow-[0_14px_16px_-14px_var(--foreground)] sm:border-b-0 sm:shadow-none lg:w-40">
                      {it.image ? (
                        <div className={`motion-media aspect-square w-full max-w-36 overflow-hidden rounded-full border-4 border-card shadow-sm ${out ? "opacity-50 grayscale" : ""}`}>
                          {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                          <img src={it.image} alt={it.name} className="size-full object-cover" />
                        </div>
                      ) : (
                        <span aria-hidden className="block h-4" />
                      )}
                      {/* The tag hangs below the glass, on a thread. */}
                      <div className="absolute top-full flex flex-col items-center pt-[6px]">
                        <span aria-hidden className="block h-3 w-px bg-current/40" />
                        <p className={`motion-card w-max max-w-44 rounded-sm border border-current/25 bg-card px-3 py-1.5 text-center text-card-foreground shadow-sm ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
                          <span className={`site-heading block text-sm leading-tight ${out ? "line-through" : ""}`}>{it.name}</span>
                          <span className="block text-xs tabular-nums">{out ? "Épuisé" : it.price}</span>
                        </p>
                        {editing && <ItemActions id={id} prop="items" index={items.indexOf(it)} />}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {editing && <div className="mt-24 text-center"><ItemActions id={id} prop="items" blank={{ ...blankPastry, shelf }} addLabel="+ Ajouter une pâtisserie" /></div>}
              {row.some((it) => it.note) && (
                <p className={`mx-auto mt-24 max-w-3xl text-center text-sm ${t.muted}`}>
                  {row.filter((it) => it.note).map((it) => `${it.name} : ${it.note}`).join(" · ")}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {footnote && <p className={`mx-auto mt-24 max-w-3xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const VitrineConfig: ComponentConfig<VitrineProps> = {
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    items: {
      type: "array",
      label: "Pastries (grouped by shelf)",
      arrayFields: {
        shelf: { type: "text", label: "Shelf" },
        name: { type: "text", label: "Name" },
        price: { type: "text", label: "Price", contentEditable: true },
        note: { type: "text", label: "Note (shown under the shelf)" },
        image: { type: "text", label: "Image URL" },
        status: { type: "text", label: "Status (« Épuisé » turns the tag)" },
      },
      defaultItemProps: blankPastry,
      getItemSummary: (item) => [item.shelf, item.name].filter(Boolean).join(" · ") || "Pâtisserie",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "En vitrine",
    heading: "Ce matin",
    intro: "",
    items: [{ shelf: "Ce matin", name: "Éclair au café", price: "4,80 €", note: "", image: "", status: "" }],
    footnote: "",
    tone: "default",
  },
  render: Vitrine,
};
