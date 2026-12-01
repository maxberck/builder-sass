import type { ComponentConfig } from "@measured/puck";

export type HeroProps = { title: string; subtitle: string; ctaLabel: string; ctaHref: string; imageUrl: string };

export function Hero({ title, subtitle, ctaLabel, ctaHref, imageUrl }: HeroProps) {
  return (
    <section className="bg-background px-6 py-20 text-center text-foreground">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>
      {ctaLabel && (
        <a href={ctaHref} className="motion-cta mt-8 inline-block rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/80">
          {ctaLabel}
        </a>
      )}
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs, next/image needs allowlisted hosts
        <img src={imageUrl} alt="" className="mx-auto mt-12 max-h-96 rounded-xl object-cover" />
      )}
    </section>
  );
}

export const HeroConfig: ComponentConfig<HeroProps> = {
  label: "Ouverture simple",
  fields: {
    title: { type: "text", label: "Title", contentEditable: true },
    subtitle: { type: "textarea", label: "Subtitle", contentEditable: true },
    ctaLabel: { type: "text", label: "Button label", contentEditable: true },
    ctaHref: { type: "text", label: "Button link" },
    imageUrl: { type: "text", label: "Image URL" },
  },
  defaultProps: {
    title: "Welcome to our business",
    subtitle: "Describe what you do in one sentence.",
    ctaLabel: "Get in touch",
    ctaHref: "#contact",
    imageUrl: "",
  },
  render: Hero,
};
