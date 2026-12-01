import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { TAZHIB } from "@/components/puck-blocks/surfaces/advieh";
import { Shield } from "@/components/puck-blocks/surfaces/armorial";
import { TILEWORK, TileCorners } from "@/components/puck-blocks/surfaces/azulejos";
import { Ear } from "@/components/puck-blocks/surfaces/herbier";
import { Seal } from "@/components/puck-blocks/surfaces/kigo";
import { MORRIS } from "@/components/puck-blocks/surfaces/orchard";
import { Scene } from "@/components/puck-blocks/surfaces/pastorale";
import { DAMASK, GILT, Scroll } from "@/components/puck-blocks/surfaces/salon";
import { Rosette } from "@/components/puck-blocks/surfaces/tree";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { underline, boxed, type ContactContext } from "./context";

// ContactForm layouts: Classique / Art déco, Art nouveau / Botanique, Baroque / Luxe, Gothique / Héraldique, Folk / Artisanat, Japonais / Wabi-sabi.
// printed   = Arts & Crafts: form in a double-ruled panel inside a printed leaf border, italic captions.
// specimen = Botanical illustration: the form as a herbarium label (ruled caption column), drawn ear beside the notes.
// toile    = Toile de Jouy: oval vignette beside the heading, italic notes, rounded inputs on cream.
// filigree = Filigree: medallion card in a double gold frame, numbered notes in small caps, inputs on double hairlines.
// gilt    = Baroque: the form as a painting — a card inside a carved gilt frame on damask, notes as Roman-numbered cartels.
// rubric   = Gothic: manuscript ruling, amber small-caps rubrics, ¶ notes, underline inputs.
// charter  = Heraldry: a sealed charter — shield as the seal, notes as articles, double-ruled inputs on sable.
// tile      = Azulejo: form on a glazed card inside a tile border, cobalt captions, notes as tiles.
// folk      = Folk Art: rosette, symmetric heading, notes as paired pills, rounded inputs on cream.
// shamseh  = Persian Miniature: centred form in a gold-ruled panel, notes in a symmetric gold-ruled row, hairline inputs.
// tanzaku  = Ukiyo-e: notes hung as narrow slips, keyline-framed form, red seal on the submit.

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export function contactHeritage(layout: ContactFormLayout, { section, p, heading, intro, t, highlights, fields, btn }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Classique / Art déco
    case "plaque":
      return section(
        <div className="mx-auto max-w-3xl border-4 border-double border-current/60 p-1.5">
          <div className="border border-current/40 px-6 py-12 sm:px-12">
            <div className="text-center">
              <Heading level={p.headingLevel} className="text-3xl uppercase tracking-[0.12em] sm:text-4xl">{heading}</Heading>
              <span aria-hidden className="mx-auto mt-4 block h-px w-16 bg-current/50" />
              {intro && <p className={`mx-auto mt-4 max-w-lg text-pretty ${t.muted}`}>{intro}</p>}
            </div>
            {highlights.length > 0 && (
              <dl className="mt-10 grid gap-6 text-center sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-current/30">
                {highlights.map((h, i) => (
                  <div key={i} className="sm:px-4">
                    <dt className="text-xs uppercase tracking-[0.25em]">{h.title}</dt>
                    <dd className={`mt-2 text-sm ${t.muted}`}>{h.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10">
              {fields(`${boxed} rounded-none border-current/50`, `justify-self-center rounded-none px-6 sm:px-10 uppercase tracking-[0.2em] ${btn}`, {
                fieldClass: "grid gap-1.5",
                captionClass: "text-xs uppercase tracking-[0.25em]",
              })}
            </div>
          </div>
        </div>,
      );
    // Art nouveau / Botanique
    case "vignette":
      // Art Nouveau correspondence card: asymmetric curved corners, fleurons between the notes.
      return section(
        <div className="mx-auto max-w-3xl rounded-[2.5rem_0.75rem_2.5rem_0.75rem] border border-primary/60 bg-card p-1.5 text-card-foreground">
          <div className="rounded-[2.1rem_0.5rem_2.1rem_0.5rem] border border-primary/30 px-6 py-12 sm:px-12">
            <Heading level={p.headingLevel} className="site-heading text-center text-4xl text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className="mx-auto mt-4 max-w-lg text-center text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 flex flex-wrap justify-center gap-x-3 gap-y-2 text-sm">
                {highlights.map((h, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    {i > 0 && <span aria-hidden className="text-primary">❦</span>}
                    <strong className="site-heading font-normal italic">{h.title}</strong>
                    <span className="text-muted-foreground">{h.description}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10">
              {fields(underline, "justify-self-center rounded-full bg-primary px-8 text-primary-foreground hover:bg-primary/85", {
                formClass: "grid gap-6 sm:grid-cols-2",
                fieldClass: "grid gap-1",
                captionClass: "site-heading italic",
              })}
            </div>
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
    case "specimen":
      return section(
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-5xl text-balance italic sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            <div className="mt-6 flex gap-5">
              <Ear shape="seigle" className="hidden h-40 w-14 shrink-0 text-primary sm:block" />
              {highlights.length > 0 && (
                <dl className="w-full border border-current/40 text-sm">
                  {highlights.map((h, i) => (
                    <div key={i} className="grid grid-cols-[7rem_1fr] border-b border-current/20 last:border-0">
                      <dt className="border-r border-current/20 px-3 py-2 italic">{h.title}</dt>
                      <dd className="px-3 py-2">{h.description}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <div className="border border-border bg-card p-6 text-card-foreground sm:p-8">
            {fields("w-full rounded-[var(--radius)] border-0 border-b border-current/40 bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-start px-8 ${btn}`, {
              captionClass: "text-xs tracking-[0.2em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "toile":
      return section(
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="text-center lg:text-left">
            <div className="mx-auto w-40 rounded-[50%] border-4 border-double border-primary bg-card px-4 py-5 lg:mx-0"><Scene kind="barn" className="h-auto w-full" /></div>
            <Heading level={p.headingLevel} className="site-heading mt-6 text-5xl text-balance text-primary sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-2 text-left">
                {highlights.map((h, i) => (
                  <li key={i} className="border-b border-dotted border-primary/50 pb-2"><span className="italic">{h.title}</span> — <span className={t.muted}>{h.description}</span></li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground sm:p-8">
            {fields("w-full rounded-[var(--radius)] border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-full px-8 ${btn}`, {
              captionClass: "italic",
            })}
          </div>
        </div>,
        "py-20",
      );
    // Baroque / Luxe
    case "filigree":
      return section(
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-ring bg-card p-2 text-card-foreground">
          <div className="rounded-[2.2rem] border-4 border-double border-ring px-6 py-10 sm:px-12">
            <Heading level={p.headingLevel} className="site-heading text-center text-4xl text-balance sm:text-5xl">{heading}</Heading>
            <span aria-hidden className="mx-auto mt-4 block size-2.5 rotate-45 border border-ring" />
            {intro && <p className="mx-auto mt-4 max-w-xl text-center text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-3">
                {highlights.map((h, i) => (
                  <li key={i} className="border-t border-ring/60 pt-3 text-center">
                    <span className="site-heading text-ring">{ROMAN[i] ?? i + 1}</span>
                    <p className="mt-1 text-sm tracking-[0.15em] uppercase">{h.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{h.description}</p>
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-10">
              {fields("w-full border-0 border-b-[3px] border-double border-ring bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-center rounded-[var(--radius)] px-10 ${btn}`, {
                formClass: "grid gap-6 sm:grid-cols-2",
                fieldClass: "grid gap-1",
                captionClass: "text-xs tracking-[0.2em] uppercase",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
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
    // Gothique / Héraldique
    case "rubric":
      return section(
        <div data-ornament="shape" className="mx-auto max-w-4xl border-y border-primary/40 bg-[repeating-linear-gradient(transparent_0_31px,color-mix(in_oklab,var(--primary)_14%,transparent)_31px_32px)] py-10">
          <p className="text-sm tracking-[0.3em] text-primary uppercase [font-variant:small-caps]">Incipit</p>
          <Heading level={p.headingLevel} className="site-heading mt-2 text-4xl sm:text-6xl">{heading}</Heading>
          {intro && <p className={`mt-4 max-w-2xl text-pretty ${t.muted}`}>{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-6 space-y-2">
              {highlights.map((h, i) => (
                <li key={i}><span aria-hidden className="text-primary">¶ </span><span className="text-primary [font-variant:small-caps]">{h.title}</span> {h.description}</li>
              ))}
            </ul>
          )}
          <div className="mt-10">
            {fields("w-full border-0 border-b border-primary/60 bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 tracking-[0.2em] uppercase ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "text-primary [font-variant:small-caps] before:content-['¶_']",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "charter":
      return section(
        <div className="mx-auto max-w-4xl border-4 border-double border-primary bg-card px-6 py-12 text-card-foreground sm:px-12">
          <div className="flex flex-col items-center text-center">
            <Shield division="ecartele" pair={1} uid="charter" className="h-auto w-16" />
            <Heading level={p.headingLevel} className="site-heading mt-4 text-5xl text-balance sm:text-6xl">{heading}</Heading>
            {intro && <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground">{intro}</p>}
          </div>
          {highlights.length > 0 && (
            <ol className="mx-auto mt-8 max-w-2xl space-y-2">
              {highlights.map((h, i) => (
                <li key={i} className="grid grid-cols-[5rem_1fr] gap-3 border-b border-border pb-2">
                  <span className="text-sm tracking-[0.2em] text-primary uppercase">Art. {i + 1}</span>
                  <span><strong className="font-semibold">{h.title}</strong> <span className="text-muted-foreground">{h.description}</span></span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-10">
            {fields("w-full rounded-none border-0 border-b-4 border-double border-border bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-center px-10 ${btn}`, {
              captionClass: "text-sm tracking-[0.2em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    // Folk / Artisanat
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
    case "shamseh":
      return section(
        <div className={`mx-auto max-w-3xl bg-card px-6 py-12 text-center text-card-foreground sm:px-12 ${TAZHIB}`}>
          <Heading level={p.headingLevel} className="site-heading text-5xl text-balance text-primary sm:text-6xl">{heading}</Heading>
          {intro && <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <dl className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-4 border-y-4 border-double border-ring py-4">
              {highlights.map((h, i) => (
                <div key={i} className="max-w-[12rem]">
                  <dt className="text-sm tracking-[0.2em] uppercase">{h.title}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{h.description}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-10 text-left">
            {fields("w-full border-0 border-b border-ring bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-center px-10 ${btn}`, {
              captionClass: "text-sm tracking-[0.2em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    // Japonais / Wabi-sabi
    case "ash":
      // Wabi Sabi: one narrow left column, notes as plain sentences, faint lines, a text-like button.
      return section(
        <div className="mx-auto max-w-5xl">
          <div className="max-w-md">
            <Heading level={p.headingLevel} className="site-heading text-3xl text-balance sm:text-4xl">{heading}</Heading>
            {intro && <p className={`mt-5 leading-relaxed text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <div className={`mt-6 space-y-2 text-sm leading-relaxed ${t.muted}`}>
                {highlights.map((h, i) => (
                  <p key={i}><span className="text-current">{h.title}</span> — {h.description}</p>
                ))}
              </div>
            )}
            <div className="mt-12">
              {fields("w-full border-0 border-b border-current/25 bg-transparent px-0 py-2 outline-none focus-visible:border-primary", "justify-self-start border-b border-primary bg-transparent px-0 text-current hover:text-primary", {
                formClass: "grid gap-8",
                fieldClass: "grid gap-1",
                captionClass: "text-sm opacity-80",
                fullClass: "",
              })}
            </div>
          </div>
        </div>,
        "py-24",
      );
    case "tanzaku":
      return section(
        <div className="mx-auto max-w-6xl">
          <Heading level={p.headingLevel} className="site-heading text-5xl text-balance sm:text-6xl">{heading}</Heading>
          {intro && <p className={`mt-4 max-w-lg text-pretty ${t.muted}`}>{intro}</p>}
          <div className="mt-10 grid gap-10 lg:grid-cols-[auto_1fr]">
            {highlights.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {highlights.map((h, i) => (
                  <li key={i} className="flex min-w-min flex-1 basis-28 flex-col items-center sm:w-28 sm:flex-none border border-border bg-muted px-2 py-4 text-center">
                    <p className="site-heading text-lg leading-snug sm:[writing-mode:vertical-rl]">{h.title}</p>
                    <p className="mt-auto pt-3 text-xs text-muted-foreground">{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="border-[3px] border-foreground bg-card p-6 text-card-foreground sm:p-8">
              {fields("w-full rounded-none border border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-start px-10 ${btn}`, {
                captionClass: "text-sm tracking-[0.15em] uppercase",
              })}
              <div className="mt-4 flex justify-end"><Seal letter="S" className="size-8 text-sm" /></div>
            </div>
          </div>
        </div>,
        "py-20",
      );
    default:
      return null;
  }
}
