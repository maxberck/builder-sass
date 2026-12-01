import type { JSX } from "react";
import type { ContactFormLayout } from "@/components/puck-blocks/contact/ContactForm";
import { MIST } from "@/components/puck-blocks/surfaces/spectrum";
import { Heading } from "@/components/puck-blocks/tokens/tones";
import { underline, type ContactContext } from "./context";

// ContactForm layouts: Minimal, Apple / Soft UI, Suisse, Bento, Technique, Data viz.
// veil      = Ethereal: one pale centred card rising out of mist, hairline inputs, notes as a quiet airy row.
// fieldrow = every field on one line from lg
// narrow = 28rem form flush left, notes low right
// message = large message left, name / e-mail stacked right
// after = form first, heading and notes under it
// soft      = Soft Utility: soft card, rounded inputs on the muted tray, notes as rounded labels.
// ledger = one field per ruled row, caption column left
// three = heading | form | notes in three columns
// cells     = bordered cells sharing hairlines
// metadata  = Micrographics: every field coded (F-01…) with a mono caption column, notes as a tiny metadata table.

export function contactSober(layout: ContactFormLayout, { section, p, heading, intro, t, highlights, fields, btn, h, lede, line, list, box, tone, notes }: ContactContext): JSX.Element | null {
  switch (layout) {
    // Minimal
    case "split":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[2fr_3fr] lg:gap-20">
          <div>
            <Heading level={p.headingLevel} className="text-4xl font-light text-balance sm:text-5xl">{heading}</Heading>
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
    case "fieldrow":
      return section(
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
            {h("text-4xl leading-none sm:text-6xl")}
            {lede()}
          </div>
          <div className="mt-10 border-y border-current/40 py-6">
            {fields(line, `self-end rounded-none px-6 ${btn}`, {
              formClass: "grid gap-6 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none lg:items-end [&_textarea]:lg:h-11 [&_[role=status]]:lg:hidden [&_[role=status]]:lg:empty:hidden",
              captionClass: "text-sm",
              fullClass: "max-lg:sm:col-span-2",
            })}
          </div>
          {list("mt-6 grid gap-6 sm:grid-cols-3")}
        </div>,
        "py-16",
      );
    case "narrow":
      return section(
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[28rem_minmax(0,1fr)]">
          <div>
            {h("text-3xl leading-tight sm:text-4xl")}
            {lede("mt-3")}
            <div className="mt-8">{fields(line, `justify-self-start rounded-none px-8 ${btn}`, { formClass: "grid gap-6", fullClass: "", captionClass: "text-sm" })}</div>
          </div>
          {list("space-y-6 self-end lg:justify-self-end lg:text-right")}
        </div>,
        "py-24",
      );
    case "message":
      return section(
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-x-12 gap-y-3 lg:grid-cols-2 lg:items-end">
            {h("text-4xl leading-none sm:text-6xl")}
            {lede()}
          </div>
          <div className="mt-8">
            {fields(box, `justify-self-start rounded-[var(--radius)] px-8 ${btn}`, {
              formClass: "grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] [&>label:has(textarea)]:lg:col-start-1 [&>label:has(textarea)]:lg:row-start-1 [&>label:has(textarea)]:lg:row-span-4 [&_textarea]:lg:h-full [&_textarea]:lg:min-h-64 [&>label:not(:has(textarea))]:lg:col-start-2 [&>button]:lg:col-start-2 [&>p]:lg:col-span-2",
              captionClass: "text-sm",
              fullClass: "",
            })}
          </div>
          {list("mt-8 grid gap-x-10 gap-y-4 border-t border-current/30 pt-5 sm:grid-cols-2")}
        </div>,
        "py-16",
      );
    case "after":
      return section(
        <div className="mx-auto max-w-5xl">
          {fields(`${line} text-lg`, `justify-self-end rounded-none px-8 ${btn}`, { formClass: "grid gap-6 sm:grid-cols-2", captionClass: "text-sm" })}
          <div className="mt-12 grid gap-8 border-t-4 border-current pt-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div>
              {h("text-5xl leading-[0.95] sm:text-7xl")}
              {lede("mt-4")}
            </div>
            {list("space-y-3 self-end")}
          </div>
        </div>,
        "py-16",
      );
    // Apple / Soft UI
    case "soft":
      return section(
        <div className="mx-auto max-w-5xl rounded-[var(--radius)] bg-card p-6 text-card-foreground sm:p-10">
          <Heading level={p.headingLevel} className="text-4xl font-bold tracking-tight text-balance lowercase sm:text-5xl">{heading}</Heading>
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
    // Suisse
    case "index":
      // Swiss index: 12-column grid, heading flush left, numbered notes, labels in their own column.
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 border-t-4 border-current pt-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Heading level={p.headingLevel} className="text-[min(3rem,9.5vw)] leading-[0.95] font-bold tracking-tight text-balance sm:text-6xl">{heading}</Heading>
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
    case "ledger":
      return section(
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-x-8 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <p aria-hidden className="max-sm:hidden" />
            <div>
              {h("text-4xl leading-none sm:text-5xl")}
              {lede("mt-4")}
            </div>
          </div>
          <div className="mt-8 border-t-2 border-current">
            {fields("w-full border-0 bg-transparent px-0 py-4 outline-none focus-visible:shadow-[0_2px_0_var(--ring)]", `mt-6 justify-self-start rounded-none px-8 sm:ml-[12rem] ${btn}`, {
              formClass: "grid",
              fieldClass: "grid gap-x-8 border-b border-current/30 sm:grid-cols-[10rem_minmax(0,1fr)]",
              captionClass: "pt-4 text-sm",
              fullClass: "",
            })}
          </div>
          {list("mt-8 space-y-2 sm:ml-[12rem]", "flex flex-wrap gap-x-3")}
        </div>,
        "py-16",
      );
    case "three":
      return section(
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)]">
          <div>
            {h("text-4xl leading-none")}
            {lede("mt-4")}
          </div>
          <div className="border-current/30 lg:border-x lg:px-10">{fields(line, `justify-self-center rounded-[var(--radius)] px-10 ${btn}`, { formClass: "grid gap-6", fullClass: "", captionClass: "text-sm" })}</div>
          {list("space-y-6", "border-t border-current/40 pt-3")}
        </div>,
        "py-20",
      );
    // Bento
    case "cells":
      return section(
        <div className="mx-auto max-w-6xl border-2 border-current">
          <div className="grid border-b-2 border-current lg:grid-cols-2">
            <div className="p-5 sm:p-8">{h("text-4xl leading-none sm:text-5xl")}</div>
            {intro && <p className="border-current p-5 text-pretty max-lg:border-t-2 sm:p-8 lg:border-l-2">{intro}</p>}
          </div>
          {fields("w-full border-0 bg-transparent px-0 pt-1 outline-none focus-visible:shadow-[0_2px_0_var(--ring)]", `m-4 justify-self-start rounded-none px-8 ${btn}`, {
            formClass: "grid sm:grid-cols-2 [&>label]:border-b [&>label]:border-current/40 [&>label]:p-4 [&>label:nth-child(2)]:sm:border-l [&>p]:px-4 [&>p]:pb-3",
            fieldClass: "block",
            captionClass: "block text-xs",
          })}
          {notes.length > 0 && (
            <dl className="grid border-t-2 border-current sm:grid-flow-col sm:auto-cols-fr">
              {notes.map((n, i) => (
                <div key={i} className="border-current/40 p-4 sm:not-first:border-l">
                  <dt className="font-semibold">{n.title}</dt>
                  <dd className={`text-sm ${t.muted}`}>{n.description}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>,
        "py-16",
      );
    // Technique
    case "logbook":
      return section(
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <Heading level={p.headingLevel} className="text-3xl text-balance uppercase sm:text-4xl">{heading}</Heading>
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
              <Heading level={p.headingLevel} className="site-heading text-4xl uppercase sm:text-5xl">{heading}</Heading>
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
    case "docket":
      // Steampunk roasting docket: N° / date cells, tick-list notes, boxed inputs on a brass top bar.
      return section(
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[var(--radius)] border border-current/40">
          <div className="grid grid-cols-[1fr_auto_auto] border-b border-current/40 bg-primary text-primary-foreground">
            <Heading level={p.headingLevel} className="site-heading px-5 py-3 text-xl">{heading}</Heading>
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
    case "metadata":
      return section(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Heading level={p.headingLevel} className="text-4xl leading-tight text-balance sm:text-5xl">{heading}</Heading>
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
    default:
      return null;
  }
}
