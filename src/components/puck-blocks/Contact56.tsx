import type { JSX } from "react";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactLate";
import { contact66 } from "./Contact66";
import { Heading, glue } from "./tones";

// ContactForm layouts for sites 56-65 (uxplanet-style-architect §2, column 4). Contact46.tsx chains here from its default.
// Type, rules and surfaces only (no drawn ornaments, 2026-11-29 rule).
// report    = Documentary Photography: a field report — notes as « 1. » numbered findings beside the form, underline inputs,
//             mono captions.
// metadata  = Micrographics: every field coded (F-01…) with a mono caption column, notes as a tiny metadata table.
// band      = Colour Field: the heading on the page field, notes on a straw band, the form on a kriek field.
// darkbed   = Scanography: the form laid on the black bed, hairline inputs, notes as a caption list with long rules.
// verse     = Concrete Poetry: notes stacked as lines of a poem (title big, description small), the form in plain boxed inputs.
// column    = Editorial Interface: a « courrier des lecteurs » column — kicker, headline, notes as a ruled sidebar, underline inputs.
// soft      = Soft Utility: soft card, rounded inputs on the muted tray, notes as rounded labels.
// nightdesk = Direct Flash Editorial: night field, notes as time-stamped rows, boxed inputs with a flash-yellow focus.
// oneword   = Exaggerated Type: the heading set huge across the measure, notes as a ruled line of three, underline inputs.
// proof     = Type Specimen: the form as a proof sheet — corps labels on the captions, notes as specimen rows.

export function contact56(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const highlights = p.highlights ?? [];
  const underline = "w-full border-0 border-b border-current/40 bg-transparent px-0 py-2 outline-none focus-visible:border-current focus-visible:shadow-[0_2px_0_var(--ring)]";
  switch (layout) {
    case "report":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 border-t-2 border-current pt-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
          <div>
            <Heading level={p.headingLevel} className="text-4xl leading-none text-balance uppercase sm:text-5xl">{glue(heading, Infinity)}</Heading>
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
    case "metadata":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Heading level={p.headingLevel} className="text-4xl leading-tight text-balance sm:text-5xl">{glue(heading, Infinity)}</Heading>
            {intro && <p className={`mt-4 text-pretty ${t.muted}`}>{intro}</p>}
            {highlights.length > 0 && (
              <table className="mt-8 w-full border-t border-current font-mono text-xs">
                <tbody>
                  {highlights.map((h, i) => (
                    <tr key={i} className="border-b border-current/25 align-top">
                      <td className="w-12 py-2 text-primary tabular-nums">M{String(i + 1).padStart(2, "0")}</td>
                      <th scope="row" className="py-2 pr-3 text-left font-bold">{h.title}</th>
                      <td className="py-2 font-sans text-sm">{h.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="cf-codes border border-current p-5 sm:p-8 lg:col-span-7">
            {fields("w-full rounded-none border border-current/50 bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary", `justify-self-start rounded-none font-mono ${btn}`, {
              captionClass: "font-mono text-xs uppercase",
            })}
          </div>
        </div>,
        "py-20",
      );
    case "band":
      return section(
        <div className="mx-auto grid max-w-6xl gap-2">
          <div className="py-6">
            <Heading level={p.headingLevel} className="text-5xl leading-[0.95] text-balance sm:text-7xl">{glue(heading, Infinity)}</Heading>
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
    case "darkbed":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <Heading level={p.headingLevel} className="text-5xl leading-[0.95] text-balance italic sm:text-6xl">{glue(heading, Infinity)}</Heading>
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
    case "verse":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="min-w-0">
            <Heading level={p.headingLevel} className="text-5xl leading-none text-balance lowercase sm:text-7xl">{glue(heading, Infinity)}</Heading>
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
    case "column":
      return section(
        <div className="mx-auto max-w-6xl border-t-4 border-double border-current pt-6">
          <p className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">Courrier</p>
          <div className="mt-2 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div>
              <Heading level={p.headingLevel} className="text-4xl leading-[1.05] text-balance sm:text-6xl">{glue(heading, Infinity)}</Heading>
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
    case "soft":
      return section(
        <div className="mx-auto max-w-5xl rounded-[var(--radius)] bg-card p-6 text-card-foreground sm:p-10">
          <Heading level={p.headingLevel} className="text-4xl font-bold tracking-tight text-balance lowercase sm:text-5xl">{glue(heading, Infinity)}</Heading>
          {intro && <p className="mt-4 max-w-prose text-pretty text-muted-foreground">{intro}</p>}
          {highlights.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {highlights.map((h, i) => (
                <li key={i} className="rounded-full bg-muted px-4 py-2 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{h.title}</span> {h.description}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8 rounded-[var(--radius)] bg-muted p-5 sm:p-8">
            {fields("w-full rounded-[calc(var(--radius)*0.6)] border border-border bg-card px-4 py-2.5 text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary", `justify-self-start rounded-full px-8 ${btn}`, { captionClass: "text-sm font-medium" })}
          </div>
        </div>,
        "py-16",
      );
    case "nightdesk":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <Heading level={p.headingLevel} className="text-4xl leading-[0.95] text-balance uppercase sm:text-6xl">{glue(heading, Infinity)}</Heading>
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
    case "oneword":
      return section(
        <div className="mx-auto max-w-7xl">
          <Heading level={p.headingLevel} className="text-[clamp(3.5rem,15vw,11rem)] leading-[0.82] text-balance uppercase">{glue(heading, Infinity)}</Heading>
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
              <Heading level={p.headingLevel} className="text-4xl leading-none text-balance sm:text-6xl">{glue(heading, Infinity)}</Heading>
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
    default:
      return contact66(layout, { p, t, btn, fields, section });
  }
}
