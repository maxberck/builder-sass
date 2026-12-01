import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The cast (Bavard signature, Anthropomorphic #7): the week's vegetables as a 1930s cartoon programme — each one drawn as a
// rubber-hose character (pie-cut eyes, hose arms, white gloves, big shoes), its role, its line, and the dish it plays in.
// Hover: brutal preset (ink press on the row).
export const BODIES = ["round", "long", "leaf", "bulb"] as const;
export type Body = (typeof BODIES)[number];
export const bodyOf = (v: unknown): Body => (BODIES.includes(v as Body) ? (v as Body) : "round");

export type CastMember = { name: string; role: string; line: string; dish: string; price: string; body: Body };
export type CastProps = { eyebrow: string; heading: string; intro: string; characters: CastMember[]; footnote: string; tone: Tone } & Editable;

const FILLS = ["fill-primary", "fill-ring", "fill-muted"];

/** One rubber-hose character. Stroke = currentColor (the ink); gloves and eye whites take the card colour. Decorative. */
export function Character({ body = "round", fill = 0, className = "h-28 w-24" }: { body?: Body; fill?: number; className?: string }) {
  const f = FILLS[fill % FILLS.length];
  const b = bodyOf(body);
  const shape = {
    round: <circle cx="40" cy="50" r="24" />,
    long: <rect x="27" y="16" width="26" height="62" rx="13" />,
    leaf: <path d="M40 26c16 0 27 10 27 25S56 76 40 76 13 66 13 51s11-25 27-25Z" />,
    bulb: <path d="M40 20c20 12 26 40 0 58C14 60 20 32 40 20Z" />,
  }[b];
  return (
    <svg aria-hidden viewBox="0 0 80 110" className={className}>
      <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* hose arms and legs first, so the body overlaps their roots */}
        <path d="M18 52c-12 2-14 14-8 20M62 52c12-4 16-16 10-24" fill="none" />
        <path d="M33 74c-2 12-4 18-10 22M47 74c2 12 4 18 10 22" fill="none" />
        <ellipse cx="19" cy="98" rx="9" ry="5" className="fill-current" />
        <ellipse cx="61" cy="98" rx="9" ry="5" className="fill-current" />
        <g className={f}>{shape}</g>
        {b === "leaf" && <path d="M40 26c-6-10-2-18 0-20 2 2 6 10 0 20Zm0 0c-10-6-18-4-20-2 4 4 12 6 20 2Zm0 0c10-6 18-4 20-2-4 4-12 6-20 2Z" className="fill-ring" />}
        <circle cx="10" cy="74" r="6" className="fill-card" />
        <circle cx="72" cy="27" r="6" className="fill-card" />
        <ellipse cx="33" cy="45" rx="5" ry="7" className="fill-card" />
        <ellipse cx="47" cy="45" rx="5" ry="7" className="fill-card" />
      </g>
      {/* pie-cut pupils */}
      <path d="M33 43v5h-3a3 4 0 1 1 3-5Zm14 0v5h-3a3 4 0 1 1 3-5Z" className="fill-current" />
      <path d="M33 57c4 4 10 4 14 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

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
