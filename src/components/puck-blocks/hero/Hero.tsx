import type { ComponentConfig } from "@measured/puck";
import { alignRow, ctaWith, buttonField, alignField, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";

export type HeroProps = { title: string; subtitle: string; ctaLabel: string; ctaHref: string; imageUrl: string; ctaStyle?: ButtonStyle; ctaAlign?: CtaAlign };

export function Hero({ title, subtitle, ctaLabel, ctaHref, imageUrl, ctaStyle, ctaAlign }: HeroProps) {
  return (
    <section className="bg-background px-6 py-20 text-center text-foreground">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>
      {ctaLabel &&
        alignRow(
          ctaAlign,
          <a href={ctaHref} className={ctaWith("mt-8", ctaStyle, "motion-cta mt-8 inline-block rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/80")}>
            {ctaLabel}
          </a>,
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
    ctaStyle: buttonField("Bouton"),
    ctaAlign: alignField,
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
