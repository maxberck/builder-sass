import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The pastoral (Laiterie des Ardennes signature, Toile de Jouy): each dairy product as an engraved oval vignette in one ink
// (madder red on cream) — a hill line, a tree, the herd or the barn — scattered on a faint toile repeat, with the farm, the
// breed and the milking it comes from in an italic caption under the oval. Vignettes stagger like a printed cotton.
// Hover: warm preset (primary tint, no lift).
export type Product = { name: string; farm: string; breed: string; milking: string; price: string; note: string };
export type PastoraleProps = { eyebrow: string; heading: string; intro: string; products: Product[]; footnote: string; tone: Tone } & Editable;

const SCENES = ["cow", "tree", "barn"] as const;

/** One-ink engraved scene inside an oval (opening, footer, form reuse it). */
export function Scene({ kind = "cow", className = "" }: { kind?: (typeof SCENES)[number]; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 160 110" className={`fill-none stroke-primary ${className}`} strokeWidth="1.3" strokeLinecap="round">
      {/* hatched hills */}
      <path d="M0 82C30 64 60 70 84 78S130 70 160 60" />
      {[10, 26, 42, 58].map((x) => <path key={x} d={`M${x} ${86 - x / 10}l8 -4`} strokeWidth="0.8" />)}
      {kind === "cow" && (
        <g>
          <path d="M58 70h42c4 0 6-4 6-8V54c0-4-3-6-7-6H66c-4 0-8 3-8 7Z" />
          <path d="M106 52l8-4 4 6-6 4M62 70v10M70 70v10M92 70v10M100 70v10M58 56c-6 2-8 8-6 14" />
          <path d="M74 50c4 6 12 6 16 0" strokeWidth="0.8" />
        </g>
      )}
      {kind === "tree" && (
        <g>
          <path d="M80 80V52M80 62l-8-6M80 58l9-7" />
          <path d="M60 46c-6-14 8-26 20-22 10-10 30-2 26 12 10 6 4 22-10 20-6 8-24 8-30 0-10 2-16-4-6-10Z" />
          {[[70, 38], [86, 34], [96, 44], [76, 48]].map(([x, y], k) => <path key={k} d={`M${x} ${y}l4 3`} strokeWidth="0.8" />)}
        </g>
      )}
      {kind === "barn" && (
        <g>
          <path d="M54 78V52l26-18 26 18v26ZM54 52h52" />
          <path d="M72 78V62h16v16M72 62l16 16M88 62 72 78M76 44h8v6h-8Z" />
          {[60, 66, 94, 100].map((x) => <path key={x} d={`M${x} 56v18`} strokeWidth="0.8" />)}
        </g>
      )}
    </svg>
  );
}
/** Faint toile repeat: the scattered sprig behind the vignettes (opening, footer). A CSS mask, so no SVG id repeats on a page. */
const SPRIG = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='96'><path d='M20 70c6-10 14-14 22-12M30 62c-2-8 2-14 8-16M30 62c-8-2-12-8-10-14M84 30c6-10 14-14 22-12M94 22c-2-8 2-14 8-16M94 22c-8-2-12-8-10-14' fill='none' stroke='black' stroke-width='1'/></svg>")}")`;
export function ToileField({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`pointer-events-none absolute inset-0 bg-primary/25 ${className}`} style={{ maskImage: SPRIG, WebkitMaskImage: SPRIG }} />;
}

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
