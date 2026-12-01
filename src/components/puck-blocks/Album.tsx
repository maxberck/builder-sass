import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The album (Album signature, Scrapbook #40): the wines by the glass as an open travel album — each bottle is a visit, mounted on
// the page with four photo corners, the date and place ink-stamped under the print, the wine typed beside it, glass / bottle prices.
// Entries alternate between the left and right page around a centre gutter at lg. No tape and no torn strips (Mixed Media).
// Hover: calm preset (the corners darken).
export type AlbumEntry = { date: string; place: string; wine: string; producer: string; note: string; glass: string; bottle: string; image: string; imageAlt: string };
export type AlbumProps = { eyebrow: string; heading: string; intro: string; entries: AlbumEntry[]; footnote: string; tone: Tone } & Editable;

/** Four photo-mount corners on the parent (which must be `relative`). Colour = currentColor. */
export function PhotoCorners({ className = "text-foreground/75" }: { className?: string }) {
  const c = "absolute size-5 bg-current sm:size-6";
  return (
    <span aria-hidden data-ornament="" className={className}>
      <span className={`${c} -top-1.5 -left-1.5 [clip-path:polygon(0_0,100%_0,0_100%)]`} />
      <span className={`${c} -top-1.5 -right-1.5 [clip-path:polygon(0_0,100%_0,100%_100%)]`} />
      <span className={`${c} -bottom-1.5 -left-1.5 [clip-path:polygon(0_0,100%_100%,0_100%)]`} />
      <span className={`${c} -right-1.5 -bottom-1.5 [clip-path:polygon(100%_0,100%_100%,0_100%)]`} />
    </span>
  );
}

const blankEntry: AlbumEntry = { date: "", place: "", wine: "Nouveau vin", producer: "", note: "", glass: "", bottle: "", image: "", imageAlt: "" };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Album({ eyebrow, heading, intro, entries, footnote, tone, puck, id }: AlbumProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (entries ?? []).filter((e) => e.wine);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        // The open album: two pages and a shaded gutter at lg.
        <ol data-ornament="shape" className="relative mx-auto mt-12 grid max-w-6xl gap-12 rounded-[var(--radius)] border border-border bg-card px-6 py-10 text-card-foreground sm:px-10 lg:grid-cols-2 lg:gap-x-20 lg:gap-y-14 lg:bg-[linear-gradient(90deg,transparent_calc(50%-1.5rem),color-mix(in_oklab,var(--foreground)_9%,transparent)_50%,transparent_calc(50%+1.5rem))]">
          {list.map((e, i) => (
            <li key={i} className={`grid gap-5 sm:grid-cols-[11rem_1fr] sm:items-start ${i % 2 ? "lg:mt-16" : ""}`}>
              {e.image ? (
                <figure className="motion-card relative w-fit bg-background p-2 pb-3 shadow-[0_1px_0_var(--border)]">
                  <img src={e.image} alt={e.imageAlt} className="aspect-[4/5] w-44 object-cover sm:w-full" />
                  <PhotoCorners />
                  {(e.date || e.place) && <figcaption className="mt-2 font-mono text-xs text-primary">{e.date}{e.date && e.place ? " · " : ""}{e.place}</figcaption>}
                </figure>
              ) : (
                (e.date || e.place) && <p className="w-fit border-2 border-dashed border-primary/70 px-3 py-2 font-mono text-xs text-primary">{e.date}{e.date && e.place ? " · " : ""}{e.place}</p>
              )}
              <div>
                <h3 className="site-heading text-2xl">{e.wine}</h3>
                {e.producer && <p className="mt-1 text-sm">{e.producer}</p>}
                {e.note && <p className="mt-2 text-sm text-pretty text-muted-foreground">{e.note}</p>}
                {(e.glass || e.bottle) && (
                  <dl className="mt-3 flex flex-wrap gap-x-5 border-t border-dashed border-border pt-2 text-sm tabular-nums">
                    {e.glass && <div className="flex gap-1.5"><dt className="text-muted-foreground">Verre</dt><dd>{e.glass}</dd></div>}
                    {e.bottle && <div className="flex gap-1.5"><dt className="text-muted-foreground">Bouteille</dt><dd>{e.bottle}</dd></div>}
                  </dl>
                )}
                {editing && <ItemActions id={id} prop="entries" index={entries.indexOf(e)} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="entries" blank={blankEntry} addLabel="+ Ajouter une page" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const AlbumConfig: ComponentConfig<AlbumProps> = {
  label: "Album de voyage",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    entries: {
      type: "array",
      label: "Entries (one visit, one wine)",
      arrayFields: {
        date: { type: "text", label: "Date of the visit", contentEditable: true },
        place: { type: "text", label: "Place", contentEditable: true },
        wine: { type: "text", label: "Wine", contentEditable: true },
        producer: { type: "text", label: "Producer", contentEditable: true },
        note: { type: "textarea", label: "Note", contentEditable: true },
        glass: { type: "text", label: "Glass price", contentEditable: true },
        bottle: { type: "text", label: "Bottle price", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Image alt" },
      },
      defaultItemProps: blankEntry,
      getItemSummary: (item) => item.wine || "Page",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au verre",
    heading: "L'album",
    intro: "",
    entries: [{ date: "Juin 2025", place: "Banyuls", wine: "Rouge de soif", producer: "", note: "", glass: "7 €", bottle: "32 €", image: "", imageAlt: "" }],
    footnote: "",
    tone: "default",
  },
  render: Album,
};
