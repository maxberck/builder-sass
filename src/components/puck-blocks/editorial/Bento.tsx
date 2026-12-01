import type { ComponentConfig } from "@measured/puck";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";

// Asymmetric bento (never four equal boxes). lg grid is 3x3: tile 1 = 2x2 anchor (photo + longest text),
// tile 2 = tall, tile 3 = wide, tile 4 = text-only inverse. Further tiles repeat the cycle. Mobile: stacked, anchor first.
const SPANS = ["lg:col-span-2 lg:row-span-2", "lg:row-span-2", "sm:col-span-2 lg:col-span-2", ""];

export type BentoProps = {
  eyebrow: string;
  heading: string;
  tiles: { time: string; title: string; body: string; dish: string; image: string }[];
  tone: Tone;
} & Editable;

const blankTile = { time: "", title: "Nouvelle tuile", body: "", dish: "", image: "" };

export function Bento({ eyebrow, heading, tiles, tone, puck, id }: BentoProps) {
  const t = TONES[tone] ?? TONES.default;
  const shown = tiles.filter((x) => x.title || x.time);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-4 py-20 sm:px-6 ${t.section}`}>
      <header className="mx-auto max-w-6xl text-center">
        {eyebrow && <p className={`text-xs font-semibold tracking-[0.35em] uppercase ${t.muted}`}>{eyebrow}</p>}
        {heading && <h2 className="mt-4 text-4xl text-balance sm:text-5xl">{heading}</h2>}
      </header>
      {shown.length > 0 && (
        <ul className="mx-auto mt-12 grid max-w-6xl grid-flow-dense gap-3 sm:grid-cols-2 lg:auto-rows-[minmax(13rem,auto)] lg:grid-cols-3">
          {shown.map((x, i) => {
            const k = i % SPANS.length;
            const inverse = k === 3;
            const anchor = k === 0;
            const wide = k === 2;
            return (
              <li
                key={i}
                className={`motion-card flex flex-col overflow-hidden rounded-[var(--radius)] border p-6 ${wide ? "lg:flex-row" : ""} ${SPANS[k]} ${anchor ? "sm:col-span-2" : ""} ${
                  inverse ? "border-primary bg-primary text-primary-foreground" : `border-primary/40 ${t.card}`
                }`}
              >
                {x.image && !inverse && (
                  <div
                    className={`motion-media -mx-6 -mt-6 mb-6 overflow-hidden ${anchor ? "lg:min-h-0 lg:flex-1" : ""} ${
                      wide ? "lg:my-[-1.5rem] lg:mr-6 lg:ml-[-1.5rem] lg:w-1/2 lg:shrink-0" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                    <img
                      src={x.image}
                      alt={typeof x.title === "string" ? x.title : ""}
                      loading="lazy"
                      className={`w-full object-cover ${anchor || wide ? "aspect-[16/9] lg:aspect-auto lg:h-full" : "aspect-[16/9] lg:aspect-[4/5]"}`}
                    />
                  </div>
                )}
                <div className={`flex flex-col ${anchor ? "" : "flex-1"}`}>
                  {x.time && (
                    <p className="site-heading flex items-center gap-3 tabular-nums">
                      <span className={anchor ? "text-5xl" : "text-3xl"}>{x.time}</span>
                      <span aria-hidden className="h-px flex-1 bg-current opacity-40" />
                    </p>
                  )}
                  <h3 className={`mt-3 text-balance ${anchor ? "text-2xl sm:text-3xl" : "text-xl"}`}>{x.title}</h3>
                  {x.body && <p className={`mt-2 text-pretty ${inverse ? "" : t.muted}`}>{x.body}</p>}
                  {x.dish && <p className="mt-auto pt-4 text-sm italic">{x.dish}</p>}
                  {editing && <ItemActions id={id} prop="tiles" index={tiles.indexOf(x)} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="tiles" blank={blankTile} addLabel="+ Ajouter une tuile" /></div>}
    </section>
  );
}

export const BentoConfig: ComponentConfig<BentoProps> = {
  label: "Bento",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    tiles: {
      type: "array",
      label: "Tiles (1st = large, 2nd = tall, 3rd = wide, 4th = colored)",
      arrayFields: {
        time: { type: "text", label: "Time / label (e.g. 7 h)", contentEditable: true },
        title: { type: "text", label: "Title", contentEditable: true },
        body: { type: "textarea", label: "Text", contentEditable: true },
        dish: { type: "text", label: "Dish of the moment", contentEditable: true },
        image: { type: "text", label: "Image URL (not shown on the 4th tile)" },
      },
      defaultItemProps: blankTile,
      getItemSummary: (item) => [item.time, item.title].filter(Boolean).join(" · ") || "Tuile",
    },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Une journée",
    heading: "Du premier café au dernier service",
    tiles: [
      { time: "7 h", title: "Le matin", body: "Ce qui se passe à cette heure-là.", dish: "", image: "" },
      { time: "12 h", title: "Le midi", body: "", dish: "", image: "" },
      { time: "19 h", title: "Le soir", body: "", dish: "", image: "" },
      { time: "23 h", title: "La nuit", body: "", dish: "", image: "" },
    ],
    tone: "default",
  },
  render: Bento,
};
