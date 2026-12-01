import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "./editing";
import { TONES, toneField, type Tone } from "./tones";

// The sticker sheet (Usagi signature, Kawaii #35): today's pastries as die-cut stickers on one sheet — each a soft shape with a
// tiny face, its name and price. A sold-out pastry (status with « épuis ») has been peeled off: only its dashed die-cut line and
// « Épuisé » remain, the name struck. Hover: warm preset (sticker takes a pink tint, nothing lifts).
export const SHAPES = ["round", "cloud", "bun"] as const;
export type StickerShape = (typeof SHAPES)[number];
export const FACES = ["smile", "sleepy", "wink"] as const;
export type Mood = (typeof FACES)[number];
export type Sticker = { name: string; note: string; price: string; shape: StickerShape; face: Mood; status: string };
export type StickersProps = { eyebrow: string; heading: string; intro: string; stickers: Sticker[]; footnote: string; tone: Tone } & Editable;

export const stickerShape = (v: unknown): StickerShape => (SHAPES.includes(v as StickerShape) ? (v as StickerShape) : "round");
export const stickerFace = (v: unknown): Mood => (FACES.includes(v as Mood) ? (v as Mood) : "smile");
const peeled = (s: unknown) => typeof s === "string" && /épuis/i.test(s);
const SHAPE: Record<StickerShape, string> = {
  round: "rounded-full",
  cloud: "rounded-[42%_58%_46%_54%/58%_44%_56%_42%]",
  bun: "rounded-t-[50%_60%] rounded-b-[1.25rem]",
};

/** A tiny face: two eyes, blush, mouth. Stroke = currentColor, decorative. */
export function Face({ mood = "smile", className = "h-8 w-14" }: { mood?: Mood; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 56 32" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        {mood === "sleepy" ? <path d="M12 12q4 3 8 0M36 12q4 3 8 0" /> : <circle cx="16" cy="12" r="1.8" fill="currentColor" />}
        {mood === "wink" && <path d="M36 12q4-3 8 0" />}
        {mood === "smile" && <circle cx="40" cy="12" r="1.8" fill="currentColor" />}
        <path d="M24 20q4 4 8 0" />
      </g>
      <ellipse cx="9" cy="20" rx="4" ry="2.5" className="fill-primary/35" />
      <ellipse cx="47" cy="20" rx="4" ry="2.5" className="fill-primary/35" />
    </svg>
  );
}

const blankSticker: Sticker = { name: "Nouvelle douceur", note: "", price: "", shape: "round", face: "smile", status: "" };

export function Stickers({ eyebrow, heading, intro, stickers, footnote, tone, puck, id }: StickersProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (stickers ?? []).filter((s) => s.name);
  const editing = puck?.isEditing && id;
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <header className="mx-auto max-w-2xl text-center">
        {eyebrow && <p className="mx-auto w-fit rounded-full bg-muted px-4 py-1 text-sm text-foreground">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{heading}</h2>}
        {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
      </header>
      {list.length > 0 && (
        // The sheet: backing paper with a peel tab in the corner.
        <ul className="relative mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 rounded-[var(--radius)] border-2 border-dashed border-border bg-card p-6 text-card-foreground sm:grid-cols-3 sm:p-10 lg:grid-cols-4">
          <span aria-hidden className="absolute -top-px -right-px size-10 rounded-tr-[var(--radius)] rounded-bl-[var(--radius)] bg-muted" />
          {list.map((s, i) => {
            const off = peeled(s.status);
            return (
              <li key={i} className="flex flex-col items-center text-center">
                <div className={`grid aspect-square w-full max-w-36 place-items-center ${SHAPE[stickerShape(s.shape)]} ${off ? "border-2 border-dashed border-muted-foreground/60" : "motion-card border-[6px] border-background bg-muted text-foreground outline-2 outline-border"}`}>
                  {off ? <span className="text-sm text-muted-foreground">Épuisé</span> : <Face mood={stickerFace(s.face)} />}
                </div>
                <h3 className={`site-heading mt-3 text-lg ${off ? "line-through opacity-60" : ""}`}>{s.name}</h3>
                {s.note && <p className="text-sm text-pretty text-muted-foreground">{s.note}</p>}
                {s.price && <p className="mt-1 rounded-full bg-primary px-3 py-0.5 text-sm text-primary-foreground tabular-nums">{s.price}</p>}
                {s.status && !off && <p className="mt-1 text-xs text-muted-foreground">{s.status}</p>}
                {editing && <ItemActions id={id} prop="stickers" index={stickers.indexOf(s)} />}
              </li>
            );
          })}
        </ul>
      )}
      {editing && <div className="mx-auto mt-4 max-w-5xl"><ItemActions id={id} prop="stickers" blank={blankSticker} addLabel="+ Ajouter un sticker" /></div>}
      {footnote && <p className={`mx-auto mt-8 max-w-2xl text-center text-sm ${t.muted}`}>{footnote}</p>}
    </section>
  );
}

export const StickersConfig: ComponentConfig<StickersProps> = {
  label: "Planche d’autocollants",
  fields: {
    eyebrow: { type: "text", label: "Eyebrow", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    stickers: {
      type: "array",
      label: "Stickers (today's pastries)",
      arrayFields: {
        name: { type: "text", label: "Name", contentEditable: true },
        note: { type: "text", label: "Note", contentEditable: true },
        price: { type: "text", label: "Price", contentEditable: true },
        shape: { type: "select", label: "Shape", options: SHAPES.map((v) => ({ label: v, value: v })) },
        face: { type: "select", label: "Face", options: FACES.map((v) => ({ label: v, value: v })) },
        status: { type: "text", label: "Status (« épuisé » peels it off)" },
      },
      defaultItemProps: blankSticker,
      getItemSummary: (item) => item.name || "Sticker",
    },
    footnote: { type: "text", label: "Footnote", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Aujourd'hui",
    heading: "La planche de stickers",
    intro: "",
    stickers: [{ name: "Melonpan", note: "", price: "2,80 €", shape: "bun", face: "smile", status: "" }, { name: "Daifuku", note: "", price: "3 €", shape: "round", face: "sleepy", status: "épuisé" }],
    footnote: "",
    tone: "default",
  },
  render: Stickers,
};
