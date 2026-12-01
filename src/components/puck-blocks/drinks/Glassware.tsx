import type { ComponentConfig } from "@measured/puck";
import { pickVariant, TONES, toneField, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// The glass plate (Le Péristyle signature): each beer drawn in the glass it is served in, filled with its colour,
// numbered in Roman figures like an engraved plate, with a legend that carries every fact as text.
const GLASSES = [
  ["tulip", "Tulipe"],
  ["chalice", "Calice"],
  ["flute", "Flûte"],
  ["stange", "Stange"],
  ["snifter", "Ballon"],
  ["pint", "Pinte"],
] as const;
export type GlassShape = (typeof GLASSES)[number][0];
export type BeerGlass = { name: string; brewery: string; style: string; abv: string; glass: GlassShape; ebc: number; price: string };
export type GlasswareProps = { eyebrow: string; heading: string; intro: string; glasses: BeerGlass[]; footnote: string; tone: Tone } & Editable;

export const glassShape = (v: unknown) => pickVariant(v, GLASSES.map((g) => g[0]));

// viewBox 0 0 60 120; `bowl` = y where the drinkable part ends (the stem is never filled).
const blankGlass: BeerGlass = { name: "Nouvelle bière", brewery: "", style: "", abv: "", glass: "tulip", ebc: 12, price: "" };
const SHAPES: Record<GlassShape, { d: string; bowl: number }> = {
  tulip: { d: "M14 6C10 30 8 48 18 62C22 68 26 70 27 74L27 104L16 112L44 112L33 104L33 74C34 70 38 68 42 62C52 48 50 30 46 6Z", bowl: 70 },
  chalice: { d: "M8 6C8 40 20 54 27 56L27 102L14 112L46 112L33 102L33 56C40 54 52 40 52 6Z", bowl: 55 },
  flute: { d: "M20 6C18 40 22 70 27 78L27 104L16 112L44 112L33 104L33 78C38 70 42 40 40 6Z", bowl: 78 },
  stange: { d: "M18 6L18 112L42 112L42 6Z", bowl: 112 },
  snifter: { d: "M18 6C6 26 4 50 16 60C22 64 27 64 27 66L27 102L16 112L44 112L33 102L33 66C33 64 38 64 44 60C56 50 54 26 42 6Z", bowl: 64 },
  pint: { d: "M12 6L18 112L42 112L48 6Z", bowl: 112 },
};

// The beer's physical colour by EBC (the one place a block carries hex values: they describe the beer, not the theme).
const EBC = [[0, "#f6e7a1"], [8, "#ebc85a"], [14, "#dba63a"], [22, "#c47d24"], [32, "#9c5418"], [45, "#713511"], [60, "#4b230d"], [80, "#2a1408"]] as const;
export const ebcColor = (ebc: unknown) => {
  const v = typeof ebc === "number" && Number.isFinite(ebc) ? ebc : 0;
  return EBC.reduce<string>((c, [min, hex]) => (v >= min ? hex : c), EBC[0][1]);
};

const ROMAN: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => { let s = ""; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; } return s; };
const label = (g: GlassShape) => GLASSES.find((x) => x[0] === g)![1];

export function Glassware({ eyebrow, heading, intro, glasses, footnote, tone, puck, id }: GlasswareProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (glasses ?? []).filter((g) => g.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-4xl border-b-[6px] border-double border-current pb-6 text-center">
        {eyebrow && <p className="text-xs tracking-[0.35em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl tracking-[0.08em] uppercase text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mx-auto mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <>
          <ul aria-hidden className="mx-auto mt-12 flex max-w-6xl flex-wrap items-end justify-center gap-x-6 gap-y-10">
            {list.map((g, i) => {
              const shape = SHAPES[glassShape(g.glass)];
              const clip = `glass-${i}`; // shortcut: ids repeat if two Glassware blocks share a page; prefix per block if needed.
              return (
                <li key={i} className="w-20 text-center sm:w-24">
                  <svg viewBox="0 0 60 120" className="mx-auto h-32 sm:h-40">
                    <clipPath id={clip}><path d={shape.d} /></clipPath>
                    <g clipPath={`url(#${clip})`}>
                      <rect x={0} y={9} width={60} height={9} fill="var(--card)" />
                      <rect x={0} y={18} width={60} height={shape.bowl - 18} fill={ebcColor(g.ebc)} />
                    </g>
                    <path d={shape.d} fill="none" stroke="currentColor" strokeWidth={1.5} />
                  </svg>
                  <p className="site-heading mt-3 text-sm tracking-[0.2em]">{roman(i + 1)}</p>
                </li>
              );
            })}
          </ul>
          <ol className="mx-auto mt-12 grid max-w-5xl gap-x-12 border-t border-current/40 sm:grid-cols-2">
            {list.map((g, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b border-current/25 py-3">
                <span className="site-heading text-sm tracking-[0.15em]">{roman(i + 1)}</span>
                <span className="min-w-0">
                  <strong className="site-heading font-normal">{g.name}</strong>
                  <span className={`block text-sm ${t.muted}`}>{[g.brewery, g.style, g.abv, `verre ${label(glassShape(g.glass)).toLowerCase()}`].filter(Boolean).join(" · ")}</span>
                  {editing && <ItemActions id={id} prop="glasses" index={glasses.indexOf(g)} />}
                </span>
                {g.price && <span className="tabular-nums">{g.price}</span>}
              </li>
            ))}
          </ol>
        </>
      )}
      {editing && <div className="mx-auto mt-4 max-w-5xl"><ItemActions id={id} prop="glasses" blank={blankGlass} addLabel="+ Ajouter une bière" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-5xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const GlasswareConfig: ComponentConfig<GlasswareProps> = {
  label: "Planche de verres",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    glasses: {
      type: "array",
      label: "Beers (drawn in their glass)",
      arrayFields: {
        name: { type: "text", label: "Beer", contentEditable: true },
        brewery: { type: "text", label: "Brewery" },
        style: { type: "text", label: "Style" },
        abv: { type: "text", label: "Alcohol (7 %)" },
        glass: { type: "select", label: "Glass", options: variantOptions(GLASSES) },
        ebc: { type: "number", label: "Colour (EBC: 6 = pale, 30 = amber, 80 = black)", min: 0, max: 150 },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blankGlass,
      getItemSummary: (item) => item.name || "Bière",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au fût",
    heading: "Chaque bière dans son verre",
    intro: "",
    glasses: [{ name: "Gueuze", brewery: "", style: "lambic assemblé", abv: "6 %", glass: "flute", ebc: 14, price: "" }],
    footnote: "",
    tone: "default",
  },
  render: Glassware,
};
