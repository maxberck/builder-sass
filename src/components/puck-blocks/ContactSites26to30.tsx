import type { JSX } from "react";
import { GlyphIcon, GLYPHS, STEPS } from "./glyphs";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactSites21to25";
import { Heading } from "./tones";
import { contactSites31to35 } from "./ContactSites31to35";

// ContactForm layouts for sites 26-30 (uxplanet-style-architect §2, column 4). ContactSites21to25.tsx chains here from its default.
// filigree = Filigree: medallion card in a double gold frame, numbered notes in small caps, inputs on double hairlines.
// dialog   = Pixel Art: RPG text box in a stepped frame, ▶ notes and captions, hard boxed inputs.
// easel    = Surrealism: the form on a framed canvas floating on a blue-hour field (primary: the footer below keeps the day sky), italic captions.
// glyph    = Rebus: notes marked by pictograms, boxed craft-radius inputs, stamp-ring submit.
// rubric   = Gothic: manuscript ruling, amber small-caps rubrics, ¶ notes, underline inputs.

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export function contactSites26to30(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  switch (layout) {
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
    case "easel":
      // On a primary-tone section the blue-hour field would vanish into the section: fall back to muted.
      return section(
        <div className={`mx-auto max-w-5xl px-4 py-12 sm:px-12 sm:py-16 ${p.tone === "primary" ? "bg-muted" : "bg-primary"}`}>
          <div className="mx-auto max-w-2xl bg-card p-6 text-card-foreground outline-[10px] outline-card outline-solid sm:p-10">
            <Heading level={p.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className="mt-4 text-pretty text-muted-foreground">{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 space-y-3">
                {highlights.map((h, i) => (
                  <li key={i}><span className="font-medium">{h.title}</span> <span className="site-heading text-muted-foreground italic">{h.description}</span></li>
                ))}
              </ul>
            )}
            <div className="mt-8">
              {fields("w-full border-0 border-b border-current/40 bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 ${btn}`, {
                formClass: "grid gap-6",
                fieldClass: "grid gap-1",
                captionClass: "site-heading italic",
                fullClass: "",
              })}
            </div>
          </div>
        </div>,
        "py-20",
      );
    case "glyph":
      return section(
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Heading level={p.headingLevel} className="site-heading text-4xl font-bold text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-8 space-y-4">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3">
                    <span className="grid size-10 place-items-center rounded-[var(--radius)] bg-primary text-primary-foreground"><GlyphIcon name={GLYPHS[(i + 1) % GLYPHS.length]} /></span>
                    <p><strong className="font-semibold">{h.title}</strong> <span className={`block text-sm ${t.muted}`}>{h.description}</span></p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fields("w-full rounded-[var(--radius)] border border-input bg-card px-3 py-2 text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", `justify-self-start rounded-full border-4 border-double border-primary-foreground/60 px-8 font-mono uppercase ${btn}`, {
            formClass: "grid gap-4 sm:grid-cols-2",
            fieldClass: "grid gap-1.5",
            captionClass: "font-mono text-xs tracking-[0.15em] uppercase",
          })}
        </div>,
        "py-20",
      );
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
    default:
      return contactSites31to35(layout, { p, t, btn, fields, section });
  }
}
