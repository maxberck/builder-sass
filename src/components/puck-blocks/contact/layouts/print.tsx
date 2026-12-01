import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { FIELDS } from "@/components/puck-blocks/surfaces/affiches";
import { PhotoCorners } from "@/components/puck-blocks/surfaces/album";
import { GOUGE } from "@/components/puck-blocks/surfaces/criee";
import { STEP_WEDGE } from "@/components/puck-blocks/surfaces/pose";
import { OVERPRINT } from "@/components/puck-blocks/surfaces/zine";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { type ContactContext } from "./context";

// ContactForm layouts: Imprimé / Gravure, Papier / Collage, Rétro / Vintage.
// riso      = Risograph: overprinted heading, notes as stamped rows, two-ink dashed inputs.
// cyan     = Cyanotype: form on a paper print pinned to the Prussian field, exposure strip above, underline inputs.
// gouge    = Linocut: heading carved out of a black block, notes as gouged rows, hard black-bordered inputs.
// billet   = Plakatstil: the form as a train ticket (perforated stub, poster-colour band), mono captions.
// draft    = Conceptual Sketch: circled numbered notes, the form on graph paper with dashed underlines.
// poster   = Mixed Media: heading on a torn pasted strip, notes as photocopied tickets, boxed mono inputs on a grained wall.
// mounted = Scrapbook: the form on an album page held by photo corners, typed captions, notes as ink-stamped entries.
// postcard = Kitsch: postcard back, souvenir-label notes left, stamp + dotted ruled fields right, pill submit.
// lot      = Shabby Chic: auction order slip, notes as numbered articles, dotted underlines, pill submit.

const dotted = "w-full border-0 border-b border-dotted border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-solid focus-visible:border-primary";
const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";

export function contactPrint(layout: ContactFormLayout, { section, p, heading, intro, t, highlights, fields, btn }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Imprimé / Gravure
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
    case "cyan":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <div aria-hidden className="grid h-4 w-48 grid-cols-6 border border-primary">
              {STEP_WEDGE.map((s, k) => <span key={k} className={s} />)}
            </div>
            <Heading level={p.headingLevel} className="site-heading mt-5 text-5xl text-balance italic sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {highlights.map((h, i) => (
                  <li key={i} className="py-3">
                    <p className="font-semibold">{h.title}</p>
                    <p className={`text-sm ${t.muted}`}>{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rotate-[0.5deg] bg-primary p-6 text-primary-foreground sm:p-8">
            {fields("w-full rounded-none border-0 border-b border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-current", `justify-self-start px-8 bg-background text-foreground hover:bg-background/90`, {
              captionClass: "text-xs tracking-[0.2em] uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "gouge":
      return section(
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden bg-foreground px-6 py-8 text-background sm:px-10">
            <div aria-hidden data-ornament="" className={`absolute inset-0 opacity-15 ${GOUGE}`} />
            <Heading level={p.headingLevel} className="site-heading relative text-4xl leading-none sm:text-6xl">{heading}</Heading>
            {intro && <p className="relative mt-3 max-w-lg opacity-90">{intro}</p>}
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
            {highlights.length > 0 && (
              <dl className="divide-y-2 divide-dashed divide-foreground/40 border-y-2 border-foreground">
                {highlights.map((h, i) => (
                  <div key={i} className="py-3">
                    <dt className="font-bold uppercase">{h.title}</dt>
                    <dd className={`text-sm ${t.muted}`}>{h.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            {fields("w-full rounded-none border-2 border-foreground bg-card px-3 py-2 text-card-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-10 font-bold uppercase ${btn}`, {
              captionClass: "font-bold uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "billet":
      return section(
        <div className="mx-auto max-w-5xl border-[3px] border-foreground bg-card text-card-foreground">
          <div className="grid lg:grid-cols-[1fr_15rem]">
            <div className="p-6 sm:p-10">
              <Heading level={p.headingLevel} className="site-heading text-4xl leading-none uppercase sm:text-5xl">{heading}</Heading>
              {intro && <p className="mt-4 max-w-lg text-pretty text-muted-foreground">{intro}</p>}
              <div className="mt-8">
                {fields("w-full rounded-none border-2 border-foreground bg-background px-3 py-2 font-mono text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-10 font-bold uppercase ${btn}`, {
                  captionClass: "font-mono text-xs font-bold tracking-[0.2em] uppercase",
                })}
              </div>
            </div>
            {/* The ticket stub: perforated edge, poster-colour bands with the notes. */}
            <div className="border-t-[3px] border-dashed border-foreground lg:border-t-0 lg:border-l-[3px]">
              {highlights.map((h, i) => (
                <div key={i} className={`px-5 py-4 ${FIELDS[i % FIELDS.length]}`}>
                  <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase">{h.title}</p>
                  <p className="mt-1 text-sm">{h.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>,
        "py-20",
      );
    // Papier / Collage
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
    // Rétro / Vintage
    case "tag":
      // South West butcher's tag: kraft card with clipped corners and a punched hole, mono captions, hard underlines.
      return section(
        <div data-ornament="shape" className="mx-auto max-w-3xl bg-card p-6 pt-14 text-card-foreground [clip-path:polygon(2.5rem_0,calc(100%-2.5rem)_0,100%_2.5rem,100%_100%,0_100%,0_2.5rem)] sm:p-10 sm:pt-16">
          <span aria-hidden data-ornament="" className="mx-auto -mt-8 mb-6 block size-5 rounded-full border-[3px] border-current bg-background" />
          <Heading level={p.headingLevel} className="site-heading text-center text-3xl uppercase text-balance sm:text-5xl">{heading}</Heading>
          {intro && <p className="mx-auto mt-4 max-w-lg text-center text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <dl className="mt-8 border-y-4 border-current font-mono text-sm">
              {highlights.map((h, i) => (
                <div key={i} className="flex flex-wrap justify-between gap-x-4 border-b border-current/30 py-2 last:border-b-0">
                  <dt className="uppercase">{h.title}</dt>
                  <dd className="text-muted-foreground">{h.description}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-10">
            {fields("w-full border-0 border-b-2 border-current bg-transparent px-0 py-2 font-mono outline-none focus-visible:border-primary", `rounded-none px-8 font-mono uppercase ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "font-mono text-xs uppercase",
            })}
          </div>
        </div>,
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
      return null;
  }
}
