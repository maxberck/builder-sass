import type { JSX, ReactNode } from "react";
import type { FieldsLook } from "./ContactFormFields";
import type { ContactFormLayout, ContactFormProps } from "./ContactForm";
import { Heading, type TONES } from "./tones";
import { contactSites26to30 } from "./ContactSites26to30";

// ContactForm layouts for sites 21-25 (uxplanet-style-architect §2, column 4). ContactForm.tsx imports this file.
// draft    = Conceptual Sketch: circled numbered notes, the form on graph paper with dashed underlines.
// postcard = Kitsch: postcard back, souvenir-label notes left, stamp + dotted ruled fields right, pill submit.
// blocks   = Bauhaus: hard 2px frame, header with circle / square / triangle, shape-marked notes, boxed 0px inputs.
// poster   = Mixed Media: heading on a torn pasted strip, notes as photocopied tickets, boxed mono inputs on a grained wall.
// lot      = Shabby Chic: auction order slip, notes as numbered articles, dotted underlines, pill submit.

export type Ctx = {
  p: ContactFormProps;
  t: (typeof TONES)[keyof typeof TONES];
  btn: string;
  fields: (inputClass: string, buttonClass: string, look?: FieldsLook) => JSX.Element;
  section: (inner: ReactNode, pad?: string) => JSX.Element;
};

const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";
const SHAPES = ["rounded-full bg-primary", "bg-muted ring-1 ring-current/30", "bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]"];
const dotted = "w-full border-0 border-b border-dotted border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-solid focus-visible:border-primary";

export function contactSites21to25(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  switch (layout) {
    case "draft":
      return section(
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mt-8 space-y-4">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-3">
                    <span aria-hidden className="site-heading grid size-7 place-items-center rounded-full border border-primary text-sm text-primary">{i + 1}</span>
                    <p><strong className="site-heading font-normal">{h.title}</strong> <span className={`text-sm ${t.muted}`}>{h.description}</span></p>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {/* Graph paper behind the form. */}
          <div className="border border-current/20 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[length:20px_20px] p-6 sm:p-8">
            {fields("w-full border-0 border-b border-dashed border-current/60 bg-transparent px-0 py-2 outline-none focus-visible:border-solid focus-visible:border-primary", `justify-self-start rounded-none ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "site-heading text-primary",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "postcard":
      return section(
        <div className="mx-auto grid max-w-5xl gap-10 rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground sm:p-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
          <div className="md:pr-10">
            <Heading level={p.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className="mt-4 text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {highlights.map((h, i) => (
                  <li key={i} className="rounded-full bg-muted px-3 py-1.5 text-sm text-foreground"><strong>{h.title}</strong> · {h.description}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="md:pl-10">
            <span aria-hidden className="site-perforated mb-4 ml-auto block aspect-[4/5] w-16 bg-primary" />
            {fields(dotted, `justify-self-end rounded-full px-8 ${btn}`, {
              formClass: "grid gap-5",
              fieldClass: "grid gap-1",
              captionClass: "text-xs font-bold tracking-[0.15em] uppercase",
              fullClass: "",
            })}
          </div>
        </div>,
      );
    case "blocks":
      return section(
        <div className="mx-auto max-w-5xl border-2 border-current">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-current p-5">
            <Heading level={p.headingLevel} className="text-3xl font-bold uppercase sm:text-4xl">{heading}</Heading>
            <div aria-hidden data-ornament="" className="flex gap-2">{SHAPES.map((s) => <span key={s} className={`size-6 ${s}`} />)}</div>
          </div>
          <div className="grid lg:grid-cols-[1fr_1.5fr]">
            <div className="border-b-2 border-current p-6 lg:border-r-2 lg:border-b-0">
              {intro && <p className={`text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <ul className="mt-6 space-y-4">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden data-ornament="" className={`mt-1 size-4 shrink-0 ${SHAPES[i % 3]}`} />
                      <p><strong className="font-semibold uppercase">{h.title}</strong> <span className={`block text-sm ${t.muted}`}>{h.description}</span></p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="p-6">
              {fields("w-full rounded-none border-2 border-current bg-background px-3 py-2 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", `justify-self-start rounded-none px-8 font-semibold tracking-[0.15em] uppercase ${btn}`, {
                formClass: "grid gap-4 sm:grid-cols-2",
                fieldClass: "grid gap-1.5",
                captionClass: "text-xs font-semibold tracking-[0.2em] uppercase",
              })}
            </div>
          </div>
        </div>,
      );
    case "poster":
      return section(
        <div className="site-grain mx-auto max-w-5xl">
          <Heading level={p.headingLevel} data-ornament="shape" className={`site-heading inline-block -rotate-1 bg-primary px-4 pt-2 text-4xl text-primary-foreground uppercase sm:text-6xl ${TORN}`}>{heading}</Heading>
          {intro && <p className={`mt-6 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            {highlights.length > 0 ? (
              <ul className="space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className={`bg-card px-4 py-3 font-mono text-sm text-card-foreground ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                    <span className="text-primary uppercase">{h.title}</span> {h.description}
                  </li>
                ))}
              </ul>
            ) : <span />}
            {fields("w-full rounded-[var(--radius)] border border-input bg-card px-3 py-2 font-mono text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", `justify-self-start rounded-none px-8 tracking-[0.15em] uppercase ${btn}`, {
              formClass: "grid gap-4 sm:grid-cols-2",
              fieldClass: "grid gap-1.5",
              captionClass: "font-mono text-xs uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "lot":
      return section(
        <div className="mx-auto max-w-3xl rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground sm:p-10">
          <Heading level={p.headingLevel} className="site-heading text-center text-4xl text-balance sm:text-5xl">{heading}</Heading>
          <span aria-hidden data-ornament="" className="mx-auto mt-4 block h-3 w-32 bg-[radial-gradient(circle,var(--primary)_1.5px,transparent_2px)] bg-[length:10px_10px] opacity-60" />
          {intro && <p className="mx-auto mt-4 max-w-xl text-center text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <ol className="mt-8 divide-y divide-border border-y border-border">
              {highlights.map((h, i) => (
                <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-3 py-3">
                  <span className="text-sm tracking-[0.15em] text-muted-foreground uppercase">Art. {i + 1}</span>
                  <p><strong className="font-semibold">{h.title}</strong> <span className="italic">{h.description}</span></p>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-10">
            {fields(dotted, `justify-self-center rounded-full px-10 ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "site-heading italic",
            })}
          </div>
        </div>,
      );
    default:
      return contactSites26to30(layout, { p, t, btn, fields, section });
  }
}
