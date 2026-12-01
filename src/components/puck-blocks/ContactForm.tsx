import type { ComponentConfig } from "@measured/puck";
import type { ReactNode } from "react";
import { ContactFormFields, type FieldsLook } from "./ContactFormFields";
import { contactSites21to25 } from "./ContactSites21to25";
import { TONES, toneField, headingField, Heading, pickVariant, variantOptions, type Tone } from "./tones";
import { ItemActions, type Editable } from "./editing";

// Adapted from Astryx "contact-form": intro + highlights + form, one submit.
// Submissions go to POST /api/contact and land in the site owner's dashboard inbox (ContactMessage).
const LAYOUTS = [
  ["stacked", "Stacked (highlight cards + boxed form)"],
  ["split", "Split (ruled notes left, hairline form right)"],
  ["letter", "Letter (salutation, underlined fields, P.-S.)"],
  ["slip", "Slip (hard-framed order slip)"],
  ["plaque", "Plaque (symmetric double frame)"],
  ["logbook", "Logbook (ruled register rows, mono labels)"],
  ["vignette", "Vignette (curved-corner card, fleurons)"],
  ["workorder", "Work order (coded fields, hard frame)"],
  ["index", "Index (Swiss grid, numbered notes)"],
  ["pop", "Pop (outlined pills, offset shadow)"],
  ["ash", "Ash (one quiet column)"],
  ["tag", "Tag (kraft tag, punched hole, mono captions)"],
  ["docket", "Docket (numbered order slip, tick list)"],
  ["draft", "Draft (graph paper, circled notes)"],
  ["postcard", "Postcard (message | stamp + dotted fields)"],
  ["blocks", "Blocks (Bauhaus frame, shape-marked notes)"],
  ["poster", "Poster (torn pasted heading, ticket notes)"],
  ["lot", "Lot (auction order slip, numbered articles)"],
  ["filigree", "Filigree (medallion card, double gold hairlines)"],
  ["dialog", "Dialog (pixel text box, ▶ captions)"],
  ["easel", "Easel (form on a canvas over a sky field)"],
  ["glyph", "Glyph (pictogram notes, stamp-ring submit)"],
  ["rubric", "Rubric (manuscript ruling, ¶ notes)"],
  ["gilt", "Gilt (form in a carved gilt frame, numbered cartels)"],
  ["balloon", "Balloon (notes in speech balloons, comic panel form)"],
  ["stencil", "Stencil (stencil captions, thick underline inputs)"],
  ["puffy", "Puffy (soft pill inputs, chip notes with a face)"],
  ["mounted", "Mounted (form on an album page, photo corners)"],
  ["veil", "Veil (pale card rising out of mist, hairline inputs)"],
  ["titlecard", "Title card (cartoon banner, character, ink inputs)"],
  ["agit", "Agit (red slanted header, numbered black blocks)"],
  ["tile", "Tile (form on a glazed card in a tile border)"],
  ["dash", "Dash (speed-line band, oblique captions)"],
  ["riso", "Riso (overprinted heading, two-ink dashed inputs)"],
  ["folk", "Folk (rosette, paired pills, rounded inputs)"],
  ["printed", "Printed (double-ruled panel in a leaf border)"],
  ["groove", "Groove (ring frame, pill inputs, round chips)"],
  ["facet", "Facet (slanted notes, angular clipped inputs)"],
  ["fauve", "Fauve (scalloped awning header, flat colour notes)"],
  ["specimen", "Specimen (herbarium label notes, drawn ear)"],
  ["shamseh", "Shamseh (gold-ruled centred panel, hairline inputs)"],
  ["checker", "Checker (striped bar, black / white note cells)"],
  ["cyan", "Cyan (form on a paper print, exposure strip)"],
  ["tanzaku", "Tanzaku (notes on hanging slips, red seal)"],
  ["gouge", "Gouge (heading carved from a black block, gouged rows)"],
  ["toile", "Toile (oval vignette, italic notes, rounded inputs)"],
  ["billet", "Billet (train ticket with a perforated stub)"],
  ["charter", "Charter (sealed charter, articles, double-ruled inputs)"],
  ["report", "Report (numbered findings, underline inputs)"],
  ["metadata", "Metadata (coded fields, mono metadata table)"],
  ["band", "Band (heading, straw notes band, form on a kriek field)"],
  ["darkbed", "Dark bed (form on the black bed, hairline inputs)"],
  ["verse", "Verse (notes as lines of a poem, boxed inputs)"],
  ["column", "Column (readers' letters column, ruled sidebar)"],
  ["soft", "Soft (soft card, rounded inputs on a tray)"],
  ["nightdesk", "Night desk (time-stamped notes, boxed inputs)"],
  ["oneword", "One word (huge heading, ruled notes)"],
  ["proof", "Proof (proof sheet, corps-labelled notes)"],
  ["sentence", "Sentence (fields run on as one sentence)"],
  ["ledger", "Ledger (one ruled row per field)"],
  ["photo", "Photo (photo half, form half)"],
  ["fieldrow", "Field row (all fields on one line)"],
  ["inverse", "Inverse (dark field, huge heading)"],
  ["sidebar", "Sidebar (form, notes in a right column)"],
  ["footnotes", "Footnotes (3-column form, notes as footnotes)"],
  ["narrow", "Narrow (narrow form flush left)"],
  ["halves", "Halves (brand half, form half)"],
  ["message", "Message (large message, details right)"],
  ["cells", "Cells (bordered cells)"],
  ["after", "After (form first, heading under it)"],
  ["spine", "Spine (vertical heading beside the form)"],
  ["three", "Three (heading, form, notes columns)"],
] as const;
export type ContactFormLayout = (typeof LAYOUTS)[number][0];

export type ContactFormProps = {
  layout?: ContactFormLayout;
  anchorId: string;
  heading: string;
  intro: string;
  highlights: { title: string; description: string }[];
  showPhone: boolean;
  submitLabel: string;
  tone: Tone;
  headingLevel?: "h2" | "h1";
  /** `photo` layout. */
  image?: string;
  imageAlt?: string;
  /** Set by the /demo preview route only (not an editor field): the form shows but can't submit. */
  preview?: boolean;
} & Editable;

export const contactLayout = (p: Pick<ContactFormProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

const boxed = "w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
// Underline only: the focus mark is a ring-coloured shadow under the line (no layout shift).
const underline = "w-full border-0 border-b border-current/40 bg-transparent px-0 py-2 outline-none focus-visible:border-current focus-visible:shadow-[0_2px_0_var(--ring)]";
const hard = "w-full rounded-[var(--radius)] border-2 border-current bg-background px-3 py-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function ContactForm(props: ContactFormProps) {
  const { puck, id } = props;
  // Highlights render in 48 layouts, so their editor-only add/remove strip sits after the section (a fragment: no public markup).
  return (
    <>
      {contactBody(props)}
      {puck?.isEditing && id && (
        <div className="flex flex-wrap gap-x-2 px-6 pb-4">
          {(props.highlights ?? []).map((h, i) => (
            <ItemActions key={i} id={id} prop="highlights" index={i} removeLabel={`Supprimer la note ${i + 1}`} />
          ))}
          <ItemActions id={id} prop="highlights" blank={blankHighlight} addLabel="+ Ajouter une note" />
        </div>
      )}
    </>
  );
}

const blankHighlight = { title: "Nouvelle note", description: "" };

function contactBody(props: ContactFormProps) {
  const { anchorId, heading, intro, highlights = [], showPhone, submitLabel, tone, preview } = props;
  const t = TONES[tone] ?? TONES.default;
  // On the brand band a bg-primary button would vanish into the section: invert it.
  const btn = tone === "primary" ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80";
  const fields = (inputClass: string, buttonClass: string, look: FieldsLook = {}) => (
    <ContactFormFields showPhone={showPhone} submitLabel={submitLabel} preview={preview} inputClass={inputClass} buttonClass={`motion-cta ${buttonClass}`} {...look} />
  );
  const section = (inner: ReactNode, pad = "py-16") => (
    <section id={anchorId || undefined} className={`px-6 ${pad} ${t.section}`}>{inner}</section>
  );

  const late = contactSites21to25(contactLayout(props), { p: props, t, btn, fields, section });
  if (late) return late;
  switch (contactLayout(props)) {
    case "split":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[2fr_3fr] lg:gap-20">
          <div>
            <Heading level={props.headingLevel} className="text-4xl font-light text-balance sm:text-5xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <dl className="mt-10 border-t border-current/20">
                {highlights.map((h, i) => (
                  <div key={i} className="border-b border-current/20 py-4">
                    <dt className="text-xs uppercase tracking-[0.2em]">{h.title}</dt>
                    <dd className={`mt-1 text-sm ${t.muted}`}>{h.description}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {fields(underline, `justify-self-start rounded-none ${btn}`, {
            formClass: "grid content-start gap-x-8 gap-y-8 sm:grid-cols-2",
            fieldClass: "grid gap-1",
            captionClass: "text-xs uppercase tracking-[0.2em] opacity-80",
          })}
        </div>,
        "py-24",
      );
    case "letter":
      return section(
        <div className="mx-auto max-w-2xl">
          <Heading level={props.headingLevel} className="site-heading text-3xl italic sm:text-4xl">{heading}</Heading>
          {intro && <p className="mt-6 text-lg leading-relaxed text-pretty">{intro}</p>}
          <div className="mt-10">
            {fields(underline, `justify-self-end rounded-[var(--radius)] ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2",
              fieldClass: "grid gap-1",
              captionClass: "site-heading italic",
            })}
          </div>
          {highlights.length > 0 && (
            <div className={`mt-12 space-y-2 border-t border-current/20 pt-6 text-sm ${t.muted}`}>
              {highlights.map((h, i) => (
                <p key={i}>
                  <span className="site-heading italic text-current">{`${"P.-".repeat(i + 1)}S.`}</span>{" "}
                  <strong className="font-semibold">{h.title}</strong> — {h.description}
                </p>
              ))}
            </div>
          )}
        </div>,
        "py-20",
      );
    case "slip":
      return section(
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[var(--radius)] border-2 border-current">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-current bg-foreground px-6 py-4 text-background">
            <Heading level={props.headingLevel} className="site-heading text-2xl uppercase sm:text-3xl">{heading}</Heading>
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
    case "plaque":
      return section(
        <div className="mx-auto max-w-3xl border-4 border-double border-current/60 p-1.5">
          <div className="border border-current/40 px-6 py-12 sm:px-12">
            <div className="text-center">
              <Heading level={props.headingLevel} className="text-3xl uppercase tracking-[0.12em] sm:text-4xl">{heading}</Heading>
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
    case "logbook":
      return section(
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <Heading level={props.headingLevel} className="text-3xl text-balance uppercase sm:text-4xl">{heading}</Heading>
            {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mt-8 space-y-3 font-mono text-sm">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-2">
                    <span className={`tabular-nums ${t.muted}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span><strong className="uppercase">{h.title}</strong> — <span className={t.muted}>{h.description}</span></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {fields("w-full border-0 bg-transparent py-1 outline-none focus-visible:shadow-[0_2px_0_var(--ring)]", `mt-6 justify-self-start rounded-none font-mono uppercase ${btn}`, {
            formClass: "grid border-t-2 border-current [&>p]:mt-3",
            fieldClass: "grid gap-1 border-b border-current/30 py-3 sm:grid-cols-[8rem_1fr] sm:items-baseline sm:gap-4",
            captionClass: "font-mono text-xs uppercase tracking-wider opacity-80",
            fullClass: "",
          })}
        </div>,
      );
    case "vignette":
      // Art Nouveau correspondence card: asymmetric curved corners, fleurons between the notes.
      return section(
        <div className="mx-auto max-w-3xl rounded-[2.5rem_0.75rem_2.5rem_0.75rem] border border-primary/60 bg-card p-1.5 text-card-foreground">
          <div className="rounded-[2.1rem_0.5rem_2.1rem_0.5rem] border border-primary/30 px-6 py-12 sm:px-12">
            <Heading level={props.headingLevel} className="site-heading text-center text-4xl text-balance sm:text-5xl">{heading}</Heading>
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
    case "workorder":
      // Utilitarian work order: header strip, coded captions (.cf-codes), 0px boxed inputs.
      return section(
        <div className="mx-auto max-w-4xl border-2 border-current">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-current px-5 py-3 font-mono text-xs uppercase">
            <span>Ordre de travail</span>
            <span aria-hidden>Réf. ______ · Date ___ / ___</span>
          </div>
          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <Heading level={props.headingLevel} className="site-heading text-4xl uppercase sm:text-5xl">{heading}</Heading>
              {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <dl className="mt-6 border-t-2 border-current font-mono text-sm">
                  {highlights.map((h, i) => (
                    <div key={i} className="grid grid-cols-[3.5rem_1fr] gap-2 border-b border-current/40 py-2.5">
                      <dt className="tabular-nums">{`R-${String(i + 1).padStart(2, "0")}`}</dt>
                      <dd><strong className="uppercase">{h.title}</strong> · <span className={t.muted}>{h.description}</span></dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {fields("w-full rounded-none border-2 border-current bg-background px-3 py-2 font-mono text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", `rounded-none border-2 border-current font-mono uppercase ${btn}`, {
              formClass: "cf-codes grid gap-4 sm:grid-cols-2",
              fieldClass: "grid gap-1.5",
              captionClass: "font-mono text-xs uppercase",
            })}
          </div>
        </div>,
      );
    case "index":
      // Swiss index: 12-column grid, heading flush left, numbered notes, labels in their own column.
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 border-t-4 border-current pt-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Heading level={props.headingLevel} className="text-[min(3rem,9.5vw)] leading-[0.95] font-bold tracking-tight text-balance sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-5 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mt-8 space-y-4">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[2.5rem_1fr] border-t border-current pt-3">
                    <span className={`font-bold tabular-nums ${tone === "default" ? "text-primary" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span><strong>{h.title}</strong> <span className={t.muted}>{h.description}</span></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            {fields("w-full border-0 border-b-2 border-current bg-transparent px-0 py-2 outline-none focus-visible:border-primary", `rounded-none px-10 py-4 text-lg font-bold ${btn}`, {
              formClass: "grid gap-6",
              fieldClass: "grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-end sm:gap-4",
              captionClass: "text-sm font-bold",
              fullClass: "",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "pop":
      // Memphis: thick outlines, pill inputs with an offset shadow, tilted sticker notes.
      return section(
        <div className="mx-auto max-w-4xl">
          <Heading level={props.headingLevel} className="site-heading text-4xl text-balance sm:text-5xl">{heading}</Heading>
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
    case "ash":
      // Wabi Sabi: one narrow left column, notes as plain sentences, faint lines, a text-like button.
      return section(
        <div className="mx-auto max-w-5xl">
          <div className="max-w-md">
            <Heading level={props.headingLevel} className="site-heading text-3xl text-balance sm:text-4xl">{heading}</Heading>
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
    case "tag":
      // South West butcher's tag: kraft card with clipped corners and a punched hole, mono captions, hard underlines.
      return section(
        <div data-ornament="shape" className="mx-auto max-w-3xl bg-card p-6 pt-14 text-card-foreground [clip-path:polygon(2.5rem_0,calc(100%-2.5rem)_0,100%_2.5rem,100%_100%,0_100%,0_2.5rem)] sm:p-10 sm:pt-16">
          <span aria-hidden data-ornament="" className="mx-auto -mt-8 mb-6 block size-5 rounded-full border-[3px] border-current bg-background" />
          <Heading level={props.headingLevel} className="site-heading text-center text-3xl uppercase text-balance sm:text-5xl">{heading}</Heading>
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
    case "docket":
      // Steampunk roasting docket: N° / date cells, tick-list notes, boxed inputs on a brass top bar.
      return section(
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[var(--radius)] border border-current/40">
          <div className="grid grid-cols-[1fr_auto_auto] border-b border-current/40 bg-primary text-primary-foreground">
            <Heading level={props.headingLevel} className="site-heading px-5 py-3 text-xl">{heading}</Heading>
            <p aria-hidden className="border-l border-current/40 px-4 py-3 font-mono text-xs uppercase">N° ____</p>
            <p aria-hidden className="border-l border-current/40 px-4 py-3 font-mono text-xs uppercase">Date __ / __</p>
          </div>
          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.5fr]">
            <div>
              {intro && <p className={`text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <ul className="mt-6 space-y-3 text-sm">
                  {highlights.map((h, i) => (
                    <li key={i} className="grid grid-cols-[1.25rem_1fr] gap-2">
                      {/* A filled mark, not an empty box: an empty square reads as a checkbox visitors would try to tick. */}
                      <span aria-hidden className="mt-1.5 size-2.5 rotate-45 bg-primary" />
                      <span><strong className="site-heading">{h.title}</strong> <span className={t.muted}>{h.description}</span></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {fields("w-full rounded-[var(--radius)] border border-current/40 bg-transparent px-3 py-2 font-mono text-current outline-none focus-visible:ring-2 focus-visible:ring-ring", `rounded-[var(--radius)] px-8 ${btn}`, {
              formClass: "grid gap-4 sm:grid-cols-2",
              fieldClass: "grid gap-1.5",
              captionClass: "font-mono text-xs uppercase",
            })}
          </div>
        </div>,
      );
    default:
      return section(
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          <div>
            <Heading level={props.headingLevel} className="text-3xl font-bold sm:text-4xl">{heading}</Heading>
            {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
          </div>
          {highlights.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((h, i) => (
                <div key={i} className={`rounded-xl border p-4 ${t.card}`}>
                  <p className="font-semibold">{h.title}</p>
                  <p className={`mt-1 text-sm ${t.muted}`}>{h.description}</p>
                </div>
              ))}
            </div>
          )}
          {fields(boxed, `rounded-lg ${btn}`)}
        </div>,
      );
  }
}

export const ContactFormConfig: ComponentConfig<ContactFormProps> = {
  label: "Formulaire de contact",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    anchorId: { type: "text", label: "Anchor id (for #links)" },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    highlights: {
      type: "array",
      label: "Highlights",
      arrayFields: { title: { type: "text", contentEditable: true }, description: { type: "textarea", contentEditable: true } },
      defaultItemProps: blankHighlight,
      getItemSummary: (item) => item.title || "Highlight",
    },
    showPhone: {
      type: "radio",
      label: "Phone field",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    submitLabel: { type: "text", label: "Submit label", contentEditable: true },
    tone: toneField,
    headingLevel: headingField,
    image: { type: "text", label: "URL de la photo" },
    imageAlt: { type: "text", label: "Description de la photo" },
  },
  defaultProps: {
    layout: "stacked",
    anchorId: "contact",
    heading: "Parlons de votre projet",
    intro: "Décrivez votre besoin, nous revenons vers vous sous 24 heures.",
    highlights: [
      { title: "Réponse rapide", description: "Retour sous un jour ouvrable." },
      { title: "Sur mesure", description: "Un devis adapté à votre besoin." },
      { title: "Sans engagement", description: "Premier échange gratuit." },
    ],
    showPhone: true,
    submitLabel: "Envoyer le message",
    tone: "default",
  },
  render: ContactForm,
};
