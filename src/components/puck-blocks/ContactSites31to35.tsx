import type { JSX } from "react";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactSites21to25";
import { Heading } from "./tones";
import { DAMASK, GILT, Scroll } from "./Salon";
import { Balloon } from "./Planche";
import { Drips } from "./Tally";
import { Face } from "./Stickers";
import { PhotoCorners } from "./Album";
import { contactSites36to45 } from "./ContactSites36to45";

// ContactForm layouts for sites 31-35 (uxplanet-style-architect §2, column 4). ContactSites26to30.tsx chains here from its default.
// gilt    = Baroque: the form as a painting — a card inside a carved gilt frame on damask, notes as Roman-numbered cartels.
// balloon = Pop Art: notes in speech balloons, the form in a black-bordered panel with a yellow caption heading, boxed inputs.
// stencil = Graffiti: stencil-caps captions, thick underline inputs on the dark wall, heading with drips.
// puffy   = Kawaii: soft pill inputs on a rounded card, notes as chips with a tiny face.
// mounted = Scrapbook: the form on an album page held by photo corners, typed captions, notes as ink-stamped entries.

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export function contactSites31to35(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  switch (layout) {
    case "gilt":
      return section(
        <div data-ornament="shape" className={`mx-auto max-w-4xl bg-muted p-4 sm:p-10 ${DAMASK}`}>
          <div data-ornament="shape" className={GILT}>
            <div className="border-4 border-double border-ring/80 bg-card px-6 py-10 text-card-foreground sm:px-12">
              <Scroll className="mx-auto h-6 w-28 text-ring" />
              <Heading level={p.headingLevel} className="site-heading mt-3 text-center text-4xl text-balance sm:text-5xl">{heading}</Heading>
              {intro && <p className="mx-auto mt-4 max-w-xl text-center text-pretty text-muted-foreground">{intro}</p>}
              {highlights.length > 0 && (
                <ol className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
                  {highlights.map((h, i) => (
                    <li key={i} className="border border-ring/60 px-3 py-2 text-center">
                      <span className="site-heading text-ring italic">{ROMAN[i] ?? i + 1}</span>
                      <p className="text-sm tracking-[0.15em] uppercase [font-variant:small-caps]">{h.title}</p>
                      <p className="text-sm text-muted-foreground">{h.description}</p>
                    </li>
                  ))}
                </ol>
              )}
              <div className="mx-auto mt-10 max-w-2xl">
                {fields("w-full border-0 border-b border-ring bg-transparent px-0 py-2 outline-none focus-visible:border-b-2 focus-visible:border-primary", `justify-self-center rounded-none px-6 sm:px-10 tracking-[0.2em] uppercase ${btn}`, {
                  formClass: "grid gap-6 sm:grid-cols-2",
                  fieldClass: "grid gap-1",
                  captionClass: "text-xs tracking-[0.2em] uppercase [font-variant:small-caps]",
                })}
              </div>
            </div>
          </div>
        </div>,
        "py-20",
      );
    case "balloon":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-5xl text-balance uppercase sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 space-y-6">
                {highlights.map((h, i) => (
                  <li key={i}><Balloon className="max-w-xs text-left"><span className="uppercase">{h.title}</span> <span className="font-normal">{h.description}</span></Balloon></li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-4 border-foreground bg-card text-card-foreground">
            <p className="w-fit border-r-[3px] border-b-[3px] border-foreground bg-muted px-3 py-1.5 font-bold text-foreground uppercase">Au comptoir</p>
            <div className="p-6 sm:p-8">
              {fields("w-full rounded-none border-[3px] border-foreground bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none border-[3px] border-foreground px-8 font-bold uppercase ${btn}`, {
                captionClass: "font-bold uppercase",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
    case "stencil":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-5xl text-balance sm:text-6xl">{heading}</Heading>
            <Drips className="max-w-xs text-primary" />
            {intro && <p className={`mt-6 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 divide-y-2 divide-current/20 border-y-2 border-current/20">
                {highlights.map((h, i) => (
                  <li key={i} className="py-3">
                    <p className="font-mono text-sm font-bold tracking-[0.25em] uppercase">{h.title}</p>
                    <p className={`text-sm ${t.muted}`}>{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fields("w-full border-0 border-b-4 border-current/50 bg-transparent px-0 py-2 font-mono outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 font-mono font-bold tracking-[0.25em] uppercase ${btn}`, {
            formClass: "grid content-start gap-7 sm:grid-cols-2",
            fieldClass: "grid gap-1",
            captionClass: "font-mono text-xs font-bold tracking-[0.3em] uppercase",
          })}
        </div>,
        "py-20",
      );
    case "puffy":
      return section(
        <div className="mx-auto max-w-3xl rounded-[2rem] border-2 border-border bg-card px-6 py-10 text-center text-card-foreground sm:px-12">
          <span aria-hidden className="mx-auto grid size-16 place-items-center rounded-full bg-muted text-foreground"><Face mood="smile" className="h-7 w-12" /></span>
          <Heading level={p.headingLevel} className="site-heading mt-4 text-4xl text-balance sm:text-5xl">{heading}</Heading>
          {intro && <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {highlights.map((h, i) => (
                <li key={i} className="rounded-full bg-muted px-4 py-2 text-sm text-foreground"><strong className="font-medium">{h.title}</strong> · {h.description}</li>
              ))}
            </ul>
          )}
          <div className="mt-8 text-left">
            {fields("w-full rounded-full border-2 border-border bg-background px-5 py-2.5 text-foreground outline-none focus-visible:border-ring", `justify-self-center rounded-full px-10 ${btn}`, {
              captionClass: "pl-4",
              fullClass: "sm:col-span-2 [&_textarea]:rounded-[1.5rem]",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "mounted":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 space-y-4 border-l-2 border-dashed border-primary/60 pl-4">
                {highlights.map((h, i) => (
                  <li key={i}>
                    <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">{h.title}</p>
                    <p>{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="relative rounded-[var(--radius)] bg-card p-6 text-card-foreground sm:p-10">
            <PhotoCorners className="text-foreground/60" />
            {fields("w-full border-0 border-b border-dashed border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-solid focus-visible:border-primary", `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "site-heading text-sm",
            })}
          </div>
        </div>,
        "py-20",
      );
    default:
      return contactSites36to45(layout, { p, t, btn, fields, section });
  }
}
