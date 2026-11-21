import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "./tones";

// Split editorial section: image on one side, eyebrow + heading + paragraphs (+ signature) on the other.
export type StoryProps = {
  eyebrow: string;
  heading: string;
  body: string;
  signature: string;
  imageUrl: string;
  imageAlt: string;
  imageSide: "left" | "right";
  tone: Tone;
};

export function Story({ eyebrow, heading, body, signature, imageUrl, imageAlt, imageSide, tone }: StoryProps) {
  const t = TONES[tone] ?? TONES.default;
  const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className={`mx-auto grid max-w-6xl items-center gap-10 ${imageUrl ? "lg:grid-cols-2 lg:gap-16" : "max-w-3xl"}`}>
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
          <img
            src={imageUrl}
            alt={imageAlt}
            loading="lazy"
            className={`aspect-[4/5] w-full rounded-[var(--radius)] object-cover ${imageSide === "right" ? "lg:order-2" : ""}`}
          />
        )}
        <div>
          {eyebrow && <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${t.muted}`}>{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-pretty">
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
  fields: {
    eyebrow: { type: "text", label: "Eyebrow" },
    heading: { type: "text", label: "Heading" },
    body: { type: "textarea", label: "Text (blank line = new paragraph)" },
    signature: { type: "text", label: "Signature" },
    imageUrl: { type: "text", label: "Image URL" },
    imageAlt: { type: "text", label: "Image description (alt)" },
    imageSide: {
      type: "radio",
      label: "Image side",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    tone: toneField,
  },
  defaultProps: {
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
