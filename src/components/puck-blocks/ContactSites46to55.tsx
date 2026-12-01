import type { JSX } from "react";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactSites21to25";
import { Heading } from "./tones";
import { SCALLOPS } from "./Etals";
import { Ear } from "./Herbier";
import { TAZHIB } from "./Advieh";
import { stripes } from "./Quarts";
import { STEPS } from "./Pose";
import { Seal } from "./Kigo";
import { GOUGE } from "./Criee";
import { Scene } from "./Pastorale";
import { FIELDS } from "./Affiches";
import { Shield } from "./Armorial";
import { contactSites56to65 } from "./ContactSites56to65";

// ContactForm layouts for sites 46-55 (uxplanet-style-architect §2, column 4). ContactSites36to45.tsx chains here from its default.
// fauve    = Fauvism: heading under a scalloped awning, notes on flat colour chips, thick rounded inputs.
// specimen = Botanical illustration: the form as a herbarium label (ruled caption column), drawn ear beside the notes.
// shamseh  = Persian Miniature: centred form in a gold-ruled panel, notes in a symmetric gold-ruled row, hairline inputs.
// checker  = Op Art: striped header bar, notes in black / white alternating cells, boxed 0px inputs.
// cyan     = Cyanotype: form on a paper print pinned to the Prussian field, exposure strip above, underline inputs.
// tanzaku  = Ukiyo-e: notes hung as narrow slips, keyline-framed form, red seal on the submit.
// gouge    = Linocut: heading carved out of a black block, notes as gouged rows, hard black-bordered inputs.
// toile    = Toile de Jouy: oval vignette beside the heading, italic notes, rounded inputs on cream.
// billet   = Plakatstil: the form as a train ticket (perforated stub, poster-colour band), mono captions.
// charter  = Heraldry: a sealed charter — shield as the seal, notes as articles, double-ruled inputs on sable.

export function contactSites46to55(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  switch (layout) {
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
    case "cyan":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <div aria-hidden className="grid h-4 w-48 grid-cols-6 border border-primary">
              {STEPS.map((s, k) => <span key={k} className={s} />)}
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
    default:
      return contactSites56to65(layout, { p, t, btn, fields, section });
  }
}
