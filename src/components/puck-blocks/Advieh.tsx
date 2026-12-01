import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The blends (Chambre d'Épices signature, Persian Miniature): each dish shown by its advieh, the house spice blend, as one band
// cut into its parts by share (flat lapis / gold / saffron fills, never colour alone: every part is named with its share in the
// legend), inside a gold-ruled illuminated cartouche like a miniature's text panel. Hover: deco preset (brass border, rule from
// the centre).
export type Part = { spice: string; share: number };
export type Blend = { name: string; note: string; price: string; parts: Part[] };
export type AdviehProps = { eyebrow: string; heading: string; intro: string; dishes: Blend[]; footnote: string; tone: Tone } & Editable;

/** Gold double rule with a lapis inner hairline: the illuminated border of a miniature's text panel (opening, footer, form). */
export const TAZHIB = "border-[6px] border-double border-ring outline outline-1 outline-offset-[-12px] outline-primary/40";
const FILLS = ["bg-primary", "bg-ring", "bg-muted", "bg-foreground", "bg-border"];

/** Parts → percentages that sum to 100 (non-positive or junk shares count as 0; all zero → equal parts). */
export function blendShares(parts: { share: unknown }[] | undefined): number[] {
  const v = (parts ?? []).map((p) => (typeof p.share === "number" && p.share > 0 ? p.share : 0));
  const sum = v.reduce((a, b) => a + b, 0);
  if (!v.length) return [];
  return sum ? v.map((x) => Math.round((x / sum) * 1000) / 10) : v.map(() => Math.round(1000 / v.length) / 10);
}

const blank: Blend = { name: "Nouveau plat", note: "", price: "", parts: [] };

export function Advieh({ eyebrow, heading, intro, dishes, footnote, tone, puck, id }: AdviehProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (dishes ?? []).filter((d) => d.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto max-w-2xl text-center">
          {eyebrow && <p className="text-sm tracking-[0.3em] uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-3 text-5xl text-balance sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid gap-8 lg:grid-cols-2">
            {list.map((d, i) => {
              const parts = (d.parts ?? []).filter((p) => p.spice);
              const shares = blendShares(parts);
              return (
                <li key={i} className={`motion-card bg-card p-6 text-card-foreground sm:p-8 ${TAZHIB}`}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-2xl">{d.name}</h3>
                    {d.price && <p className="shrink-0 tabular-nums">{d.price}</p>}
                  </div>
                  {d.note && <p className="mt-2 text-sm text-muted-foreground">{d.note}</p>}
                  {parts.length > 0 && (
                    <>
                      <div aria-hidden className="mt-5 flex h-6 overflow-hidden border border-ring">
                        {parts.map((p, k) => <span key={k} className={`${FILLS[k % FILLS.length]} border-r border-card last:border-0`} style={{ width: `${shares[k]}%` }} />)}
                      </div>
                      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        {parts.map((p, k) => (
                          <li key={k} className="flex items-center gap-2">
                            <span aria-hidden className={`size-3 shrink-0 border border-ring ${FILLS[k % FILLS.length]}`} />
                            <span>{p.spice}</span>
                            <span className="ml-auto tabular-nums text-muted-foreground">{shares[k]} %</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {editing && <div className="mt-3"><ItemActions id={id} prop="dishes" index={dishes.indexOf(d)} /></div>}
                </li>
              );
            })}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="dishes" blank={blank} addLabel="+ Ajouter un plat" /></div>}
        {footnote && <p className={`mt-8 text-center text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const AdviehConfig: ComponentConfig<AdviehProps> = {
  label: "Mélanges d’épices",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    dishes: {
      type: "array",
      label: "Dishes and their spice blend",
      arrayFields: {
        name: { type: "text", label: "Dish", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        parts: {
          type: "array",
          label: "Blend (spice + share)",
          arrayFields: { spice: { type: "text", label: "Spice" }, share: { type: "number", label: "Share (parts)", min: 0 } },
          defaultItemProps: { spice: "Épice", share: 1 },
          getItemSummary: (item) => item.spice || "Épice",
        },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Plat",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "L'advieh de la maison",
    heading: "Ce qu'il y a dedans",
    intro: "",
    dishes: [{ name: "Ghormeh sabzi", note: "", price: "21 €", parts: [{ spice: "Fenugrec", share: 3 }, { spice: "Citron séché", share: 2 }, { spice: "Curcuma", share: 1 }] }],
    footnote: "",
    tone: "default",
  },
  render: Advieh,
};
