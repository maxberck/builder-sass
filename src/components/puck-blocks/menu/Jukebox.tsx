import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// The jukebox (Le Bibelot signature): each dish on a jukebox title strip — selection code on the left,
// A side (the dish) over B side (what comes with it), split by a dashed rule, price on the right.
// The uniform strip grid is the style's card treatment (LayoutSpec), not a fallback. Hover: warm tint (motion-card).
export type JukeboxStrip = { code: string; title: string; subtitle: string; price: string };
export type JukeboxProps = { eyebrow: string; heading: string; intro: string; strips: JukeboxStrip[]; footnote: string; tone: Tone } & Editable;

const blankStrip: JukeboxStrip = { code: "", title: "Nouveau titre", subtitle: "", price: "" };

export function Jukebox({ eyebrow, heading, intro, strips, footnote, tone, puck, id }: JukeboxProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (strips ?? []).filter((s) => s.title);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-6xl text-center">
        {eyebrow && <p className="text-xs font-bold tracking-[0.3em] text-primary uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-2 text-5xl text-balance sm:text-6xl">{heading}</h2>}
        {intro && <p className={`mx-auto mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        <ul className="mx-auto mt-12 grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <li key={i} className="motion-card flex overflow-hidden rounded-[var(--radius)] border-2 border-primary bg-card text-card-foreground">
              <span className="grid w-14 shrink-0 place-items-center bg-primary font-mono text-lg font-bold text-primary-foreground">{s.code}</span>
              <div className="min-w-0 flex-1 px-4 py-3">
                <p className="site-heading text-xl leading-tight">{s.title}</p>
                <p className="mt-2 border-t border-dashed border-primary/50 pt-2 text-sm text-muted-foreground">{s.subtitle}</p>
                {editing && <ItemActions id={id} prop="strips" index={strips.indexOf(s)} />}
              </div>
              {s.price && <span className="shrink-0 self-center pr-4 font-bold tabular-nums">{s.price}</span>}
            </li>
          ))}
        </ul>
      )}
      {editing && <div className="mx-auto mt-4 max-w-6xl"><ItemActions id={id} prop="strips" blank={blankStrip} addLabel="+ Ajouter un titre" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-2xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const JukeboxConfig: ComponentConfig<JukeboxProps> = {
  label: "Jukebox",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    strips: {
      type: "array",
      label: "Title strips",
      arrayFields: {
        code: { type: "text", label: "Code (A1)", contentEditable: true },
        title: { type: "text", label: "A side (dish)", contentEditable: true },
        subtitle: { type: "text", label: "B side (served with)", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
      },
      defaultItemProps: blankStrip,
      getItemSummary: (item) => [item.code, item.title].filter(Boolean).join(" · ") || "Titre",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Au juke-box",
    heading: "Choisissez votre titre",
    intro: "",
    strips: [{ code: "A1", title: "Croque au fromage", subtitle: "salade, cornichons", price: "" }],
    footnote: "",
    tone: "default",
  },
  render: Jukebox,
};
