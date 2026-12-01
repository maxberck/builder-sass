import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The pairs (Pomme Nuage signature): each course has two names — what you see and what it is. A framed photo with the
// deadpan italic caption « Ceci n'est pas une pomme. », then what the plate really is. Rows alternate sides at lg.
// Hover: deco preset (motion-card border, motion-media frame).
export type TrompePlate = { title: string; seen: string; is: string; image: string; imageAlt: string; allergens: string };
export type TrompeProps = { eyebrow: string; heading: string; intro: string; plates: TrompePlate[]; footnote: string; tone: Tone } & Editable;

const blankPlate: TrompePlate = { title: "Nouveau plat", seen: "", is: "", image: "", imageAlt: "", allergens: "" };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function Trompe({ eyebrow, heading, intro, plates, footnote, tone, puck, id }: TrompeProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (plates ?? []).filter((x) => x.title);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-28 ${t.section}`}>
      <header className="mx-auto max-w-2xl text-center">
        {eyebrow && <p className="site-heading text-lg italic">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ol className="mx-auto mt-16 max-w-5xl space-y-16 sm:space-y-24">
          {list.map((x, i) => (
            <li key={i} className={`motion-card grid items-center gap-8 border-b border-current/15 pb-12 sm:grid-cols-2 sm:gap-16 ${i % 2 ? "sm:[&>figure]:order-2" : ""}`}>
              {x.image ? (
                <figure className="m-2.5">
                  <div className="motion-media overflow-hidden outline-[10px] outline-card outline-solid">
                    <img src={x.image} alt={x.imageAlt} className="aspect-[4/5] w-full object-cover" />
                  </div>
                  {x.seen && <figcaption className="site-heading mt-6 text-center text-xl italic">Ceci n&apos;est pas {x.seen}.</figcaption>}
                </figure>
              ) : (
                <figure>{x.seen && <figcaption className="site-heading text-center text-3xl italic">Ceci n&apos;est pas {x.seen}.</figcaption>}</figure>
              )}
              <div>
                <p className={`text-sm tracking-[0.2em] uppercase ${t.muted}`}>{`${i + 1} / ${list.length}`}</p>
                <h3 className="mt-2 text-4xl sm:text-5xl">{x.title}</h3>
                {x.is && <p className="mt-4 text-lg text-pretty"><span className={`italic ${t.muted}`}>C&apos;est : </span>{x.is}</p>}
                {x.allergens && <p className={`mt-3 text-sm ${t.muted}`}>Allergènes : {x.allergens}</p>}
                {editing && <ItemActions id={id} prop="plates" index={plates.indexOf(x)} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      {editing && <div className="mx-auto mt-4 max-w-5xl"><ItemActions id={id} prop="plates" blank={blankPlate} addLabel="+ Ajouter un plat" /></div>}
      {footnote && <p className={`mx-auto mt-12 max-w-2xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const TrompeConfig: ComponentConfig<TrompeProps> = {
  label: "Trompe-l’œil",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    plates: {
      type: "array",
      label: "Courses (what it looks like / what it is)",
      arrayFields: {
        title: { type: "text", label: "Name", contentEditable: true },
        seen: { type: "text", label: "Looks like (« une pomme »)", contentEditable: true },
        is: { type: "textarea", label: "Is really", contentEditable: true },
        image: { type: "text", label: "Image URL" },
        imageAlt: { type: "text", label: "Image description (alt)" },
        allergens: { type: "text", label: "Allergens", contentEditable: true },
      },
      defaultItemProps: blankPlate,
      getItemSummary: (item) => item.title || "Plat",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Le menu",
    heading: "Sept plats, sept mensonges",
    intro: "",
    plates: [{ title: "La pomme", seen: "une pomme", is: "Mousse de foie gras, gelée de pomme verte", image: "", imageAlt: "", allergens: "" }],
    footnote: "",
    tone: "default",
  },
  render: Trompe,
};
