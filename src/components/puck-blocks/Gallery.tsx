import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "./tones";

// Adapted from Astryx "classic-gallery" (uniform grid) and "mixed-gallery" (featured: first tile spans 2 columns).
// shortcut: classic-gallery's category filter tabs are omitted, add a client component if clients ask for filtering.
export type GalleryProps = {
  heading: string;
  intro: string;
  layout: "grid" | "featured";
  images: { url: string; caption: string }[];
  tone: Tone;
};

export function Gallery({ heading, intro, layout, images, tone }: GalleryProps) {
  const t = TONES[tone] ?? TONES.default;
  const featured = layout === "featured";
  return (
    <section className={`px-6 py-16 ${t.section}`}>
      <div className="mx-auto max-w-2xl text-center">
        {heading && <h2 className="text-3xl font-semibold text-balance">{heading}</h2>}
        {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
      </div>
      <div className="mx-auto mt-10 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.filter((img) => img.url).map((img, i) => {
          const hero = featured && i === 0;
          return (
            <figure key={i} className={hero ? "sm:col-span-2" : ""}>
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
              <img src={img.url} alt={img.caption} className={`w-full rounded-xl object-cover ${hero ? "aspect-[3/2] lg:aspect-[3/1]" : "aspect-[3/2]"}`} />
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
    layout: {
      type: "radio",
      label: "Layout",
      options: [
        { label: "Uniform grid", value: "grid" },
        { label: "Featured first image", value: "featured" },
      ],
    },
    images: {
      type: "array",
      label: "Images",
      arrayFields: { url: { type: "text", label: "Image URL" }, caption: { type: "text", label: "Caption" } },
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
