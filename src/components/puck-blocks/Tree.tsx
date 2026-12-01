import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The tree of life (Kogut signature, Folk Art / Wycinanki): the bakery's cakes hung on a symmetric paper-cut tree — one trunk,
// a rosette at the crown, each cake a cut-paper leaf alternating left and right with its name, its order lead time and its
// price. Below lg the trunk runs down the left edge. Hover: deco preset (rule drawn from the centre).
export type Leaf = { name: string; note: string; price: string; order: string };
export type TreeProps = { eyebrow: string; heading: string; intro: string; leaves: Leaf[]; footnote: string; tone: Tone } & Editable;

/** Symmetric paper-cut rosette: eight petals around a ring (decorative). Petals in primary, heart in ring. */
export function Rosette({ className = "size-20" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M50 50C42 36 44 18 50 8c6 10 8 28 0 42Z" transform={`rotate(${i * 45} 50 50)`} className={i % 2 ? "fill-ring" : "fill-primary"} />
      ))}
      <circle cx="50" cy="50" r="12" className="fill-muted" />
      <circle cx="50" cy="50" r="6" className="fill-primary" />
    </svg>
  );
}

/** Cut-paper scallop band (bottom edge of a coloured strip): half circles punched in the background colour. */
export const SCALLOP = "h-4 bg-[radial-gradient(circle_at_50%_100%,var(--background)_8px,transparent_8.5px)] bg-[length:20px_16px]";

/** One paper-cut leaf, pointing right (mirror it with `-scale-x-100`). */
function LeafCut({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 60 30" className={`h-8 w-16 shrink-0 ${className}`}>
      <path d="M0 15C14 0 40 0 60 15 40 30 14 30 0 15Z" className="fill-primary" />
      <path d="M6 15h46" className="stroke-background" strokeWidth="2" />
      {[16, 26, 36].map((x) => <path key={x} d={`M${x} 15l6-6M${x} 15l6 6`} className="stroke-background" strokeWidth="1.5" />)}
    </svg>
  );
}

const blank: Leaf = { name: "Nouveau gâteau", note: "", price: "", order: "" };

export function Tree({ eyebrow, heading, intro, leaves, footnote, tone, puck, id }: TreeProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (leaves ?? []).filter((l) => l.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto max-w-xl text-center">
          <Rosette className="mx-auto size-16" />
          {eyebrow && <p className="mt-4 text-sm tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="relative mt-12 space-y-6 pl-10 before:absolute before:top-0 before:bottom-0 before:left-3 before:w-1.5 before:rounded-full before:bg-ring lg:space-y-2 lg:pl-0 lg:before:left-1/2 lg:before:-translate-x-1/2">
            {list.map((l, i) => {
              const left = i % 2 === 0;
              return (
                <li key={i} className={`motion-card relative lg:grid lg:grid-cols-2 lg:gap-16 ${left ? "" : "lg:[&>div]:col-start-2"}`}>
                  <div className={`flex items-center gap-3 ${left ? "lg:flex-row-reverse lg:text-right" : ""}`}>
                    <LeafCut className={`-ml-9 lg:ml-0 ${left ? "lg:-mr-8 lg:-scale-x-100" : "lg:-ml-8"}`} />
                    <div className="min-w-0">
                      <h3 className="site-heading text-2xl leading-tight">{l.name}</h3>
                      {l.note && <p className={`text-sm text-pretty ${t.muted}`}>{l.note}</p>}
                      <p className={`mt-1 flex flex-wrap gap-x-3 text-sm ${left ? "lg:justify-end" : ""}`}>
                        {l.order && <span className="rounded-full bg-muted px-2 text-foreground">{l.order}</span>}
                        {l.price && <span className="font-semibold tabular-nums">{l.price}</span>}
                      </p>
                      {editing && <ItemActions id={id} prop="leaves" index={leaves.indexOf(l)} />}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="leaves" blank={blank} addLabel="+ Ajouter une feuille" /></div>}
        {footnote && <p className={`mt-10 text-center text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const TreeConfig: ComponentConfig<TreeProps> = {
  label: "Arbre de vie",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    leaves: {
      type: "array",
      label: "Leaves (one cake each, alternating sides)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        order: { type: "text", label: "Order lead time", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Feuille",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Sur commande",
    heading: "L'arbre",
    intro: "",
    leaves: [{ name: "Sernik", note: "", price: "28 €", order: "48 h" }, { name: "Makowiec", note: "", price: "16 €", order: "24 h" }],
    footnote: "",
    tone: "default",
  },
  render: Tree,
};
