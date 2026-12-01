import type { ReactNode, JSX } from "react";
import type { ContactFormProps } from "@/components/puck-blocks/contact/ContactForm";
import type { FieldsLook } from "@/components/puck-blocks/contact/ContactFormFields";
import { TONES, Heading } from "@/components/puck-blocks/tokens/tones";

// Underline only: the focus mark is a ring-coloured shadow under the line (no layout shift).
export const underline = "w-full border-0 border-b border-current/40 bg-transparent px-0 py-2 outline-none focus-visible:border-current focus-visible:shadow-[0_2px_0_var(--ring)]";
export const boxed = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

type Ctx = {
  p: ContactFormProps;
  t: (typeof TONES)[keyof typeof TONES];
  btn: string;
  fields: (inputClass: string, buttonClass: string, look?: FieldsLook) => JSX.Element;
  section: (inner: ReactNode, pad?: string) => JSX.Element;
};

// What the layout files share: the block's props and the parts several layouts draw.
export function contactContext({ p, t, btn, fields, section }: Ctx) {
  const { heading, intro, tone } = p;
  const highlights = p.highlights ?? [];
  const h = (cls: string) => <Heading level={p.headingLevel} className={`text-balance ${cls}`}>{heading}</Heading>;
  const lede = (cls = "") => intro && <p className={`max-w-prose text-pretty ${t.muted} ${cls}`}>{intro}</p>;
  const notes = p.highlights ?? [];
  const list = (cls: string, row = "") =>
    notes.length > 0 && (
      <dl className={cls}>
        {notes.map((n, i) => (
          <div key={i} className={row}>
            <dt className="font-semibold">{n.title}</dt>
            <dd className={`text-sm ${t.muted}`}>{n.description}</dd>
          </div>
        ))}
      </dl>
    );
  const line = "w-full rounded-none border-0 border-b border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-current focus-visible:shadow-[0_2px_0_var(--ring)]";
  const box = "w-full rounded-[var(--radius)] border border-current/50 bg-transparent px-3 py-2 outline-none focus-visible:border-current focus-visible:ring-2 focus-visible:ring-ring";
  return { p, t, btn, fields, section, heading, intro, tone, highlights, h, lede, list, notes, line, box };
}
export type ContactContext = ReturnType<typeof contactContext>;
