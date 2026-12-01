import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { SPEED } from "@/components/puck-blocks/surfaces/cronometro";
import { SCALLOPS } from "@/components/puck-blocks/surfaces/etals";
import { GlyphIcon, GLYPHS } from "@/components/puck-blocks/surfaces/glyphs";
import { SLANT } from "@/components/puck-blocks/surfaces/toasts";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { underline, type ContactContext } from "./context";

// ContactForm layouts: Brutalisme, Color block, Bauhaus / Constructivisme, Avant-garde, Pop / Memphis.
// band      = Colour Field: the heading on the page field, notes on a straw band, the form on a kriek field.
// inverse   = dark field, huge heading low left
// halves    = brand half with heading + notes, form half
// blocks   = Bauhaus: hard 2px frame, header with circle / square / triangle, shape-marked notes, boxed 0px inputs.
// agit      = Constructivism: red slanted header plate, notes as numbered black blocks, boxed 0px inputs.
// easel    = Surrealism: the form on a framed canvas floating on a blue-hour field (primary: the footer below keeps the day sky), italic captions.
// dash      = Futurism: speed-line header band, oblique captions, inputs underlined in orange.
// facet     = Cubism: slanted note cells, inputs with angular clipped corners, form split asymmetrically.
// fauve    = Fauvism: heading under a scalloped awning, notes on flat colour chips, thick rounded inputs.
// glyph    = Rebus: notes marked by pictograms, boxed craft-radius inputs, stamp-ring submit.

const hard = "w-full rounded-[var(--radius)] border-2 border-current bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const SHAPES = ["rounded-full bg-primary", "bg-muted ring-1 ring-current/30", "bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]"];

export function contactBold(layout: ContactFormLayout, { section, p, heading, intro, t, highlights, fields, btn, notes, h, box }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Brutalisme
    case "slip":
      return section(
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[var(--radius)] border-2 border-current">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-current bg-foreground px-6 py-4 text-background">
            <Heading level={p.headingLevel} className="site-heading text-2xl uppercase sm:text-3xl">{heading}</Heading>
            <span aria-hidden className="font-mono text-xs uppercase">N° ____</span>
          </div>
          <div className="p-6">
            {intro && <p className={`max-w-xl ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {highlights.map((h, i) => (
                  <li key={i} className="rounded-[var(--radius)] border-2 border-current px-3 py-1.5 text-sm">
                    <strong className="font-mono uppercase">{h.title}</strong> · {h.description}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8">
              {fields(hard, `rounded-[var(--radius)] border-2 border-current font-mono uppercase ${btn}`, {
                fieldClass: "grid gap-1.5",
                captionClass: "font-mono text-xs uppercase",
              })}
            </div>
          </div>
        </div>,
      );
    // Color block
    case "band":
      return section(
        <div className="mx-auto grid max-w-6xl gap-2">
          <div className="py-6">
            <Heading level={p.headingLevel} className="text-5xl leading-[0.95] text-balance sm:text-7xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-prose text-pretty ${t.muted}`}>{intro}</p>}
          </div>
          {highlights.length > 0 && (
            <dl className="grid gap-x-10 gap-y-4 bg-primary px-6 py-8 text-primary-foreground sm:grid-cols-3 sm:px-10">
              {highlights.map((h, i) => (
                <div key={i}>
                  <dt className="site-heading text-2xl">{h.title}</dt>
                  <dd className="mt-1 text-sm">{h.description}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="bg-card px-6 py-10 text-card-foreground sm:px-10">
            {fields(underline, "justify-self-start rounded-none bg-primary px-8 text-primary-foreground hover:bg-primary/85")}
          </div>
        </div>,
        "py-16",
      );
    case "inverse":
      return (
        <section id={p.anchorId || undefined} className="bg-foreground px-6 py-16 text-background sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex min-w-0 flex-col justify-between gap-10">
              {notes.length > 0 && (
                <dl className="max-w-md space-y-4">
                  {notes.map((n, i) => (
                    <div key={i}>
                      <dt className="font-semibold">{n.title}</dt>
                      <dd className="text-sm opacity-85">{n.description}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div>
                {intro && <p className="mb-5 max-w-prose opacity-85">{intro}</p>}
                {h("text-[min(3.75rem,9.6vw)] leading-[0.9] break-words sm:text-8xl")}
              </div>
            </div>
            {fields("w-full rounded-none border-0 border-b-2 border-current bg-transparent px-0 py-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current", "justify-self-start rounded-none bg-background px-8 text-foreground hover:bg-background/90", { formClass: "grid content-end gap-7", fullClass: "", captionClass: "text-sm" })}
          </div>
        </section>
      );
    case "halves":
      return (
        <section id={p.anchorId || undefined} className={`grid lg:grid-cols-2 ${t.section}`}>
          <div className="bg-primary px-6 py-14 text-primary-foreground lg:py-20 lg:pr-14 lg:pl-[max(1.5rem,calc((100%-34.5rem)))]">
            {h("text-5xl leading-none sm:text-6xl")}
            {intro && <p className="mt-5 max-w-prose text-lg text-pretty">{intro}</p>}
            {notes.length > 0 && (
              <dl className="mt-10 divide-y divide-current/30 border-y border-current/30">
                {notes.map((n, i) => (
                  <div key={i} className="py-3">
                    <dt className="font-semibold">{n.title}</dt>
                    <dd className="text-sm">{n.description}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="px-6 py-14 lg:max-w-[40rem] lg:py-20 lg:pl-14">
            {fields(box, `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, { formClass: "grid gap-5", fullClass: "", captionClass: "text-sm" })}
          </div>
        </section>
      );
    // Bauhaus / Constructivisme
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
    // Avant-garde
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
    case "fauve":
      return section(
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[var(--radius)] border-2 border-foreground bg-card text-card-foreground">
          <div className="bg-primary px-6 pt-6 pb-4 text-primary-foreground sm:px-10">
            <Heading level={p.headingLevel} className="site-heading text-5xl leading-none sm:text-6xl">{heading}</Heading>
          </div>
          <div aria-hidden data-ornament="" className={`-mt-px h-3.5 bg-primary ${SCALLOPS}`} />
          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr]">
            <div>
              {intro && <p className="max-w-md text-pretty text-muted-foreground">{intro}</p>}
              {highlights.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {highlights.map((h, i) => (
                    <li key={i} className={`rounded-[var(--radius)] px-4 py-3 ${i % 2 ? "bg-ring text-background" : "bg-muted text-muted-foreground"}`}>
                      <p className="font-semibold">{h.title}</p>
                      <p className="text-sm">{h.description}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {fields("w-full rounded-[var(--radius)] border-2 border-foreground bg-background px-4 py-2.5 text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-full px-8 font-semibold ${btn}`, {
              captionClass: "font-semibold",
            })}
          </div>
        </div>,
        "py-20",
      );
    // Pop / Memphis
    case "pop":
      // Memphis: thick outlines, pill inputs with an offset shadow, tilted sticker notes.
      return section(
        <div className="mx-auto max-w-4xl">
          <Heading level={p.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
          {intro && <p className={`mt-4 max-w-xl text-pretty ${t.muted}`}>{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-3">
              {highlights.map((h, i) => (
                <li key={i} className={`rounded-full border-[3px] border-foreground px-4 py-2 text-sm text-foreground ${["-rotate-2 bg-muted", "rotate-1 bg-card", "-rotate-1 bg-background"][i % 3]}`}>
                  <strong>{h.title}</strong> · {h.description}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10">
            {fields("w-full rounded-[1.5rem] border-[3px] border-foreground bg-background px-4 py-2.5 text-foreground shadow-[4px_4px_0_var(--primary)] outline-none focus-visible:shadow-[4px_4px_0_var(--foreground)]", `justify-self-start rounded-full border-[3px] border-foreground px-8 ${btn}`, {
              formClass: "grid gap-5 sm:grid-cols-2",
              fieldClass: "grid gap-1.5",
              captionClass: "text-sm font-bold",
            })}
          </div>
        </div>,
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
    default:
      return null;
  }
}
