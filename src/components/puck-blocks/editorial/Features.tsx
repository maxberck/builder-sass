import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { pickVariant, variantOptions, glue } from "@/components/puck-blocks/tokens/tones";

const LAYOUTS = [
  ["cards", "Cards (uniform grid)"],
  ["ruled", "Ruled list (title / text, hairlines)"],
  ["numbered", "Numbered index (01, 02…)"],
  ["chronology", "Chronology (titles as large dates)"],
  ["lead", "Lead + list (first item large)"],
  ["sentence", "Sentence (dates run on in one paragraph)"],
  ["years", "Years (large dates in a left column)"],
  ["photos", "Years with photos (one photo per date)"],
  ["margin", "Margin notes (titles in the margin, text in a measure)"],
] as const;
export type FeaturesLayout = (typeof LAYOUTS)[number][0];

export type FeaturesProps = { layout?: FeaturesLayout; heading: string; items: { title: string; description: string; image?: string; imageAlt?: string }[] } & Editable;

const blankFeature = { title: "Nouveau point", description: "" };

export const featuresLayout = (p: Pick<FeaturesProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

export function Features(props: FeaturesProps) {
  const { heading, puck, id } = props;
  const items = props.items ?? [];
  const editing = puck?.isEditing && id;
  const edit = (i: number) => editing && <ItemActions id={id} prop="items" index={i} />;
  const add = editing && <div className="mt-4"><ItemActions id={id} prop="items" blank={blankFeature} addLabel="+ Ajouter un point" /></div>;
  const wrap = "bg-background px-6 text-foreground";
  switch (featuresLayout(props)) {
    case "ruled":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <h2 className="text-3xl text-balance sm:text-4xl">{glue(heading)}</h2>
            <dl className="border-t border-foreground/25">
              {items.map((f, i) => (
                <div key={i} className="grid gap-1 border-b border-foreground/25 py-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
                  <dt className="text-xs font-medium uppercase tracking-[0.18em]">{f.title}</dt>
                  <dd className="text-muted-foreground text-pretty">{f.description}{edit(i)}</dd>
                </div>
              ))}
              {add}
            </dl>
          </div>
        </section>
      );
    case "numbered":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl uppercase sm:text-5xl">{glue(heading)}</h2>
            <ol className="mt-10">
              {items.map((f, i) => (
                <li key={i} className="grid grid-cols-[auto_1fr] gap-x-6 border-t-2 border-foreground py-6 sm:gap-x-10">
                  <span aria-hidden className="site-heading text-5xl leading-none tabular-nums sm:text-7xl">{String(i + 1).padStart(2, "0")}</span>
                  <div className="self-center">
                    <h3 className="text-xl font-semibold uppercase sm:text-2xl">{f.title}</h3>
                    <p className="mt-1 max-w-xl text-muted-foreground text-pretty">{f.description}</p>
                    {edit(i)}
                  </div>
                </li>
              ))}
            </ol>
            {add}
          </div>
        </section>
      );
    case "chronology":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-3xl sm:text-4xl">{glue(heading)}</h2>
            <span aria-hidden className="mx-auto mt-4 block h-px w-16 bg-primary" />
            {/* Mobile: rail on the left. lg: one horizontal rule, dates hanging from it. */}
            <ol className="mt-12 space-y-10 border-l border-foreground/30 pl-6 lg:flex lg:space-y-0 lg:border-t lg:border-l-0 lg:pl-0">
              {items.map((f, i) => (
                <li key={i} className="relative lg:flex-1 lg:px-6 lg:pt-8 lg:text-center">
                  <span aria-hidden data-ornament="" className="absolute top-2 -left-[1.8rem] size-2.5 rotate-45 bg-primary lg:top-[-0.35rem] lg:left-1/2 lg:-translate-x-1/2" />
                  <h3 className="site-heading text-5xl leading-none tabular-nums sm:text-6xl">{f.title}</h3>
                  <p className="mt-3 text-muted-foreground text-pretty lg:mx-auto lg:max-w-xs">{f.description}</p>
                  {edit(i)}
                </li>
              ))}
            </ol>
            {add}
          </div>
        </section>
      );
    case "sentence":
      // The dates run on as one display paragraph: no rail, no markers.
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-5xl">
            <h2 className="text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase">{glue(heading)}</h2>
            <ol className="site-heading mt-6 text-2xl leading-snug text-pretty sm:text-4xl">
              {items.map((f, i) => (
                <li key={i} className="inline">
                  <strong className="font-semibold text-primary tabular-nums">{f.title}</strong> <span>{f.description}</span>{" "}
                  {edit(i)}
                </li>
              ))}
            </ol>
            {add}
          </div>
        </section>
      );
    case "years":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl text-balance sm:text-4xl">{glue(heading)}</h2>
            <ol className="mt-10">
              {items.map((f, i) => (
                <li key={i} className="grid gap-x-10 border-t border-foreground/25 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-baseline">
                  <h3 className="site-heading text-5xl leading-none tabular-nums lg:text-7xl">{f.title}</h3>
                  <div>
                    <p className="mt-2 max-w-prose text-lg text-pretty text-muted-foreground sm:mt-0">{f.description}</p>
                    {edit(i)}
                  </div>
                </li>
              ))}
            </ol>
            {add}
          </div>
        </section>
      );
    case "photos":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl text-balance sm:text-4xl">{glue(heading)}</h2>
            <ol className="mt-10 space-y-10">
              {items.map((f, i) => (
                <li key={i} className={`grid items-end gap-6 ${f.image ? "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
                  {f.image && (
                    <div className={`motion-media overflow-hidden rounded-[var(--radius)] bg-muted ${i % 2 ? "sm:order-2" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                      <img src={f.image} alt={f.imageAlt ?? ""} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                    </div>
                  )}
                  <div>
                    <h3 className="site-heading text-4xl leading-none tabular-nums sm:text-6xl">{f.title}</h3>
                    <p className="mt-3 max-w-prose text-pretty text-muted-foreground">{f.description}</p>
                    {edit(i)}
                  </div>
                </li>
              ))}
            </ol>
            {add}
          </div>
        </section>
      );
    case "margin":
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-4xl">
            <h2 className="text-3xl text-balance sm:text-5xl">{glue(heading)}</h2>
            <dl className="mt-10 space-y-8">
              {items.map((f, i) => (
                <div key={i} className="grid gap-x-8 sm:grid-cols-[minmax(8rem,min-content)_minmax(0,1fr)]">
                  <dt className="site-heading text-lg text-primary sm:text-right">{f.title}</dt>
                  <dd className="max-w-prose text-lg text-pretty">{f.description}{edit(i)}</dd>
                </div>
              ))}
            </dl>
            {add}
          </div>
        </section>
      );
    case "lead": {
      const [first, ...rest] = items;
      return (
        <section className={`${wrap} py-20`}>
          <div className="mx-auto max-w-6xl">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">{glue(heading)}</h2>
            <div className="mt-8 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
              {first && (
                <div>
                  <h3 className="text-4xl text-balance sm:text-5xl">{first.title}</h3>
                  <p className="mt-4 max-w-xl text-lg text-pretty">{first.description}</p>
                  {edit(0)}
                </div>
              )}
              <ul className="self-end border-t border-foreground/25">
                {rest.map((f, i) => (
                  <li key={i} className="border-b border-foreground/25 py-4">
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground text-pretty">{f.description}</p>
                    {edit(i + 1)}
                  </li>
                ))}
              </ul>
            </div>
            {add}
          </div>
        </section>
      );
    }
    default:
      return (
        <section className={`${wrap} py-16`}>
          <h2 className="text-center text-3xl font-semibold">{glue(heading)}</h2>
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((f, i) => (
              <div key={i} className="motion-card rounded-xl border border-border bg-card p-6 text-card-foreground">
                <h3 className="font-medium">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
                {edit(i)}
              </div>
            ))}
          </div>
          {add && <div className="mx-auto max-w-5xl">{add}</div>}
        </section>
      );
  }
}

export const FeaturesConfig: ComponentConfig<FeaturesProps> = {
  label: "Points clés",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    heading: { type: "text", label: "Heading", contentEditable: true },
    items: {
      type: "array",
      label: "Features",
      arrayFields: { title: { type: "text", contentEditable: true }, description: { type: "textarea", contentEditable: true }, image: { type: "text", label: "URL de la photo" }, imageAlt: { type: "text", label: "Photo alt" } },
      defaultItemProps: blankFeature,
      getItemSummary: (item) => item.title || "Feature",
    },
  },
  defaultProps: {
    layout: "cards",
    heading: "Our services",
    items: [
      { title: "Service one", description: "Short description." },
      { title: "Service two", description: "Short description." },
      { title: "Service three", description: "Short description." },
    ],
  },
  render: Features,
};
