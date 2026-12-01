import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The stack (Chandni signature): today's tiffin drawn as a steel carrier — one tin per tier, top to bottom, held by a clasp bar
// on both sides and a handle on top. Each tier carries its dish; price, order deadline and pick-up time sit beside the stack.
// Hover: calm preset (motion-card border).
export type TiffinTier = { label: string; dish: string; note: string; allergens: string };
export type TiffinProps = {
  eyebrow: string; heading: string; intro: string; tiers: TiffinTier[];
  price: string; orderBy: string; ready: string; footnote: string; tone: Tone;
} & Editable;

const blankTier: TiffinTier = { label: "Étage", dish: "Nouveau plat", note: "", allergens: "" };
// Brushed steel from theme tokens only (no hex in blocks).
const STEEL = "bg-[linear-gradient(90deg,var(--muted),var(--card)_35%,var(--muted)_70%,var(--card))]";

export function Tiffin({ eyebrow, heading, intro, tiers, price, orderBy, ready, footnote, tone, puck, id }: TiffinProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (tiers ?? []).filter((x) => x.dish);
  const editing = puck?.isEditing && id;
  // Empty facts are dropped first so the dividers follow the visible cells (no stray border or empty slot).
  const facts = [["Prix", price], ["Commande", orderBy], ["Prêt", ready]].filter(([, v]) => v);
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">
        <div>
          {eyebrow && <p className="text-xs tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
          {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
          {facts.length > 0 && (
            <dl className="mt-8 grid max-w-md grid-cols-[repeat(auto-fit,minmax(0,1fr))] border-y border-ring/60 text-center">
              {facts.map(([k, v], i) => (
                <div key={i} className={`py-4 ${i ? "border-l border-ring/60" : ""}`}>
                  <dt className="text-xs tracking-[0.2em] uppercase">{k}</dt>
                  <dd className="site-heading mt-1 text-2xl tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {footnote && <p className={`mt-6 max-w-md text-sm ${t.muted}`}>{footnote}</p>}
        </div>
        {list.length > 0 && (
          <figure className="relative mx-auto w-full max-w-md px-5 pt-14">
            {/* Handle and the two clasp bars (decorative). */}
            <span aria-hidden className="absolute top-0 left-1/2 h-14 w-28 -translate-x-1/2 rounded-t-full border-4 border-b-0 border-current/60" />
            <span aria-hidden className="absolute top-12 bottom-3 left-0 w-2 rounded-full bg-current/50" />
            <span aria-hidden className="absolute top-12 right-0 bottom-3 w-2 rounded-full bg-current/50" />
            <ol className="relative space-y-1.5">
              {list.map((x, i) => (
                <li key={i} data-ornament="shape" className={`motion-card rounded-[1.25rem] border-2 border-current/50 px-6 py-4 text-card-foreground ${STEEL}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">{x.label || `Étage ${i + 1}`}</p>
                    {x.allergens && <p className="text-xs text-muted-foreground">{x.allergens}</p>}
                  </div>
                  <h3 className="site-heading mt-1 text-2xl">{x.dish}</h3>
                  {x.note && <p className="mt-1 text-sm text-pretty text-muted-foreground">{x.note}</p>}
                  {editing && <ItemActions id={id} prop="tiers" index={tiers.indexOf(x)} />}
                </li>
              ))}
            </ol>
            <figcaption className="sr-only">{`Tiffin de ${list.length} étages`}</figcaption>
          </figure>
        )}
      </div>
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="tiers" blank={blankTier} addLabel="+ Ajouter un étage" /></div>}
    </section>
  );
}

export const TiffinConfig: ComponentConfig<TiffinProps> = {
  label: "Boîte tiffin",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    tiers: {
      type: "array",
      label: "Tiers (top to bottom)",
      arrayFields: {
        label: { type: "text", label: "Tier label", contentEditable: true },
        dish: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        allergens: { type: "text", label: "Allergens", contentEditable: true },
      },
      defaultItemProps: blankTier,
      getItemSummary: (item) => item.dish || "Étage",
    },
    price: { type: "text", label: "Price", contentEditable: true },
    orderBy: { type: "text", label: "Order before", contentEditable: true },
    ready: { type: "text", label: "Ready at", contentEditable: true },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Aujourd'hui",
    heading: "Le tiffin du jour",
    intro: "",
    tiers: [{ label: "Étage 1", dish: "Dal", note: "", allergens: "" }, { label: "Étage 2", dish: "Riz basmati", note: "", allergens: "" }],
    price: "",
    orderBy: "",
    ready: "",
    footnote: "",
    tone: "default",
  },
  render: Tiffin,
};
