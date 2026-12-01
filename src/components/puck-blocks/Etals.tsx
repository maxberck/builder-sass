import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The stalls (Buvette des Halles signature, Fauvism): the day's plate traced back to the hall's stalls. Each stall is an
// awning in a flat, unmixed colour (primary / muted / ring, never the same twice in a row) with a scalloped edge, the stall
// number set huge, the merchant, what was bought at 8 h and the dish it went into. Widths alternate on a 5-column grid at lg,
// so the row reads like the hall, not a card grid. Hover: warm preset (primary tint, no lift).
export type Stall = { stall: string; merchant: string; product: string; dish: string; price: string };
export type EtalsProps = { eyebrow: string; heading: string; intro: string; stalls: Stall[]; footnote: string; tone: Tone } & Editable;

/** Flat colours cycled across awnings (Fauve: no mixing, no shading). */
const FILLS = [
  "bg-primary text-primary-foreground",
  "bg-muted text-muted-foreground",
  "bg-ring text-background",
] as const;
/** Scalloped awning edge (opening, footer, form share it). */
export const SCALLOPS = "[mask-image:radial-gradient(circle_at_50%_0,#000_70%,transparent_71%)] [mask-size:28px_14px] [mask-repeat:repeat-x]";
const SPANS = ["lg:col-span-2", "lg:col-span-3", "lg:col-span-3", "lg:col-span-2"];

const blank: Stall = { stall: "Étal n°", merchant: "", product: "", dish: "", price: "" };

export function Etals({ eyebrow, heading, intro, stalls, footnote, tone, puck, id }: EtalsProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (stalls ?? []).filter((s) => s.stall);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-semibold uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl leading-none text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {list.map((s, i) => (
              <li key={i} className={`motion-card overflow-hidden rounded-[var(--radius)] border-2 border-foreground bg-card text-card-foreground ${SPANS[i % SPANS.length]}`}>
                <div className={`px-5 pt-4 pb-6 ${FILLS[i % FILLS.length]}`}>
                  <p className="site-heading text-4xl leading-none">{s.stall}</p>
                  {s.merchant && <p className="mt-1 text-sm font-semibold">{s.merchant}</p>}
                </div>
                <div aria-hidden data-ornament="" className={`-mt-px h-3.5 ${FILLS[i % FILLS.length]} ${SCALLOPS}`} />
                <dl className="space-y-2 px-5 pt-3 pb-5">
                  {s.product && (
                    <div>
                      <dt className="text-xs font-semibold uppercase">Acheté à 8 h</dt>
                      <dd>{s.product}</dd>
                    </div>
                  )}
                  {s.dish && (
                    <div className="flex items-baseline justify-between gap-3 border-t-2 border-dashed border-foreground/30 pt-2">
                      <dt className="sr-only">Dans l&apos;assiette</dt>
                      <dd className="site-heading text-xl">{s.dish}</dd>
                      {s.price && <dd className="shrink-0 font-semibold tabular-nums">{s.price}</dd>}
                    </div>
                  )}
                </dl>
                {editing && <div className="px-5 pb-4"><ItemActions id={id} prop="stalls" index={stalls.indexOf(s)} /></div>}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="stalls" blank={blank} addLabel="+ Ajouter un étal" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const EtalsConfig: ComponentConfig<EtalsProps> = {
  label: "Étals du marché",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    stalls: {
      type: "array",
      label: "Stalls (where the day's plate comes from)",
      arrayFields: {
        stall: { type: "text", label: "Stall (n°)", contentEditable: true },
        merchant: { type: "text", label: "Merchant", contentEditable: true },
        product: { type: "text", label: "Bought this morning", contentEditable: true },
        dish: { type: "text", label: "Dish", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.stall || "Étal",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Ce matin aux Halles",
    heading: "D'où vient l'assiette",
    intro: "",
    stalls: [{ stall: "Étal 12", merchant: "Josiane, maraîchère", product: "Poireaux de Ghlin", dish: "Flamiche aux poireaux", price: "18 €" }],
    footnote: "",
    tone: "default",
  },
  render: Etals,
};
