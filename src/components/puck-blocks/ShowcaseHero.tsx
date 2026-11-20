import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { TONES, toneField, type Tone } from "./tones";

// Adapted from Astryx "centered-hero" (1 image, wide 16:9) and "gallery-hero" (2+ images, 4:5 grid).
export type ShowcaseHeroProps = {
  badge: string;
  heading: string;
  subheading: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  images: { url: string; alt: string }[];
  tone: Tone;
};

export function ShowcaseHero({ badge, heading, subheading, primaryLabel, primaryHref, secondaryLabel, secondaryHref, images, tone }: ShowcaseHeroProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = images.filter((img) => img.url);
  const wide = shown.length === 1;
  const invert = tone === "primary";
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        {badge && <span className="rounded-full border border-current/20 px-3 py-1 text-xs font-medium">{badge}</span>}
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">{heading}</h1>
        {subheading && <p className={`text-lg text-balance ${t.muted}`}>{subheading}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          {primaryLabel && (
            <a
              href={primaryHref}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium ${invert ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80"}`}
            >
              {primaryLabel}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          )}
          {secondaryLabel && (
            <a href={secondaryHref} className="rounded-lg border border-current/20 px-5 py-2.5 font-medium hover:bg-current/5">
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
      {shown.length > 0 && (
        <div className={`mx-auto mt-12 grid max-w-6xl gap-4 ${wide ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {shown.map((img, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs, next/image needs allowlisted hosts
            <img key={i} src={img.url} alt={img.alt} className={`w-full rounded-2xl object-cover ${wide ? "aspect-video" : "aspect-[4/5]"}`} />
          ))}
        </div>
      )}
    </section>
  );
}

export const ShowcaseHeroConfig: ComponentConfig<ShowcaseHeroProps> = {
  fields: {
    badge: { type: "text", label: "Badge" },
    heading: { type: "text", label: "Heading" },
    subheading: { type: "textarea", label: "Subheading" },
    primaryLabel: { type: "text", label: "Primary button label" },
    primaryHref: { type: "text", label: "Primary button link" },
    secondaryLabel: { type: "text", label: "Secondary button label" },
    secondaryHref: { type: "text", label: "Secondary button link" },
    images: {
      type: "array",
      label: "Images (1 = wide banner, 2+ = gallery)",
      arrayFields: { url: { type: "text", label: "Image URL" }, alt: { type: "text", label: "Description (alt)" } },
      getItemSummary: (item) => item.alt || "Image",
    },
    tone: toneField,
  },
  defaultProps: {
    badge: "",
    heading: "Little joys, everywhere you go",
    subheading: "Sometimes all it takes is one small thing to turn your whole day around.",
    primaryLabel: "Get started",
    primaryHref: "#contact",
    secondaryLabel: "Learn more",
    secondaryHref: "#",
    images: [{ url: "", alt: "" }],
    tone: "default",
  },
  render: ShowcaseHero,
};
