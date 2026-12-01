import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { BODIES, type Body, Character } from "@/components/puck-blocks/surfaces/cast";

// The cast (Bavard signature, Anthropomorphic #7): the week's vegetables as a 1930s cartoon programme — each one drawn as a
export type CastMember = { name: string; role: string; line: string; dish: string; price: string; body: Body };
export type CastProps = { eyebrow: string; heading: string; intro: string; characters: CastMember[]; footnote: string; tone: Tone } & Editable;

const blank: CastMember = { name: "Nouveau personnage", role: "", line: "", dish: "", price: "", body: "round" };

export function Cast({ eyebrow, heading, intro, characters, footnote, tone, puck, id }: CastProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (characters ?? []).filter((c) => c.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          {eyebrow && <p className="w-fit rounded-full border-2 border-current px-3 py-0.5 text-sm font-semibold uppercase">{eyebrow}</p>}
          {heading && <h2 className="mt-4 text-5xl leading-none text-balance uppercase sm:text-6xl">{heading}</h2>}
          {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
        </header>
        {list.length > 0 && (
          <ol className="mt-12 grid gap-x-10 border-t-[3px] border-current lg:grid-cols-2">
            {list.map((c, i) => (
              <li key={i} className="motion-card grid grid-cols-[5.5rem_1fr] items-center gap-5 border-b-[3px] border-current py-5 sm:grid-cols-[6.5rem_1fr_auto]">
                <Character body={c.body} fill={i} className="h-28 w-[5.5rem] sm:w-[6.5rem]" />
                <div className="min-w-0">
                  <h3 className="site-heading text-2xl leading-none uppercase">{c.name}</h3>
                  {c.role && <p className={`mt-1 text-sm italic ${t.muted}`}>{c.role}</p>}
                  {c.line && <p className="mt-2 text-pretty">« {c.line} »</p>}
                  {c.dish && <p className="mt-2 text-sm font-semibold">Joue dans : {c.dish}</p>}
                  {c.price && <p className="site-heading mt-1 text-xl sm:hidden">{c.price}</p>}
                  {editing && <ItemActions id={id} prop="characters" index={characters.indexOf(c)} />}
                </div>
                {c.price && <p className="site-heading hidden text-2xl tabular-nums sm:block">{c.price}</p>}
              </li>
            ))}
          </ol>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="characters" blank={blank} addLabel="+ Ajouter un personnage" /></div>}
        {footnote && <p className={`mt-8 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const CastConfig: ComponentConfig<CastProps> = {
  label: "Personnages",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    characters: {
      type: "array",
      label: "Characters (the week's vegetables)",
      arrayFields: {
        name: { type: "text", label: "Character", contentEditable: true },
        role: { type: "text", label: "Role", contentEditable: true },
        line: { type: "textarea", label: "Line", contentEditable: true },
        dish: { type: "text", label: "Plays in (dish)", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        body: { type: "select", label: "Body", options: BODIES.map((b) => ({ label: b, value: b })) },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.name || "Personnage",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Cette semaine",
    heading: "La distribution",
    intro: "",
    characters: [{ name: "Monsieur Poireau", role: "le grand sec", line: "Je fonds en vingt minutes.", dish: "Velouté poireau-pomme de terre", price: "6 €", body: "long" }],
    footnote: "",
    tone: "default",
  },
  render: Cast,
};
