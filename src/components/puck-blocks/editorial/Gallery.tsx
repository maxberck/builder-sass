import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { pickVariant, TONES, toneField, headingField, Heading, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";

// Adapted from Astryx "classic-gallery" (uniform grid) and "mixed-gallery" (featured: first tile spans 2 columns).
// shortcut: classic-gallery's category filter tabs are omitted, add a client component if clients ask for filtering.
// "masonry": CSS columns, a cycle of reserved ratios. "strip": static row of unequal photos (no scroller, no controls).
// "notebook": kitchen notebook — 5-print size cycle (large, small, tall, two small), slight tilts, `note` paper slips taped on a top corner.
const LAYOUTS = [
  ["grid", "Uniform grid"],
  ["featured", "Featured first image"],
  ["masonry", "Masonry columns"],
  ["strip", "Static row (unequal widths)"],
  ["notebook", "Kitchen notebook"],
  ["staggered", "Staggered (unequal sizes, offset rows)"],
] as const;

// `frame` = the photo surface, picked from the site's surface layer (uxplanet-style-architect §2). Notebook keeps its prints.
const FRAMES = [
  ["plain", "Plain (theme radius)"],
  ["hairline", "Hairline (1px rule, inset)"],
  ["mount", "Mount (card passe-partout)"],
  ["hard", "Hard (2px frame, square)"],
  ["torn", "Torn (ragged paper edge)"],
] as const;
export type GalleryFrame = (typeof FRAMES)[number][0];
const FRAME_CLASS: Record<GalleryFrame, string> = {
  plain: "rounded-[var(--radius)]",
  hairline: "rounded-[var(--radius)] border border-current/30 p-1.5",
  mount: "rounded-[var(--radius)] border border-current/15 bg-card p-3 sm:p-4",
  hard: "border-2 border-foreground",
  torn: "[clip-path:polygon(0_2%,12%_0,27%_2.5%,44%_0.5%,61%_2%,78%_0,92%_2.5%,100%_1%,100%_98%,86%_100%,70%_97.5%,52%_99.5%,35%_97.5%,18%_100%,3%_98%)]",
};
// Image inside a frame: the inner radius follows the frame (square for hard/torn).
const IMG_CLASS: Record<GalleryFrame, string> = { plain: "", hairline: "rounded-[calc(var(--radius)*0.6)]", mount: "rounded-[calc(var(--radius)*0.5)]", hard: "", torn: "" };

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
  /** Missing on pages saved before 2026-11-25: `plain`. */
  frame?: GalleryFrame;
  tone: Tone;
  headingLevel?: "h2" | "h1";
} & Editable;

export const galleryLayout = (p: Pick<GalleryProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));
export const galleryFrame = (p: Pick<GalleryProps, "frame">) => pickVariant(p.frame, FRAMES.map((f) => f[0]));

// Masonry: a ratio is always reserved so a lazy photo never opens an empty gap or shifts the page while scrolling.
const MASONRY = ["aspect-[4/5]", "aspect-[3/2]", "aspect-square", "aspect-[3/4]", "aspect-[4/3]"];
// Static row: 12 columns from lg, 6 from sm, 2 below. Full rows only: the last photo of an odd count takes the whole row on a phone.
const LG: Record<number, string[]> = {
  1: ["lg:col-span-12"],
  2: ["lg:col-span-7", "lg:col-span-5"],
  3: ["lg:col-span-5", "lg:col-span-3", "lg:col-span-4"],
  4: ["lg:col-span-4", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"],
  5: ["lg:col-span-3", "lg:col-span-2", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2"],
};
export function stripSpan(i: number, n: number): string {
  const row = Math.floor(i / 5);
  const size = Math.min(5, n - row * 5);
  const last = i === n - 1;
  const phone = last && n % 2 === 1 ? "col-span-2" : "";
  // sm: pairs 4/2 then 2/4; an odd last photo spans the row.
  const sm = last && n % 2 === 1 ? "sm:col-span-6" : Math.floor(i / 2) % 2 === i % 2 ? "sm:col-span-4" : "sm:col-span-2";
  return [phone, sm, LG[size][i % 5]].filter(Boolean).join(" ");
}

// Staggered: a 6-photo cycle of unequal widths, ratios and vertical offsets. From lg, two photos per row on a 12-column grid
// (explicit column starts, so each pair shares a row and never overlaps); below lg, one column of alternating widths and sides.
const STAGGER = [
  ["w-[88%] lg:col-span-7 lg:col-start-1", "aspect-[4/3]"],
  ["w-[70%] justify-self-end lg:col-span-4 lg:col-start-9 lg:mt-24", "aspect-[3/4]"],
  ["w-[76%] justify-self-center lg:col-span-4 lg:col-start-2", "aspect-[4/5]"],
  ["w-[92%] justify-self-end lg:col-span-6 lg:col-start-7 lg:mt-32", "aspect-[3/2]"],
  ["w-[80%] lg:col-span-5 lg:col-start-1 lg:mt-8", "aspect-square"],
  ["w-[66%] justify-self-end lg:col-span-3 lg:col-start-8", "aspect-[4/5]"],
] as const;
export const staggerSlot = (i: number) => STAGGER[i % STAGGER.length];

const pad = (n: number) => String(n).padStart(2, "0");

/** Numbered caption: « 01 » in the heading font, tabular, then the caption text. */
function Caption({ i, text, muted }: { i: number; text: string; muted: string }) {
  return (
    <figcaption className="mt-3 flex items-baseline gap-3 text-sm">
      <span className="site-heading shrink-0 tabular-nums">{pad(i + 1)}</span>
      {text && <span className={`text-pretty ${muted}`}>{text}</span>}
    </figcaption>
  );
}

export function Gallery(props: GalleryProps) {
  const { heading, intro, images, tone, puck, id } = props;
  const t = TONES[tone] ?? TONES.default;
  const layout = galleryLayout(props);
  const featured = layout === "featured";
  const shown = images.filter((img) => img.url);
  const editing = puck?.isEditing && id;
  const alt = (img: { caption: unknown }) => (typeof img.caption === "string" ? img.caption : "");
  const edit = (img: GalleryProps["images"][number]) => editing && <ItemActions id={id} prop="images" index={images.indexOf(img)} />;
  // The new photo reuses the last one as a placeholder (a photo without URL is not shown); the client swaps the URL in the sidebar.
  const add = editing && <div className="mx-auto mt-6 max-w-6xl px-6"><ItemActions id={id} prop="images" blank={{ url: shown.at(-1)?.url ?? "", caption: "", note: "" }} addLabel="+ Ajouter une photo" /></div>;
  if (layout === "notebook") {
    return (
      <section className={`overflow-x-clip px-6 py-16 sm:py-24 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {heading && <Heading level={props.headingLevel} className="max-w-2xl text-4xl text-balance sm:text-5xl">{heading}</Heading>}
          {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
          <div className="mt-12 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-10 lg:auto-rows-[12rem] lg:grid-cols-6 lg:gap-x-8 lg:gap-y-12">
            {shown.map((img, i) => (
              <figure key={i} className={`relative flex flex-col ${PRINTS[i % PRINTS.length]} ${TILTS[i % TILTS.length]}`}>
                <div className="motion-media min-h-0 flex-1 overflow-hidden border-[6px] border-card bg-card ring-1 ring-foreground/15">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                  <img src={img.url} alt={alt(img)} loading="lazy" className="aspect-[4/3] size-full object-cover lg:aspect-auto" />
                </div>
                {img.caption && <figcaption className={`mt-2 text-xs ${t.muted}`}>{img.caption}</figcaption>}
                {img.note && (
                  <p data-note className="site-heading absolute -top-5 right-2 z-10 max-w-[85%] rotate-2 bg-card px-3 py-2 text-sm leading-snug text-card-foreground whitespace-pre-line italic ring-1 ring-foreground/15 sm:text-base">
                    {img.note}
                  </p>
                )}
                {edit(img)}
              </figure>
            ))}
          </div>
        </div>
        {add}
      </section>
    );
  }
  const frame = galleryFrame(props);
  const header = (
    <>
      {heading && <Heading level={props.headingLevel} className="max-w-2xl text-3xl text-balance sm:text-4xl">{heading}</Heading>}
      {intro && <p className={`mt-3 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
    </>
  );
  const photo = (img: GalleryProps["images"][number], ratio: string, lazy = true) => (
    <div data-ornament="shape" className={`motion-media overflow-hidden bg-muted ${FRAME_CLASS[frame]}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
      <img src={img.url} alt={alt(img)} loading={lazy ? "lazy" : undefined} className={`w-full object-cover ${ratio} ${IMG_CLASS[frame]}`} />
    </div>
  );
  if (layout === "strip") {
    return (
      <section className={`px-6 py-16 sm:py-20 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {header}
          {/* One static row of unequal widths (rows of 5 from lg, pairs below): nothing scrolls sideways. */}
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-6 lg:grid-cols-12">
            {shown.map((img, i) => (
              <figure key={i} className={stripSpan(i, shown.length)}>
                {photo(img, "h-44 sm:h-64 lg:h-80")}
                <Caption i={i} text={img.caption} muted={t.muted} />
                {edit(img)}
              </figure>
            ))}
          </div>
        </div>
        {add}
      </section>
    );
  }
  if (layout === "staggered") {
    return (
      <section className={`px-6 py-16 sm:py-24 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {header}
          <div className="mt-12 grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-16">
            {shown.map((img, i) => (
              <figure key={i} className={`min-w-0 lg:w-auto lg:justify-self-stretch ${staggerSlot(i)[0]}`}>
                {photo(img, staggerSlot(i)[1])}
                <Caption i={i} text={img.caption} muted={t.muted} />
                {edit(img)}
              </figure>
            ))}
          </div>
        </div>
        {add}
      </section>
    );
  }
  if (layout === "masonry") {
    return (
      <section className={`px-6 py-16 sm:py-20 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {header}
          <div className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
            {shown.map((img, i) => (
              <figure key={i} className="mb-8 break-inside-avoid">
                {photo(img, MASONRY[i % MASONRY.length])}
                <Caption i={i} text={img.caption} muted={t.muted} />
                {edit(img)}
              </figure>
            ))}
          </div>
        </div>
        {add}
      </section>
    );
  }
  return (
    <section className={`px-6 py-16 sm:py-20 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        {header}
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((img, i) => {
            const hero = featured && i === 0;
            return (
              <figure key={i} className={hero ? "sm:col-span-2" : ""}>
                {photo(img, hero ? "aspect-[3/2] lg:aspect-[3/1]" : "aspect-[3/2]", false)}
                <Caption i={i} text={img.caption} muted={t.muted} />
                {edit(img)}
              </figure>
            );
          })}
        </div>
      </div>
      {add}
    </section>
  );
}

export const GalleryConfig: ComponentConfig<GalleryProps> = {
  label: "Galerie photos",
  fields: {
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    frame: { type: "radio", label: "Cadre des photos", options: variantOptions(FRAMES) },
    images: {
      type: "array",
      label: "Images",
      arrayFields: {
        url: { type: "text", label: "Image URL" },
        caption: { type: "text", label: "Caption", contentEditable: true },
        note: { type: "textarea", label: "Note manuscrite", contentEditable: true },
      },
      defaultItemProps: { url: "", caption: "", note: "" },
      getItemSummary: (item) => item.caption || "Image",
    },
    tone: toneField,
    headingLevel: headingField,
  },
  defaultProps: {
    heading: "Our work",
    intro: "A few highlights from recent projects.",
    layout: "grid",
    frame: "plain",
    images: [
      { url: "", caption: "Project one" },
      { url: "", caption: "Project two" },
      { url: "", caption: "Project three" },
    ],
    tone: "default",
  },
  render: Gallery,
};
