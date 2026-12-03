import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { alignRow, ctaWith, buttonField, alignField, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";

// Split screen: at lg the atmosphere photo stays (sticky, full height) while the steps scroll beside it.
// Mobile: photo first, then the steps. No motion-media: the photo is full-bleed (design-pipeline motion rule).
export type SplitSceneProps = {
  heading: string;
  image: string;
  imageAlt: string;
  side: "left" | "right";
  items: { title: string; body: string }[];
  ctaLabel: string;
  ctaHref: string;
  ctaStyle?: ButtonStyle;
  ctaAlign?: CtaAlign;
  tone: Tone;
} & Editable;

const blankStep = { title: "Nouvelle étape", body: "" };

export function SplitScene({ heading, image, imageAlt, side, items, ctaLabel, ctaHref, ctaStyle, ctaAlign, tone, puck, id }: SplitSceneProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = items.filter((i) => i.title);
  const editing = puck?.isEditing && id;
  return (
    <section className={t.section}>
      <div className={image ? "lg:grid lg:grid-cols-2" : ""}>
        {image && (
          <div className={`lg:sticky lg:top-0 lg:h-[min(100svh,46rem)] lg:self-start ${side === "right" ? "lg:order-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
            <img src={image} alt={imageAlt} loading="lazy" className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full" />
          </div>
        )}
        <div className="px-6 py-16 sm:px-10 lg:px-16 lg:py-24">
          {heading && <h2 className="text-4xl text-balance sm:text-5xl">{heading}</h2>}
          {shown.length > 0 && (
            <ol className="mt-10">
              {shown.map((it, i) => (
                <li key={i} className="flex flex-col justify-center border-t border-current/15 py-10 lg:py-14">
                  <span className={`font-mono text-xs ${t.muted}`}>{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-2xl text-balance sm:text-3xl">{it.title}</h3>
                  {it.body && <p className={`mt-4 max-w-md text-pretty whitespace-pre-line ${t.muted}`}>{it.body}</p>}
                  {editing && <ItemActions id={id} prop="items" index={items.indexOf(it)} />}
                </li>
              ))}
            </ol>
          )}
          {editing && <div className="mb-6"><ItemActions id={id} prop="items" blank={blankStep} addLabel="+ Ajouter une étape" /></div>}
          {ctaLabel &&
            alignRow(
              ctaAlign,
              <a href={ctaHref} className={ctaWith("mt-4", ctaStyle, "motion-cta mt-4 inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85")}>
                {ctaLabel}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>,
            )}
        </div>
      </div>
    </section>
  );
}

export const SplitSceneConfig: ComponentConfig<SplitSceneProps> = {
  label: "Photo fixe et étapes",
  fields: {
    heading: { type: "text", label: "Heading", contentEditable: true },
    image: { type: "text", label: "Photo URL (stays in view while scrolling)" },
    imageAlt: { type: "text", label: "Photo description (alt)" },
    side: { type: "radio", label: "Photo side", options: [{ label: "Left", value: "left" }, { label: "Right", value: "right" }] },
    items: {
      type: "array",
      label: "Steps",
      arrayFields: { title: { type: "text", label: "Title", contentEditable: true }, body: { type: "textarea", label: "Text", contentEditable: true } },
      defaultItemProps: blankStep,
      getItemSummary: (item) => item.title || "Étape",
    },
    ctaLabel: { type: "text", label: "Button label", contentEditable: true },
    ctaHref: { type: "text", label: "Button link" },
    ctaStyle: buttonField("Bouton"),
    ctaAlign: alignField,
    tone: toneField,
  },
  defaultProps: {
    heading: "Comment ça se passe",
    image: "",
    imageAlt: "",
    side: "left",
    items: [
      { title: "On vous installe", body: "Une phrase concrète sur l'accueil." },
      { title: "On commande", body: "Une phrase concrète sur la carte." },
    ],
    ctaLabel: "Réserver",
    ctaHref: "#contact",
    tone: "default",
  },
  render: SplitScene,
};
