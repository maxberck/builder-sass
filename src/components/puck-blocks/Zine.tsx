import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The zine (Gua signature, Risograph): the menu as a stapled two-ink booklet, one dish per page, pages in a horizontal
// scroll-snap row (native touch and trackpad scroll, focusable region for the arrow keys), photos printed as one ink
// (grayscale multiplied on the pink), titles overprinted with a misregistered second ink, folio « p. 3 / 8 » at the foot.
export type ZinePage = { title: string; body: string; price: string; image: string; imageAlt: string };
export type ZineProps = { eyebrow: string; heading: string; intro: string; pages: ZinePage[]; footnote: string; tone: Tone } & Editable;

/** Misregistered overprint: the text in the first ink, a 0-blur copy in the second ink, off by a few pixels. */
export const OVERPRINT = "[text-shadow:3px_2px_0_color-mix(in_oklab,var(--ring)_70%,transparent)]";
/** One-ink photo: grayscale photo multiplied over the primary ink. Wrap the <img> in a `bg-primary` box. */
export const ONE_INK = "grayscale brightness-125 contrast-110 mix-blend-multiply";

const blank: ZinePage = { title: "Nouvelle page", body: "", price: "", image: "", imageAlt: "" };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Zine({ eyebrow, heading, intro, pages, footnote, tone, puck, id }: ZineProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (pages ?? []).filter((p) => p.title);
  const editing = puck?.isEditing && id;
  return (
    <section className={`py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl px-6">
        {eyebrow && <p className="w-fit bg-ring px-2 py-0.5 text-sm font-semibold text-background uppercase">{eyebrow}</p>}
        {heading && <h2 className={`mt-4 text-4xl leading-tight text-balance text-primary uppercase sm:text-5xl ${OVERPRINT}`}>{heading}</h2>}
        {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol
          tabIndex={0}
          aria-label={`Le zine, ${list.length} pages : faire défiler horizontalement`}
          className="mt-10 flex snap-x snap-mandatory gap-0 overflow-x-auto scroll-px-6 px-6 pb-4 outline-none focus-visible:ring-2 focus-visible:ring-ring lg:scroll-px-[max(1.5rem,calc((100vw-72rem)/2))] lg:px-[max(1.5rem,calc((100vw-72rem)/2))]"
        >
          {list.map((p, i) => (
            <li key={i} className="motion-card relative flex w-[78vw] max-w-xs shrink-0 snap-start flex-col border border-border bg-card p-5 text-card-foreground odd:border-l-2 odd:border-l-foreground/30 sm:w-72">
              {/* two staples on the fold */}
              {i % 2 === 0 && <span aria-hidden className="absolute top-[30%] -left-px h-5 w-1 bg-foreground/50" />}
              {i % 2 === 0 && <span aria-hidden className="absolute top-[65%] -left-px h-5 w-1 bg-foreground/50" />}
              {p.image && (
                <div className="motion-media overflow-hidden bg-primary">
                  <img src={p.image} alt={p.imageAlt} loading="lazy" className={`aspect-[4/3] w-full object-cover ${ONE_INK}`} />
                </div>
              )}
              <h3 className={`site-heading mt-4 text-xl leading-tight text-primary uppercase ${OVERPRINT}`}>{p.title}</h3>
              {p.body && <p className="mt-2 text-sm whitespace-pre-line text-pretty">{p.body}</p>}
              <div className="mt-auto flex items-end justify-between pt-5">
                {p.price ? <p className="text-lg font-semibold tabular-nums">{p.price}</p> : <span />}
                <p className="font-mono text-xs text-muted-foreground">p. {i + 1} / {list.length}</p>
              </div>
              {editing && <ItemActions id={id} prop="pages" index={pages.indexOf(p)} />}
            </li>
          ))}
        </ol>
      )}
      <div className="mx-auto max-w-6xl px-6">
        {editing && <div className="mt-4"><ItemActions id={id} prop="pages" blank={blank} addLabel="+ Ajouter une page" /></div>}
        {footnote && <p className={`mt-6 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const ZineConfig: ComponentConfig<ZineProps> = {
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    pages: {
      type: "array",
      label: "Pages (one dish each)",
      arrayFields: {
        title: { type: "text", label: "Title", contentEditable: true },
        body: { type: "textarea", label: "Text", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        image: { type: "text", label: "Image URL (printed in one ink)" },
        imageAlt: { type: "text", label: "Image alt" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.title || "Page",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "N° 12",
    heading: "Le zine",
    intro: "",
    pages: [{ title: "Gua bao au porc", body: "Poitrine braisée, cacahuète, coriandre.", price: "6 €", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Zine,
};
