import type { JSX } from "react";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactSites21to25";
import { Heading } from "./tones";
import { MIST } from "./Spectrum";
import { Character } from "./Cast";
import { SLANT } from "./Toasts";
import { TILEWORK, TileCorners } from "./Azulejos";
import { SPEED } from "./Cronometro";
import { OVERPRINT } from "./Zine";
import { Rosette } from "./Tree";
import { MORRIS } from "./Orchard";
import { RINGS } from "./Lineup";
import { contactSites46to55 } from "./ContactSites46to55";

// ContactForm layouts for sites 36-45 (uxplanet-style-architect §2, column 4). ContactSites31to35.tsx chains here from its default.
// veil      = Ethereal: one pale centred card rising out of mist, hairline inputs, notes as a quiet airy row.
// titlecard = Anthropomorphic: notes on a cartoon title banner, a character beside the form, thick rounded ink inputs.
// agit      = Constructivism: red slanted header plate, notes as numbered black blocks, boxed 0px inputs.
// tile      = Azulejo: form on a glazed card inside a tile border, cobalt captions, notes as tiles.
// dash      = Futurism: speed-line header band, oblique captions, inputs underlined in orange.
// riso      = Risograph: overprinted heading, notes as stamped rows, two-ink dashed inputs.
// folk      = Folk Art: rosette, symmetric heading, notes as paired pills, rounded inputs on cream.
// printed   = Arts & Crafts: form in a double-ruled panel inside a printed leaf border, italic captions.
// groove    = Psychedelia: form card in a vibrating ring frame, pill inputs, notes as round chips.
// facet     = Cubism: slanted note cells, inputs with angular clipped corners, form split asymmetrically.

export function contactSites36to45(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  switch (layout) {
    case "veil":
      return section(
        <div className="mx-auto max-w-3xl">
          <div aria-hidden data-ornament="" className={`h-10 ${MIST}`} />
          <div className="rounded-[var(--radius)] bg-card px-6 py-12 text-center text-card-foreground sm:px-12">
            <Heading level={p.headingLevel} className="site-heading text-5xl font-light text-balance sm:text-6xl">{heading}</Heading>
            {intro && <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <dl className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-10 gap-y-4">
                {highlights.map((h, i) => (
                  <div key={i}>
                    <dt className="text-xs tracking-[0.3em] uppercase">{h.title}</dt>
                    <dd className="mt-1 text-sm text-muted-foreground">{h.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10 text-left">
              {fields("w-full border-0 border-b border-border bg-transparent px-0 py-2 outline-none focus-visible:border-ring", `justify-self-center rounded-full px-10 ${btn}`, {
                captionClass: "text-xs tracking-[0.25em] uppercase",
              })}
            </div>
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
    case "agit":
      return section(
        <div className="mx-auto max-w-6xl">
          <div data-ornament="shape" className={`w-fit max-w-full bg-primary px-6 py-3 text-primary-foreground sm:px-10 ${SLANT}`}>
            <Heading level={p.headingLevel} className="site-heading text-4xl font-bold uppercase sm:text-6xl">{heading}</Heading>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            <div>
              {intro && <p className={`max-w-md text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <ol className="mt-6 space-y-1">
                  {highlights.map((h, i) => (
                    <li key={i} className="grid grid-cols-[2.5rem_1fr] bg-foreground text-background">
                      <span className="grid place-items-center bg-primary text-xl font-bold text-primary-foreground">{i + 1}</span>
                      <div className="px-4 py-2.5">
                        <p className="font-semibold uppercase">{h.title}</p>
                        <p className="text-sm opacity-85">{h.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            {fields("w-full rounded-none border-2 border-foreground bg-card px-3 py-2 text-card-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-10 font-bold uppercase ${btn}`, {
              captionClass: "text-sm font-semibold tracking-[0.15em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "tile":
      return section(
        <div data-ornament="shape" className={`mx-auto max-w-5xl p-3 sm:p-5 ${TILEWORK}`}>
          <div className="bg-card px-6 py-10 text-card-foreground sm:px-12">
            <Heading level={p.headingLevel} className="site-heading text-center text-4xl text-balance text-primary sm:text-6xl">{heading}</Heading>
            {intro && <p className="mx-auto mt-4 max-w-xl text-center text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 grid border-t border-l border-primary/40 sm:grid-cols-3">
                {highlights.map((h, i) => (
                  <li key={i} className="relative border-r border-b border-primary/40 px-7 py-6 text-center">
                    <TileCorners />
                    <p className="text-sm tracking-[0.2em] text-primary uppercase">{h.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10">
              {fields("w-full rounded-[var(--radius)] border border-primary/50 bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-center px-10 ${btn}`, {
                captionClass: "text-sm text-primary",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
    case "dash":
      return section(
        <div className="mx-auto max-w-6xl">
          <div aria-hidden data-ornament="" className={`h-6 bg-primary text-foreground/30 ${SPEED}`} />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <Heading level={p.headingLevel} className="site-heading -skew-x-12 px-[0.12em] text-5xl font-extrabold uppercase italic sm:text-6xl">{heading}</Heading>
              {intro && <p className={`mt-5 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <ul className="mt-6 divide-y divide-current/20 border-y border-current/20">
                  {highlights.map((h, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-x-4 py-2.5 italic">
                      <span className="font-semibold uppercase">{h.title}</span>
                      <span className={t.muted}>{h.description}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {fields("w-full border-0 border-b-[3px] border-primary bg-transparent px-0 py-2 outline-none focus-visible:border-foreground", `justify-self-start rounded-none px-10 font-bold uppercase italic ${btn}`, {
              formClass: "grid content-start gap-7 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "text-sm font-semibold uppercase italic",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "riso":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Heading level={p.headingLevel} className={`site-heading text-4xl leading-tight text-primary uppercase sm:text-5xl ${OVERPRINT}`}>{heading}</Heading>
            {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-3">
                {highlights.map((h, i) => (
                  <li key={i} className={`border-2 border-ring px-4 py-2 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                    <p className="font-semibold uppercase">{h.title}</p>
                    <p className="text-sm">{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fields("w-full rounded-[var(--radius)] border-2 border-dashed border-primary bg-card px-3 py-2 text-card-foreground outline-none focus-visible:border-solid focus-visible:border-ring", `justify-self-start px-8 font-semibold uppercase ${btn}`, {
            captionClass: "text-sm font-semibold uppercase",
          })}
        </div>,
        "py-20",
      );
    case "folk":
      return section(
        <div className="mx-auto max-w-3xl text-center">
          <Rosette className="mx-auto size-14" />
          <Heading level={p.headingLevel} className="site-heading mt-3 text-5xl text-balance text-primary sm:text-6xl">{heading}</Heading>
          {intro && <p className={`mx-auto mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-8 flex flex-wrap justify-center gap-2">
              {highlights.map((h, i) => (
                <li key={i} className="rounded-full bg-muted px-4 py-2 text-sm text-foreground"><strong className="font-semibold">{h.title}</strong> · {h.description}</li>
              ))}
            </ul>
          )}
          <div className="mt-10 rounded-[var(--radius)] border-2 border-dotted border-ring/60 bg-card p-6 text-left text-card-foreground sm:p-10">
            {fields("w-full rounded-[var(--radius)] border-2 border-border bg-background px-4 py-2.5 text-foreground outline-none focus-visible:border-primary", `justify-self-center px-10 ${btn}`, {
              captionClass: "font-semibold",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "printed":
      return section(
        <div data-ornament="shape" className={`mx-auto max-w-5xl p-4 sm:p-6 ${MORRIS}`}>
          <div className="border-4 border-double border-foreground/40 bg-card px-6 py-10 text-card-foreground sm:px-12">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <Heading level={p.headingLevel} className="site-heading text-5xl text-balance">{heading}</Heading>
                {intro && <p className="mt-4 text-pretty text-muted-foreground">{intro}</p>}
                {highlights.length > 0 && (
                  <dl className="mt-6 border-t border-foreground/25">
                    {highlights.map((h, i) => (
                      <div key={i} className="border-b border-foreground/25 py-2.5">
                        <dt className="italic">{h.title}</dt>
                        <dd className="text-sm text-muted-foreground">{h.description}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              {fields("w-full border-0 border-b border-foreground/40 bg-transparent px-0 py-2 outline-none focus-visible:border-b-2 focus-visible:border-primary", `justify-self-start px-10 ${btn}`, {
                formClass: "grid content-start gap-6 sm:grid-cols-2",
                fieldClass: "grid gap-1",
                captionClass: "italic",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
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
    case "facet":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-5xl leading-none font-extrabold text-balance sm:text-6xl">{heading}</Heading>
            <span aria-hidden data-ornament="" className="mt-4 block h-2 w-24 bg-primary [clip-path:polygon(0_0,100%_0,85%_100%,0_100%)]" />
            {intro && <p className={`mt-5 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-2">
                {highlights.map((h, i) => (
                  <li key={i} data-ornament="shape" className="border border-current/30 px-5 py-3 [clip-path:polygon(3%_0,100%_0,97%_100%,0_100%)]">
                    <p className="text-sm font-semibold tracking-[0.15em] uppercase">{h.title}</p>
                    <p className={`text-sm ${t.muted}`}>{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fields("w-full rounded-none border border-foreground/50 bg-card px-3 py-2 text-card-foreground outline-none [clip-path:polygon(0_0,97%_0,100%_30%,100%_100%,3%_100%,0_70%)] focus-visible:border-primary", `justify-self-start rounded-none px-10 font-semibold ${btn}`, {
            captionClass: "text-sm font-semibold tracking-[0.15em] uppercase",
          })}
        </div>,
        "py-20",
      );
    default:
      return contactSites46to55(layout, { p, t, btn, fields, section });
  }
}
