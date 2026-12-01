import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// Today's edition (Bistrot L'Édition signature, Editorial Interface): the day's dishes set as the front page of a paper —
// a dateline rule, the lead dish as the main story across the full measure with a drop cap, the others flowing in ruled
// newspaper columns with kicker, headline, lede, price and the cook's byline. Type and rules only. Hover: deco preset.
export type Story = { kicker: string; headline: string; lede: string; price: string; byline: string };
export type EditionProps = { eyebrow: string; dateline: string; heading: string; stories: Story[]; footnote: string; tone: Tone } & Editable;

const blank: Story = { kicker: "", headline: "Nouvel article", lede: "", price: "", byline: "" };

function Article({ s, lead, t }: { s: Story; lead: boolean; t: (typeof TONES)[keyof typeof TONES] }) {
  return (
    <>
      {s.kicker && <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">{s.kicker}</p>}
      <h3 className={`site-heading mt-1 leading-[1.05] text-balance ${lead ? "text-4xl sm:text-6xl" : "text-2xl"}`}>{s.headline}</h3>
      {s.lede && (
        <p className={`mt-3 text-pretty ${lead ? "max-w-prose text-lg first-letter:float-left first-letter:mr-2 first-letter:font-[family-name:var(--site-heading)] first-letter:text-6xl first-letter:leading-[0.8]" : "text-[0.95rem]"}`}>{s.lede}</p>
      )}
      <p className={`mt-3 flex flex-wrap justify-between gap-x-4 text-sm ${t.muted}`}>
        {s.byline && <span className="italic">{s.byline}</span>}
        {s.price && <span className="font-semibold text-foreground tabular-nums">{s.price}</span>}
      </p>
    </>
  );
}

export function Edition({ eyebrow, dateline, heading, stories, footnote, tone, puck, id }: EditionProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (stories ?? []).filter((s) => s.headline);
  const [lead, ...rest] = list;
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        <header className="border-y-4 border-double border-current py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-xs tracking-[0.2em] uppercase">
            {eyebrow && <p>{eyebrow}</p>}
            {dateline && <p className="tabular-nums">{dateline}</p>}
          </div>
          {heading && <h2 className="site-heading mt-2 text-center text-4xl leading-none text-balance sm:text-7xl">{glue(heading, Infinity)}</h2>}
        </header>
        {lead && (
          <article className="motion-card border-b border-current/30 py-8">
            <Article s={lead} lead t={t} />
            {editing && <ItemActions id={id} prop="stories" index={stories.indexOf(lead)} />}
          </article>
        )}
        {rest.length > 0 && (
          <div className="gap-10 pt-8 sm:columns-2 lg:columns-3 [column-rule:1px_solid_color-mix(in_oklab,currentColor_25%,transparent)]">
            {rest.map((s, i) => (
              <article key={i} className="motion-card mb-8 break-inside-avoid border-b border-current/15 pb-6">
                <Article s={s} lead={false} t={t} />
                {editing && <ItemActions id={id} prop="stories" index={stories.indexOf(s)} />}
              </article>
            ))}
          </div>
        )}
        {editing && <div className="mt-4"><ItemActions id={id} prop="stories" blank={blank} addLabel="+ Ajouter un article" /></div>}
        {footnote && <p className={`mt-6 border-t border-current pt-3 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const EditionConfig: ComponentConfig<EditionProps> = {
  label: "Une du jour",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow (paper name)", contentEditable: true },
    dateline: { type: "text", label: "Dateline (number, day)", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    stories: {
      type: "array",
      label: "Stories (the first one leads)",
      arrayFields: {
        kicker: { type: "text", label: "Kicker", contentEditable: true },
        headline: { type: "text", label: "Headline (the dish)", contentEditable: true },
        lede: { type: "textarea", label: "Lede", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        byline: { type: "text", label: "Byline", contentEditable: true },
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.headline || "Article",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "L'Édition du midi",
    dateline: "N° 1 · lundi",
    heading: "Ce midi à la une",
    stories: [{ kicker: "Plat du jour", headline: "Boulettes sauce tomate", lede: "", price: "17 €", byline: "" }],
    footnote: "",
    tone: "default",
  },
  render: Edition,
};
