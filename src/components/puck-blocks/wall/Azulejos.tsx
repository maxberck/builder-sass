import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { TILEWORK, TileCorners } from "@/components/puck-blocks/surfaces/azulejos";

// The tile panel (Andorinha signature, Azulejo): the counter as a panel of glazed tiles, one pastry painted per tile in cobalt,
// joined edge to edge inside a patterned border, the oven-out time in the corner. The equal tiles are the style's named card
// treatment (a tile panel), not a card grid. A status containing « épuis » strikes the name and reads « Épuisé ».
export type AzulejoTile = { name: string; note: string; price: string; out: string; status: string };
export type AzulejosProps = { eyebrow: string; heading: string; intro: string; tiles: AzulejoTile[]; footnote: string; tone: Tone } & Editable;
const sold = (s: string) => typeof s === "string" && s.toLowerCase().includes("épuis");
const blank: AzulejoTile = { name: "Nouvelle pâtisserie", note: "", price: "", out: "", status: "" };

export function Azulejos({ eyebrow, heading, intro, tiles, footnote, tone, puck, id }: AzulejosProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (tiles ?? []).filter((x) => x.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          {eyebrow && <p className="text-sm tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <div data-ornament="shape" className={`mt-12 p-3 sm:p-5 ${TILEWORK}`}>
            <ul className="grid grid-cols-2 border-t border-l border-primary/40 bg-card text-card-foreground sm:grid-cols-3 lg:grid-cols-4">
              {list.map((x, i) => {
                const gone = sold(x.status);
                return (
                  <li key={i} className="motion-card relative flex min-h-44 flex-col items-center justify-center border-r border-b border-primary/40 px-4 pt-11 pb-7 text-center sm:aspect-square">
                    <TileCorners />
                    {x.out && <p className="absolute top-6 font-mono text-xs text-primary tabular-nums">{x.out}</p>}
                    <h3 className={`site-heading text-xl leading-tight text-primary sm:text-2xl ${gone ? "line-through opacity-60" : ""}`}>{x.name}</h3>
                    {x.note && <p className="mt-1 text-xs text-pretty text-muted-foreground sm:text-sm">{x.note}</p>}
                    {gone ? <p className="mt-2 text-xs font-semibold tracking-[0.2em] uppercase">Épuisé</p> : x.price && <p className="mt-2 font-semibold tabular-nums">{x.price}</p>}
                    {editing && <ItemActions id={id} prop="tiles" index={tiles.indexOf(x)} />}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="tiles" blank={blank} addLabel="+ Ajouter un carreau" /></div>}
        {footnote && <p className={`mt-6 text-center text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const AzulejosConfig: ComponentConfig<AzulejosProps> = {
  label: "Panneau d’azulejos",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    tiles: {
      type: "array",
      label: "Tiles (one pastry each)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        out: { type: "text", label: "Out of the oven", contentEditable: true },
        status: { type: "text", label: "Status (« épuisé » strikes it)" },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Carreau",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au comptoir",
    heading: "Le panneau",
    intro: "",
    tiles: [{ name: "Pastel de nata", note: "", price: "1,80 €", out: "7 h 30", status: "" }, { name: "Bola de Berlim", note: "", price: "2,20 €", out: "", status: "Épuisé" }],
    footnote: "",
    tone: "default",
  },
  render: Azulejos,
};
