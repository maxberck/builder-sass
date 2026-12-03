import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { alignRow, ctaClass, buttonField, alignField, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";

// Adapted from Astryx "product-gallery": split intro header + card grid with media, title, line, price.
export type ProductGridProps = {
  heading: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
  ctaStyle?: ButtonStyle;
  ctaAlign?: CtaAlign;
  items: { name: string; description: string; price: string; imageUrl: string }[];
  tone: Tone;
} & Editable;

const blankProduct = { name: "Nouvelle offre", description: "", price: "", imageUrl: "" };

export function ProductGrid({ heading, intro, ctaLabel, ctaHref, ctaStyle, ctaAlign, items, tone, puck, id }: ProductGridProps) {
  const t = TONES[tone] ?? TONES.default;
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-16 ${t.section}`}>
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
        <h2 className="text-3xl font-semibold text-balance">{heading}</h2>
        <div className="flex flex-col items-start gap-4">
          {intro && <p className={t.muted}>{intro}</p>}
          {ctaLabel &&
            alignRow(
              ctaAlign,
              <a href={ctaHref} className={ctaClass(ctaStyle, "motion-cta inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground ring-1 ring-primary-foreground/20 hover:bg-primary/80")}>
                {ctaLabel}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>,
            )}
        </div>
      </div>
      <div className="mx-auto mt-12 grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <article key={i} className="flex flex-col gap-3">
            <div className={`motion-card motion-media aspect-square overflow-hidden rounded-xl border ${t.card}`}>
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                <img src={item.imageUrl} alt={typeof item.name === "string" ? item.name : ""} className="size-full object-cover" />
              )}
            </div>
            <h3 className="text-lg font-medium">{item.name}</h3>
            {item.description && <p className={`line-clamp-2 text-sm ${t.muted}`}>{item.description}</p>}
            {item.price && <p className="text-lg font-bold">{item.price}</p>}
            {editing && <ItemActions id={id} prop="items" index={i} />}
          </article>
        ))}
      </div>
      {editing && <div className="mx-auto mt-6 max-w-6xl"><ItemActions id={id} prop="items" blank={blankProduct} addLabel="+ Ajouter une offre" /></div>}
    </section>
  );
}

export const ProductGridConfig: ComponentConfig<ProductGridProps> = {
  label: "Grille de produits",
  fields: {
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    ctaLabel: { type: "text", label: "Button label", contentEditable: true },
    ctaHref: { type: "text", label: "Button link" },
    ctaStyle: buttonField("Bouton"),
    ctaAlign: alignField,
    items: {
      type: "array",
      label: "Products / offers",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        description: { type: "textarea", label: "Description", contentEditable: true },
        price: { type: "text", label: "Price (e.g. 75 €)", contentEditable: true },
        imageUrl: { type: "text", label: "Image URL" },
      },
      defaultItemProps: blankProduct,
      getItemSummary: (item) => item.name || "Product",
    },
    tone: toneField,
  },
  defaultProps: {
    heading: "Our offers",
    intro: "Pick the option that fits you best.",
    ctaLabel: "Contact us",
    ctaHref: "#contact",
    items: [
      { name: "Offer one", description: "Short description.", price: "75 €", imageUrl: "" },
      { name: "Offer two", description: "Short description.", price: "80 €", imageUrl: "" },
      { name: "Offer three", description: "Short description.", price: "60 €", imageUrl: "" },
    ],
    tone: "default",
  },
  render: ProductGrid,
};
