import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { underline, type ContactContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ContactForm layouts: Éditorial, Typographique, Photographique.
// report    = Documentary Photography: a field report — notes as « 1. » numbered findings beside the form, underline inputs,
//             mono captions.
// column    = Editorial Interface: a « courrier des lecteurs » column — kicker, headline, notes as a ruled sidebar, underline inputs.
// sidebar = form first, notes in a right column
// footnotes = heading across, 3-column form, notes as footnotes
// verse     = Concrete Poetry: notes stacked as lines of a poem (title big, description small), the form in plain boxed inputs.
// oneword   = Exaggerated Type: the heading set huge across the measure, notes as a ruled line of three, underline inputs.
// proof     = Type Specimen: the form as a proof sheet — corps labels on the captions, notes as specimen rows.
// sentence  = the fields run on as one sentence
// spine     = heading set vertically beside the form
// darkbed   = Scanography: the form laid on the black bed, hairline inputs, notes as a caption list with long rules.
// nightdesk = Direct Flash Editorial: night field, notes as time-stamped rows, boxed inputs with a flash-yellow focus.
// photo     = photo left half, form right

export function contactEditorial(layout: ContactFormLayout, { section, p, heading, intro, fields, btn, highlights, t, h, box, lede, list, line, notes }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Éditorial
    case "letter":
      return section(
        <div className="mx-auto max-w-2xl">
          <Heading level={p.headingLevel} className="site-heading text-3xl italic sm:text-4xl">{heading}</Heading>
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
    case "report":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 border-t-2 border-current pt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
          <div>
            <Heading level={p.headingLevel} className="text-4xl leading-none text-balance uppercase sm:text-5xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mt-8 space-y-4">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-2">
                    <span className="font-mono text-sm tabular-nums">{i + 1}.</span>
                    <span><strong className="font-semibold">{h.title}</strong> <span className={t.muted}>{h.description}</span></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {fields(underline, `justify-self-start rounded-none px-8 uppercase ${btn}`, { captionClass: "font-mono text-xs tracking-[0.15em] uppercase" })}
        </div>,
        "py-20",
      );
    case "column":
      return section(
        <div className="mx-auto max-w-6xl border-t-4 border-double border-current pt-6">
          <p className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">Courrier</p>
          <div className="mt-2 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div>
              <Heading level={p.headingLevel} className="text-4xl leading-[1.05] text-balance sm:text-6xl">{heading}</Heading>
              {intro && <p className="mt-4 max-w-prose text-lg text-pretty">{intro}</p>}
              <div className="mt-8">
                {fields(underline, `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, { captionClass: "text-sm italic" })}
              </div>
            </div>
            {highlights.length > 0 && (
              <aside className="border-t border-current pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                {highlights.map((h, i) => (
                  <div key={i} className="border-b border-current/20 py-3">
                    <p className="site-heading text-xl">{h.title}</p>
                    <p className={`mt-1 text-sm ${t.muted}`}>{h.description}</p>
                  </div>
                ))}
              </aside>
            )}
          </div>
        </div>,
        "py-20",
      );
    case "sidebar":
      return section(
        <div className="mx-auto max-w-6xl">
          {h("text-4xl leading-none sm:text-5xl")}
          <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
            {fields(box, `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, { captionClass: "text-sm" })}
            <aside>
              {lede()}
              {list("mt-6 space-y-5 border-t-2 border-current pt-5")}
            </aside>
          </div>
        </div>,
        "py-16",
      );
    case "footnotes":
      return section(
        <div className="mx-auto max-w-7xl">
          {h("text-5xl leading-[0.92] sm:text-8xl")}
          <div className="mt-8">
            {fields(`${line} text-lg`, `self-end justify-self-start rounded-none px-8 ${btn}`, { formClass: "grid gap-x-8 gap-y-6 sm:grid-cols-3", captionClass: "text-sm", fullClass: "sm:col-span-3" })}
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-4 border-t border-current/40 pt-5 text-sm sm:grid-cols-4">
            {lede("max-w-none")}
            {notes.map((n, i) => (
              <p key={i}><sup className="tabular-nums">{i + 1}</sup> <strong>{n.title}</strong> <span className={t.muted}>{n.description}</span></p>
            ))}
          </div>
        </div>,
        "py-20",
      );
    // Typographique
    case "verse":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="min-w-0">
            <Heading level={p.headingLevel} className="text-5xl leading-none text-balance lowercase sm:text-7xl">{heading}</Heading>
            {intro && <p className={`mt-5 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ul className="mt-10 space-y-5">
                {highlights.map((h, i) => (
                  <li key={i}>
                    <p className={`site-heading text-3xl leading-none lowercase ${i % 2 ? "text-primary" : ""}`}>{h.title}</p>
                    <p className={`mt-1 text-sm ${t.muted}`}>{h.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {fields("w-full rounded-none border-2 border-current bg-transparent px-3 py-2 outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 lowercase ${btn}`, { captionClass: "text-xs tracking-[0.3em] uppercase" })}
        </div>,
        "py-24",
      );
    case "oneword":
      return section(
        <div className="mx-auto max-w-7xl">
          <Heading level={p.headingLevel} className="text-[min(var(--site-cap,99rem),clamp(3.5rem,15vw,11rem))] leading-[0.82] text-balance uppercase">{heading}</Heading>
          <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div>
              {intro && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <dl className="mt-8 grid gap-4 border-t border-current pt-4 sm:grid-cols-3 lg:grid-cols-1">
                  {highlights.map((h, i) => (
                    <div key={i}>
                      <dt className="site-heading text-3xl leading-none uppercase">{h.title}</dt>
                      <dd className={`mt-1 text-sm ${t.muted}`}>{h.description}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {fields(underline, `justify-self-start rounded-none px-10 ${btn}`, { captionClass: "text-xs tracking-[0.25em] uppercase" })}
          </div>
        </div>,
        "py-20",
      );
    case "proof":
      return section(
        <div className="mx-auto max-w-6xl border border-current p-6 sm:p-10">
          <p className="border-b border-current pb-2 font-mono text-[0.7rem] tracking-[0.2em] uppercase">Épreuve · bon à tirer</p>
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div>
              <Heading level={p.headingLevel} className="text-4xl leading-none text-balance sm:text-6xl">{heading}</Heading>
              {intro && <p className={`mt-4 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
              {highlights.length > 0 && (
                <dl className="mt-8 divide-y divide-current/20 border-y border-current/20">
                  {highlights.map((h, i) => (
                    <div key={i} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-2.5">
                      <span className="font-mono text-[0.65rem] tabular-nums">c. {[36, 24, 18, 14, 12][Math.min(4, i)]}</span>
                      <div>
                        <dt className="site-heading text-xl">{h.title}</dt>
                        <dd className={`text-sm ${t.muted}`}>{h.description}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {fields("w-full rounded-[var(--radius)] border border-current/50 bg-card px-3 py-2 text-card-foreground outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary", `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, { captionClass: "text-sm" })}
          </div>
        </div>,
        "py-20",
      );
    case "sentence":
      return section(
        <div className="mx-auto max-w-5xl">
          {h("text-sm font-medium")}
          <div className="site-heading mt-6 text-2xl leading-relaxed sm:text-4xl">
            {fields("inline-block w-full min-w-0 border-0 border-b-2 border-current bg-transparent px-1 py-0 font-[inherit] outline-none focus-visible:border-primary sm:w-[12em]", `mt-2 rounded-none px-8 font-sans text-base ${btn}`, {
              formClass: "flex flex-wrap items-baseline gap-x-4 gap-y-5 [&_textarea]:w-full [&_textarea]:sm:w-full [&_[role=status]]:w-full [&_[role=status]]:font-sans [&_[role=status]]:text-sm",
              fieldClass: "flex flex-wrap items-baseline gap-x-3 max-sm:w-full",
              captionClass: "",
              fullClass: "",
            })}
          </div>
          {lede("mt-8")}
          {list("mt-6 flex flex-wrap gap-x-10 gap-y-3")}
        </div>,
        "py-20",
      );
    case "spine":
      return section(
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-14">
          {h("text-4xl leading-none sm:max-h-[34rem] sm:text-6xl sm:[writing-mode:vertical-rl]")}
          <div className="border-current/40 sm:border-l sm:pl-12">
            {lede()}
            <div className="mt-6">{fields(line, `justify-self-start rounded-none px-8 ${btn}`, { formClass: "grid gap-6", fullClass: "", captionClass: "text-sm" })}</div>
            {list("mt-8 space-y-2", "flex flex-wrap gap-x-3")}
          </div>
        </div>,
        "py-20",
      );
    // Photographique
    case "darkbed":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <Heading level={p.headingLevel} className="text-5xl leading-[0.95] text-balance italic sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <dl className="mt-8 border-t border-border text-sm">
                {highlights.map((h, i) => (
                  <div key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b border-border py-3">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <dt className="italic">{h.title}</dt>
                      <dd className={t.muted}>{h.description}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="bg-background p-6 text-foreground sm:p-10">
            {fields("w-full border-0 border-b border-border bg-transparent px-0 py-2 text-foreground outline-none focus-visible:border-ring", `justify-self-start rounded-none px-8 ${btn}`, { captionClass: "text-xs tracking-[0.2em] text-muted-foreground uppercase" })}
          </div>
        </div>,
        "py-20",
      );
    case "nightdesk":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <Heading level={p.headingLevel} className="text-4xl leading-[0.95] text-balance uppercase sm:text-6xl">{heading}</Heading>
            {intro && <p className={`mt-4 max-w-sm text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <ol className="mt-8 border-t border-border font-mono text-sm">
                {highlights.map((h, i) => (
                  <li key={i} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
                    <span className="text-primary tabular-nums">{h.title}</span>
                    <span className="font-sans">{h.description}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {fields("w-full rounded-none border-2 border-border bg-background px-3 py-2 text-foreground outline-none focus-visible:border-primary", `justify-self-start rounded-none px-8 font-bold uppercase ${btn}`, { captionClass: "font-mono text-xs uppercase" })}
        </div>,
        "py-20",
      );
    case "photo":
      return (
        <section id={p.anchorId || undefined} className={t.section}>
          <div className={p.image ? "lg:grid lg:grid-cols-2" : "mx-auto max-w-4xl"}>
            {p.image && (
              <div className="bg-muted">
                <img src={p.image} alt={p.imageAlt ?? ""} loading="lazy" className="h-60 w-full object-cover sm:h-80 lg:h-full lg:min-h-[40rem]" />
              </div>
            )}
            <div className="px-6 py-14 sm:px-12 lg:py-20">
              {h("text-4xl leading-none sm:text-5xl")}
              {lede("mt-4")}
              <div className="mt-8">{fields(line, `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, { formClass: "grid gap-6", fullClass: "", captionClass: "text-sm" })}</div>
              {list("mt-8 space-y-3 border-t border-current/25 pt-5")}
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}
