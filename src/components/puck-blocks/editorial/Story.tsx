import type { ComponentConfig } from "@measured/puck";
import { pickVariant, TONES, toneField, headingField, Heading, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";

// Split editorial section: image on one side, eyebrow + heading + paragraphs (+ signature) on the other.
// "overlap": full-width photo, text card overlapping its bottom edge. "quote": first paragraph as a pull-quote, no photo.
const LAYOUTS = [
  ["split", "Split (photo | text)"],
  ["overlap", "Overlap (wide photo + card)"],
  ["quote", "Pull-quote (no photo)"],
  ["columns", "Columns (heading across, text in two columns, photo under)"],
  ["inset", "Inset (large text, small photo low in the margin)"],
] as const;

export type StoryProps = {
  layout?: (typeof LAYOUTS)[number][0];
  eyebrow: string;
  heading: string;
  body: string;
  signature: string;
  imageUrl: string;
  imageAlt: string;
  imageSide: "left" | "right";
  tone: Tone;
  headingLevel?: "h2" | "h1";
};

export const storyLayout = (p: Pick<StoryProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

export function Story(props: StoryProps) {
  const { eyebrow, heading, body, signature, imageUrl, imageAlt, imageSide, tone } = props;
  const t = TONES[tone] ?? TONES.default;
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const layout = storyLayout(props);
  if (layout === "quote") {
    return (
      <section className={`px-6 py-24 sm:py-32 ${t.section}`}>
        <figure className="mx-auto max-w-4xl">
          {eyebrow && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{eyebrow}</p>}
          {heading && <Heading level={props.headingLevel} className="mt-4 text-2xl text-balance">{heading}</Heading>}
          {paragraphs[0] && <blockquote className="site-heading mt-8 text-3xl leading-snug font-light text-pretty sm:text-5xl">« {paragraphs[0]} »</blockquote>}
          {paragraphs.slice(1).map((p, i) => (
            <p key={i} className={`mt-6 max-w-2xl text-lg leading-relaxed ${t.muted}`}>{p}</p>
          ))}
          {signature && <figcaption className="mt-10 text-sm tracking-[0.2em] uppercase">— {signature}</figcaption>}
        </figure>
      </section>
    );
  }
  if (layout === "overlap" && imageUrl) {
    return (
      <section className={`pb-20 ${t.section}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
        <img src={imageUrl} alt={imageAlt} loading="lazy" className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]" />
        <div className={`relative mx-6 -mt-16 max-w-3xl border-2 border-foreground bg-card p-8 text-card-foreground sm:mx-auto sm:-mt-32 sm:p-12`}>
          {eyebrow && <p className="text-xs font-semibold tracking-[0.25em] uppercase">{eyebrow}</p>}
          {heading && <Heading level={props.headingLevel} className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</Heading>}
          <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed text-pretty">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {signature && <p className="mt-8 font-medium italic">{signature}</p>}
        </div>
      </section>
    );
  }
  if (layout === "columns") {
    return (
      <section className={`px-6 py-16 sm:py-20 ${t.section}`}>
        <div className="mx-auto max-w-6xl">
          {eyebrow && <p className={`text-sm ${t.muted}`}>{eyebrow}</p>}
          {heading && <Heading level={props.headingLevel} className="mt-2 text-5xl leading-[0.95] text-balance sm:text-7xl">{heading}</Heading>}
          <div className="mt-8 gap-12 space-y-4 text-lg leading-relaxed text-pretty lg:columns-2">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            {signature && <p className="font-medium">{signature}</p>}
          </div>
          {imageUrl && (
            <div className="motion-media mt-10 overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
              <img src={imageUrl} alt={imageAlt} loading="lazy" className="h-56 w-full object-cover sm:h-96" />
            </div>
          )}
        </div>
      </section>
    );
  }
  if (layout === "inset") {
    return (
      <section className={`px-6 py-16 sm:py-24 ${t.section}`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <div>
            {heading && <Heading level={props.headingLevel} className="text-xl text-balance">{heading}</Heading>}
            <div className="site-heading mt-5 space-y-5 text-2xl leading-snug text-pretty sm:text-3xl">
              {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <div className="self-end">
            {imageUrl && (
              <div className="motion-media overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={imageUrl} alt={imageAlt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </div>
            )}
            {eyebrow && <p className={`mt-3 text-sm ${t.muted}`}>{eyebrow}</p>}
            {signature && <p className="mt-1 text-sm font-medium">{signature}</p>}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className={`mx-auto grid max-w-6xl items-center gap-10 ${imageUrl ? "lg:grid-cols-2 lg:gap-16" : "max-w-3xl"}`}>
        {imageUrl && (
          <div className={`motion-media overflow-hidden rounded-[var(--radius)] bg-muted ${imageSide === "right" ? "lg:order-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
            <img src={imageUrl} alt={imageAlt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </div>
        )}
        <div>
          {eyebrow && <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${t.muted}`}>{eyebrow}</p>}
          {heading && <Heading level={props.headingLevel} className="mt-3 text-[min(2.25rem,8.4vw)] leading-tight text-balance sm:text-5xl">{heading}</Heading>}
          <div className="mt-6 max-w-prose space-y-4 text-lg leading-relaxed text-pretty">
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "" : t.muted}>{p}</p>
            ))}
          </div>
          {signature && <p className="mt-8 font-medium italic">{signature}</p>}
        </div>
      </div>
    </section>
  );
}

export const StoryConfig: ComponentConfig<StoryProps> = {
  label: "Histoire",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    body: { type: "textarea", label: "Text (blank line = new paragraph)" },
    signature: { type: "text", label: "Signature", contentEditable: true },
    imageUrl: { type: "text", label: "Image URL" },
    imageAlt: { type: "text", label: "Image description (alt)" },
    imageSide: {
      type: "radio",
      label: "Côté de l’image",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    tone: toneField,
    headingLevel: headingField,
  },
  defaultProps: {
    layout: "split",
    eyebrow: "Notre histoire",
    heading: "Une maison, une idée",
    body: "Racontez en quelques lignes ce qui rend votre maison unique.\n\nUn deuxième paragraphe pour les détails.",
    signature: "",
    imageUrl: "",
    imageAlt: "",
    imageSide: "left",
    tone: "default",
  },
  render: Story,
};
