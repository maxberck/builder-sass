import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { Character } from "@/components/puck-blocks/surfaces/cast";
import { STEPS } from "@/components/puck-blocks/surfaces/glyphs";
import { RINGS } from "@/components/puck-blocks/surfaces/lineup";
import { Balloon } from "@/components/puck-blocks/surfaces/planche";
import { stripes } from "@/components/puck-blocks/surfaces/quarts";
import { Face } from "@/components/puck-blocks/surfaces/stickers";
import { Drips } from "@/components/puck-blocks/surfaces/tally";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { type ContactContext } from "./context";

// ContactForm layouts: Cartoon / BD, Pixel art, Graffiti / Punk, Op art / Psychédélique.
// balloon = Pop Art: notes in speech balloons, the form in a black-bordered panel with a yellow caption heading, boxed inputs.
// puffy   = Kawaii: soft pill inputs on a rounded card, notes as chips with a tiny face.
// titlecard = Anthropomorphic: notes on a cartoon title banner, a character beside the form, thick rounded ink inputs.
// dialog   = Pixel Art: RPG text box in a stepped frame, ▶ notes and captions, hard boxed inputs.
// stencil = Graffiti: stencil-caps captions, thick underline inputs on the dark wall, heading with drips.
// groove    = Psychedelia: form card in a vibrating ring frame, pill inputs, notes as round chips.
// checker  = Op Art: striped header bar, notes in black / white alternating cells, boxed 0px inputs.

export function contactIllustrated(layout: ContactFormLayout, { section, p, heading, intro, t, highlights, fields, btn }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Cartoon / BD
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
    case "titlecard":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div className="relative">
            <div className="w-fit max-w-full border-[3px] border-foreground bg-primary px-5 sm:px-8 py-3 text-primary-foreground [clip-path:polygon(0_0,100%_0,95%_50%,100%_100%,0_100%,5%_50%)]">
              <Heading level={p.headingLevel} className="site-heading px-2 text-3xl uppercase sm:px-3 sm:text-5xl">{heading}</Heading>
            </div>
            {intro && <p className={`mt-5 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className="rounded-[var(--radius)] border-[3px] border-foreground bg-card px-4 py-3 text-card-foreground">
                    <p className="font-semibold uppercase">{h.title}</p>
                    <p className="text-sm">{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
            <Character body="bulb" fill={1} className="mt-6 hidden h-32 w-28 lg:block" />
          </div>
          {fields("w-full rounded-[var(--radius)] border-[3px] border-foreground bg-card px-4 py-2.5 text-card-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-full border-[3px] border-foreground px-8 font-semibold uppercase ${btn}`, {
            captionClass: "font-semibold uppercase",
          })}
        </div>,
        "py-20",
      );
    // Pixel art
    case "dialog":
      return section(
        <div className={`m-3 mx-auto max-w-4xl bg-card p-6 text-card-foreground sm:p-10 ${STEPS}`}>
          <Heading level={p.headingLevel} className="site-heading text-4xl sm:text-5xl">{heading}</Heading>
          {intro && <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-6 space-y-2 font-mono text-sm">
              {highlights.map((h, i) => (
                <li key={i}><span aria-hidden className="text-primary">▶ </span><span className="text-ring uppercase">{h.title}</span> {h.description}</li>
              ))}
            </ul>
          )}
          <div className="mt-8 border-t-4 border-dotted border-border pt-8">
            {fields("w-full rounded-none border-2 border-foreground bg-background px-3 py-2 font-mono text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 font-mono uppercase ${btn}`, {
              formClass: "grid gap-5 sm:grid-cols-2",
              fieldClass: "grid gap-1.5",
              captionClass: "font-mono text-xs uppercase before:text-primary before:content-['▶_']",
            })}
          </div>
        </div>,
        "py-20",
      );
    // Graffiti / Punk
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
    // Op art / Psychédélique
    case "groove":
      return section(
        <div data-ornament="shape" className={`mx-auto max-w-4xl rounded-[calc(var(--radius)*2)] p-3 sm:p-5 ${RINGS}`}>
          <div className="rounded-[var(--radius)] bg-card px-6 py-10 text-card-foreground sm:px-12">
            <Heading level={p.headingLevel} className="site-heading text-center text-5xl text-balance text-primary [text-shadow:3px_3px_0_var(--ring)] sm:text-6xl">{heading}</Heading>
            {intro && <p className="mx-auto mt-4 max-w-xl text-center text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 flex flex-wrap justify-center gap-2">
                {highlights.map((h, i) => (
                  <li key={i} className="rounded-full border-2 border-ring px-4 py-1.5 text-sm"><strong className="font-semibold">{h.title}</strong> {h.description}</li>
                ))}
              </ul>
            )}
            <div className="mt-8">
              {fields("w-full rounded-full border-2 border-border bg-background px-5 py-2.5 text-foreground outline-none focus-visible:border-ring", `justify-self-center rounded-full px-10 ${btn}`, {
                captionClass: "pl-4",
                fullClass: "sm:col-span-2 [&_textarea]:rounded-[var(--radius)]",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
    case "checker":
      return section(
        <div className="mx-auto max-w-6xl border-2 border-foreground">
          <div aria-hidden data-ornament="" className="h-6 border-b-2 border-foreground" style={stripes(10)} />
          <div className="grid gap-10 bg-card p-6 text-card-foreground sm:p-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <Heading level={p.headingLevel} className="site-heading text-4xl font-bold uppercase sm:text-5xl">{heading}</Heading>
              {intro && <p className="mt-4 max-w-md text-pretty text-muted-foreground">{intro}</p>}
              {highlights.length > 0 && (
                <dl className="mt-6 grid border-2 border-foreground">
                  {highlights.map((h, i) => (
                    <div key={i} className={`px-4 py-3 ${i % 2 ? "bg-foreground text-background" : "bg-background text-foreground"}`}>
                      <dt className="text-sm font-bold uppercase">{h.title}</dt>
                      <dd className="text-sm">{h.description}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {fields("w-full rounded-none border-2 border-foreground bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-10 font-bold uppercase ${btn}`, {
              captionClass: "text-sm font-bold tracking-[0.15em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    default:
      return null;
  }
}
