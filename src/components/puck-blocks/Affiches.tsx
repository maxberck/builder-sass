import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The posters (Comptoir du Rail signature, Plakatstil): each product as a Sachplakat on the platform wall — one object on a flat
// colour field, one word set huge, and a thin bar with what it is, how long it takes and the train it is ready for. The poster
// wall's equal frames are Plakatstil's named treatment (like station billboards), with fields cycled green / yellow / red / ink.
// Hover: deco preset (brass border, rule from the centre).
export type Poster = { word: string; object: string; price: string; ready: string; train: string; image: string; imageAlt: string };
export type AffichesProps = { eyebrow: string; heading: string; intro: string; posters: Poster[]; footnote: string; tone: Tone } & Editable;

/** Flat poster fields (opening, footer and form reuse them). */
export const FIELDS = [
  "bg-primary text-primary-foreground",
  "bg-muted text-muted-foreground",
  "bg-ring text-background",
  "bg-foreground text-background",
] as const;

const blank: Poster = { word: "Nouveau", object: "", price: "", ready: "", train: "", image: "", imageAlt: "" };

export function Affiches({ eyebrow, heading, intro, posters, footnote, tone, puck, id }: AffichesProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (posters ?? []).filter((p) => p.word);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="text-sm font-bold tracking-[0.2em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl leading-none text-balance uppercase sm:text-5xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {list.map((p, i) => (
              <li key={i} className={`motion-card flex flex-col border-2 sm:aspect-[3/4] border-foreground ${FIELDS[i % FIELDS.length]}`}>
                <div className="flex flex-1 items-center justify-center p-3 sm:p-5">
                  {p.image ? (
                    <div className="motion-media aspect-square w-4/5 overflow-hidden rounded-full border-2 border-current">
                      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                      <img src={p.image} alt={p.imageAlt} loading="lazy" className="size-full object-cover" />
                    </div>
                  ) : (
                    <span aria-hidden className="aspect-square w-3/5 rounded-full bg-current opacity-25" />
                  )}
                </div>
                <p className="site-heading px-3 text-[min(var(--site-cap,99rem),clamp(1.25rem,5vw,2.5rem))] leading-none break-words uppercase sm:px-4">{p.word}</p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 border-t-2 border-current px-3 py-2 text-xs sm:px-4 sm:text-sm">
                  <span className="font-semibold">{p.object}</span>
                  {p.price && <span className="tabular-nums">{p.price}</span>}
                  {(p.ready || p.train) && <span className="w-full font-mono tabular-nums">{p.ready}{p.ready && p.train && " · "}{p.train}</span>}
                </div>
                {editing && <div className="bg-background px-3 py-1 text-foreground"><ItemActions id={id} prop="posters" index={posters.indexOf(p)} /></div>}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="posters" blank={blank} addLabel="+ Ajouter une affiche" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const AffichesConfig: ComponentConfig<AffichesProps> = {
  label: "Affiches de quai",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    posters: {
      type: "array",
      label: "Posters (one product each)",
      arrayFields: {
        word: { type: "text", label: "Big word", contentEditable: true },
        object: { type: "text", label: "What it is", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        ready: { type: "text", label: "Ready in", contentEditable: true },
        train: { type: "text", label: "For the train", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Description (alt)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.word || "Affiche",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Quai 1",
    heading: "Prêt avant le train",
    intro: "",
    posters: [{ word: "Croque", object: "Croque jambon-gouda", price: "6,50 €", ready: "3 min", train: "IC 7 h 42", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Affiches,
};
