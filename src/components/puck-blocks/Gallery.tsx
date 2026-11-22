import type { ComponentConfig } from "@measured/puck";
import { pickVariant, TONES, toneField, variantOptions, type Tone } from "./tones";

// Adapted from Astryx "classic-gallery" (uniform grid) and "mixed-gallery" (featured: first tile spans 2 columns).
// shortcut: classic-gallery's category filter tabs are omitted, add a client component if clients ask for filtering.
// "masonry": CSS columns, natural image ratios. "strip": one horizontal scroll-snap row (keyboard-scrollable).
// "notebook": kitchen notebook — 5-print size cycle (large, small, tall, two small), slight tilts, `note` paper slips taped on a top corner.
const LAYOUTS = [
  ["grid", "Uniform grid"],
  ["featured", "Featured first image"],
  ["masonry", "Masonry columns"],
  ["strip", "Horizontal strip"],
  ["notebook", "Kitchen notebook"],
] as const;

// lg grid has 6 columns: large(4x2) + small(2x1) + tall(2x2) + two 2x1 prints tile 3 rows with no hole.
const PRINTS = [
  "col-span-2 lg:col-span-4 lg:row-span-2",
  "lg:col-span-2 lg:row-span-1",
  "lg:col-span-2 lg:row-span-2",
  "col-span-2 lg:col-span-2 lg:row-span-1",
  "col-span-2 lg:col-span-2 lg:row-span-1",
];
const TILTS = ["-rotate-1", "rotate-1", "rotate-2", "-rotate-[1.5deg]", "rotate-0"];

export type GalleryProps = {
  heading: string;
  intro: string;
  layout: (typeof LAYOUTS)[number][0];
  images: { url: string; caption: string; note?: string }[];
  tone: Tone;
};

export const galleryLayout = (p: Pick<GalleryProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

export function Gallery(props: GalleryProps) {
  const { heading, intro, images, tone } = props;
  const t = TONES[tone] ?? TONES.default;
  const layout = galleryLayout(props);
  const featured = layout === "featured";
  const shown = images.filter((img) => img.url);
  if (layout === "notebook") {
    return (
      <section className={`overflow-x-clip px-6 py-16 sm:py-24 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {heading && <h2 className="max-w-2xl text-4xl text-balance sm:text-5xl">{heading}</h2>}
          {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
          <div className="mt-12 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-10 lg:auto-rows-[12rem] lg:grid-cols-6 lg:gap-x-8 lg:gap-y-12">
            {shown.map((img, i) => (
              <figure key={i} className={`relative flex flex-col ${PRINTS[i % PRINTS.length]} ${TILTS[i % TILTS.length]}`}>
                <div className="motion-media min-h-0 flex-1 overflow-hidden border-[6px] border-card bg-card shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                  <img src={img.url} alt={img.caption} loading="lazy" className="aspect-[4/3] size-full object-cover lg:aspect-auto" />
                </div>
                {img.caption && <figcaption className={`mt-2 text-xs ${t.muted}`}>{img.caption}</figcaption>}
                {img.note && (
                  <p data-note className="site-heading absolute -top-5 right-2 z-10 max-w-[85%] rotate-2 bg-card px-3 py-2 text-sm leading-snug text-card-foreground whitespace-pre-line italic shadow-md sm:text-base">
                    {img.note}
                  </p>
                )}
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (layout === "masonry" || layout === "strip") {
    const strip = layout === "strip";
    return (
      <section className={`py-16 ${t.section}`}>
        <div className={`mx-auto max-w-6xl px-6 ${strip ? "" : "text-center"}`}>
          {heading && <h2 className="text-3xl font-semibold text-balance">{heading}</h2>}
          {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
        </div>
        <div
          {...(strip ? { tabIndex: 0, role: "region", "aria-label": heading || "Galerie" } : {})}
          className={
            strip
              ? "mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 focus-visible:outline-2 focus-visible:outline-ring"
              : "mx-auto mt-10 max-w-6xl columns-1 gap-4 px-6 sm:columns-2 lg:columns-3"
          }
        >
          {shown.map((img, i) => (
            <figure key={i} className={strip ? "w-[78vw] max-w-md shrink-0 snap-start" : "mb-4 break-inside-avoid"}>
              <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={img.url} alt={img.caption} loading="lazy" className={`w-full object-cover ${strip ? "aspect-[4/5]" : ""}`} />
              </div>
              {img.caption && <figcaption className={`mt-2 text-sm ${t.muted}`}>{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className={`px-6 py-16 ${t.section}`}>
      <div className="mx-auto max-w-2xl text-center">
        {heading && <h2 className="text-3xl font-semibold text-balance">{heading}</h2>}
        {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
      </div>
      <div className="mx-auto mt-10 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((img, i) => {
          const hero = featured && i === 0;
          return (
            <figure key={i} className={hero ? "sm:col-span-2" : ""}>
              <div className="motion-media overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={img.url} alt={img.caption} className={`w-full object-cover ${hero ? "aspect-[3/2] lg:aspect-[3/1]" : "aspect-[3/2]"}`} />
              </div>
              {img.caption && <figcaption className={`mt-2 text-sm ${t.muted}`}>{img.caption}</figcaption>}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

export const GalleryConfig: ComponentConfig<GalleryProps> = {
  fields: {
    heading: { type: "text", label: "Heading" },
    intro: { type: "textarea", label: "Intro" },
    layout: { type: "radio", label: "Layout", options: variantOptions(LAYOUTS) },
    images: {
      type: "array",
      label: "Images",
      arrayFields: {
        url: { type: "text", label: "Image URL" },
        caption: { type: "text", label: "Caption" },
        note: { type: "textarea", label: "Handwritten note (notebook layout)" },
      },
      getItemSummary: (item) => item.caption || "Image",
    },
    tone: toneField,
  },
  defaultProps: {
    heading: "Our work",
    intro: "A few highlights from recent projects.",
    layout: "grid",
    images: [
      { url: "", caption: "Project one" },
      { url: "", caption: "Project two" },
      { url: "", caption: "Project three" },
    ],
    tone: "default",
  },
  render: Gallery,
};
