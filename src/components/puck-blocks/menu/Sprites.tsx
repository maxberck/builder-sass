import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The inventory (Pojang signature): each dish is a game inventory slot — an 8×8 pixel sprite typed as text (`#` = primary,
// `+` = ring, anything else = empty), stat bars for heat and crunch (0-5 squares + sr-only text), cooking time, how many it
// feeds, price. The uniform slot grid is Pixel Art's named card treatment. Hover: brutal preset (motion-card inset press).
export type Sprite = { name: string; sprite: string; heat: number; crunch: number; minutes: string; share: string; price: string };
export type SpritesProps = { eyebrow: string; heading: string; intro: string; items: Sprite[]; footnote: string; tone: Tone } & Editable;

type Cell = "p" | "r" | "";
/** 8 rows × 8 columns from the typed bitmap; short lines are padded, extra text is ignored, junk gives a blank sprite. */
export function spriteCells(sprite: unknown): Cell[] {
  const rows = typeof sprite === "string" ? sprite.split("\n") : [];
  const cells: Cell[] = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const c = rows[y]?.[x];
    cells.push(c === "#" ? "p" : c === "+" ? "r" : "");
  }
  return cells;
}
/** Stat value as 0-5 whole squares. */
export const stat = (v: unknown) => (Number.isFinite(Number(v)) ? Math.min(5, Math.max(0, Math.round(Number(v)))) : 0);

const blankSprite: Sprite = { name: "Nouveau plat", sprite: "", heat: 0, crunch: 0, minutes: "", share: "", price: "" };
const FILL = { p: "bg-primary", r: "bg-ring", "": "" } as const;

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 font-mono text-[0.65rem] uppercase">{label}</span>
      <span aria-hidden className="flex gap-0.5">
        {Array.from({ length: 5 }, (_, i) => <span key={i} className={`size-2.5 ${i < value ? "bg-primary" : "border border-border"}`} />)}
      </span>
      <span className="sr-only">{`${label} : ${value}/5`}</span>
    </div>
  );
}

export function Sprites({ eyebrow, heading, intro, items, footnote, tone, puck, id }: SpritesProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (items ?? []).filter((x) => x.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl">
        {eyebrow && <p className="font-mono text-xs tracking-[0.2em] text-ring uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ul className="mx-auto mt-12 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((x, i) => (
            <li key={i} className="motion-card grid grid-cols-[5rem_1fr] gap-4 border-2 border-border bg-card p-4 text-card-foreground">
              <div aria-hidden className="grid aspect-square w-20 grid-cols-8 self-start border border-border bg-background">
                {spriteCells(x.sprite).map((c, k) => <span key={k} className={FILL[c]} />)}
              </div>
              <div className="min-w-0">
                <h3 className="site-heading text-xl leading-tight">{x.name}</h3>
                <div className="mt-2 space-y-1">
                  <Bar label="Piquant" value={stat(x.heat)} />
                  <Bar label="Croquant" value={stat(x.crunch)} />
                </div>
                <p className="mt-2 flex flex-wrap gap-x-3 font-mono text-xs text-muted-foreground uppercase">
                  {x.minutes && <span>{x.minutes}</span>}
                  {x.share && <span>{x.share}</span>}
                  {x.price && <span className="text-primary">{x.price}</span>}
                </p>
                {editing && <ItemActions id={id} prop="items" index={items.indexOf(x)} />}
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="items" blank={blankSprite} addLabel="+ Ajouter un plat" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-6xl font-mono text-xs ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const SpritesConfig: ComponentConfig<SpritesProps> = {
  label: "Inventaire pixel",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    items: {
      type: "array",
      label: "Dishes (inventory slots)",
      arrayFields: {
        name: { type: "text", label: "Dish", contentEditable: true },
        sprite: { type: "textarea", label: "Sprite: 8 lines of 8 characters (# = brand colour, + = accent, . = empty)" },
        heat: { type: "number", label: "Heat (0-5)", min: 0, max: 5 },
        crunch: { type: "number", label: "Crunch (0-5)", min: 0, max: 5 },
        minutes: { type: "text", label: "Time (« 18 min »)", contentEditable: true },
        share: { type: "text", label: "Feeds (« pour 2 »)", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blankSprite,
      getItemSummary: (item) => item.name || "Plat",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Inventaire",
    heading: "Les plats",
    intro: "",
    items: [{ name: "Poulet frit", sprite: "..####..\n.######.\n########\n########\n.######.\n..####..\n...++...\n...++...", heat: 2, crunch: 5, minutes: "18 min", share: "pour 2", price: "16 €" }],
    footnote: "",
    tone: "default",
  },
  render: Sprites,
};
