import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { SCENES, Scene, ToileField } from "@/components/puck-blocks/surfaces/pastorale";

// The pastoral (Laiterie des Ardennes signature, Toile de Jouy): each dairy product as an engraved oval vignette in one ink
// (madder red on cream) — a hill line, a tree, the herd or the barn — scattered on a faint toile repeat, with the farm, the
// breed and the milking it comes from in an italic caption under the oval. Vignettes stagger like a printed cotton.
// Hover: warm preset (primary tint, no lift).
export type Product = { name: string; farm: string; breed: string; milking: string; price: string; note: string };
export type PastoraleProps = { eyebrow: string; heading: string; intro: string; products: Product[]; footnote: string; tone: Tone } & Editable;

const blank: Product = { name: "Nouveau produit", farm: "", breed: "", milking: "", price: "", note: "" };

export function Pastorale({ eyebrow, heading, intro, products, footnote, tone, puck, id }: PastoraleProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (products ?? []).filter((p) => p.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`relative overflow-hidden px-6 py-20 sm:py-24 ${t.section}`}>
      <ToileField />
      <div className="relative mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          {eyebrow && <p className="italic">{eyebrow}</p>}
          {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <li key={i} className={`motion-card text-center ${i % 3 === 1 ? "lg:mt-16" : ""}`}>
                <div className="mx-auto w-full max-w-[16rem] rounded-[50%] border-4 border-double border-primary bg-card px-6 py-8">
                  <Scene kind={SCENES[i % SCENES.length]} className="h-auto w-full" />
                </div>
                <h3 className="mt-5 text-2xl">{p.name}</h3>
                <p className="mt-1 text-sm italic">{p.farm}{p.farm && p.breed && ", "}{p.breed}</p>
                {p.milking && <p className={`text-sm ${t.muted}`}>{p.milking}</p>}
                {p.note && <p className={`mx-auto mt-2 max-w-xs text-sm text-pretty ${t.muted}`}>{p.note}</p>}
                {p.price && <p className="mt-2 font-semibold tabular-nums text-primary">{p.price}</p>}
                {editing && <div className="mt-2 flex justify-center"><ItemActions id={id} prop="products" index={products.indexOf(p)} /></div>}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4 flex justify-center"><ItemActions id={id} prop="products" blank={blank} addLabel="+ Ajouter un produit" /></div>}
        {footnote && <p className={`mt-12 text-center text-sm italic ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const PastoraleConfig: ComponentConfig<PastoraleProps> = {
  label: "Scènes pastorales",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    products: {
      type: "array",
      label: "Products (engraved vignettes)",
      arrayFields: {
        name: { type: "text", label: "Product", contentEditable: true },
        farm: { type: "text", label: "Farm", contentEditable: true },
        breed: { type: "text", label: "Breed", contentEditable: true },
        milking: { type: "text", label: "Milking", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Produit",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "De la traite au comptoir",
    heading: "Trois fermes, une laiterie",
    intro: "",
    products: [{ name: "Maquée", farm: "Ferme du Bati", breed: "Blanc-bleu mixte", milking: "Traite de 6 h", price: "4,20 € le pot", note: "" }],
    footnote: "",
    tone: "default",
  },
  render: Pastorale,
};
