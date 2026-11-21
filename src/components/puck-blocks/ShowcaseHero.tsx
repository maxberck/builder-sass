import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { pickVariant, TONES, toneField, variantOptions, type Tone } from "./tones";

// Adapted from Astryx "centered-hero" (1 image, wide 16:9) and "gallery-hero" (2+ images, 4:5 grid).
// "overlay": first image full-bleed behind the text, dark scrim, copy bottom-left (ambiance photo).
// "split": copy left, first image right. "editorial": oversized heading on hairlines, small offset image.
const LAYOUTS = [
  ["centered", "Centered"],
  ["overlay", "Full-bleed photo"],
  ["split", "Split (text | photo)"],
  ["editorial", "Editorial (big type, small photo)"],
] as const;

export type ShowcaseHeroProps = {
  layout?: (typeof LAYOUTS)[number][0];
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

export const heroLayout = (p: Pick<ShowcaseHeroProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

function Ctas({ p, center = false }: { p: ShowcaseHeroProps; center?: boolean }) {
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      {p.primaryLabel && (
        <a href={p.primaryHref} className="motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85">
          {p.primaryLabel}
          <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
        </a>
      )}
      {p.secondaryLabel && (
        <a href={p.secondaryHref} className="rounded-[var(--radius)] border border-current/25 px-6 py-3 font-medium hover:bg-current/5">
          {p.secondaryLabel}
        </a>
      )}
    </div>
  );
}

export function ShowcaseHero(props: ShowcaseHeroProps) {
  const { badge, heading, subheading, primaryLabel, primaryHref, secondaryLabel, secondaryHref, images, tone } = props;
  const t = TONES[tone] ?? TONES.default;
  const shown = images.filter((img) => img.url);
  const wide = shown.length === 1;
  const invert = tone === "primary";
  const layout = heroLayout(props);
  if (layout === "split" && shown[0]) {
    return (
      <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            {badge && <p className={`text-sm font-medium ${t.muted}`}>{badge}</p>}
            <h1 className="mt-3 text-5xl leading-[1.02] text-balance sm:text-6xl">{heading}</h1>
            {subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{subheading}</p>}
            <Ctas p={props} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
          <img src={shown[0].url} alt={shown[0].alt} className="aspect-[4/5] w-full rounded-[var(--radius)] object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
        </div>
      </section>
    );
  }
  if (layout === "editorial") {
    return (
      <section className={`px-6 py-16 sm:py-24 ${t.section}`}>
        <div className="mx-auto max-w-6xl border-y border-current/30 py-10 sm:py-14">
          {badge && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{badge}</p>}
          <h1 className="mt-6 max-w-5xl text-[clamp(2.75rem,8vw,7rem)] leading-[0.95] font-light text-balance">{heading}</h1>
          <div className="mt-10 grid gap-8 sm:grid-cols-[1fr_minmax(0,22rem)] sm:items-start">
            <div>
              {subheading && <p className={`max-w-md text-lg text-pretty ${t.muted}`}>{subheading}</p>}
              <Ctas p={props} />
            </div>
            {shown[0] && (
              // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
              <img src={shown[0].url} alt={shown[0].alt} className="aspect-[3/4] w-full rounded-[var(--radius)] object-cover sm:-mb-24" />
            )}
          </div>
        </div>
      </section>
    );
  }
  if (layout === "overlay" && shown[0]) {
    return (
      <section className="relative isolate flex min-h-[85svh] items-end overflow-hidden px-6 py-16 text-white sm:py-24">
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
        <img src={shown[0].url} alt={shown[0].alt} className="absolute inset-0 -z-20 size-full object-cover" />
        {/* Scrim: a 55% black floor everywhere keeps opaque white text >= 4.7:1 even on a pure-white photo (WCAG AA). */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-2xl">
            {badge && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">{badge}</p>}
            <h1 className="mt-4 text-5xl text-balance sm:text-7xl">{heading}</h1>
            {subheading && <p className="mt-6 max-w-xl text-lg text-pretty text-white">{subheading}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {primaryLabel && (
                <a href={primaryHref} className="motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85">
                  {primaryLabel}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              )}
              {secondaryLabel && (
                <a href={secondaryHref} className="rounded-[var(--radius)] border border-white/40 px-6 py-3 font-medium hover:bg-white/10">
                  {secondaryLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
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
              className={`motion-cta inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium ${invert ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80"}`}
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
    layout: { type: "radio", label: "Layout", options: variantOptions(LAYOUTS) },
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
    layout: "centered",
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
