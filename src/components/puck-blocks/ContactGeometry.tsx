import type { JSX } from "react";
import type { ContactFormLayout } from "./ContactForm";
import type { Ctx } from "./ContactSites21to25";
import { Heading } from "./tones";

// 2026-11-30 rework: forms told apart by geometry (where the fields, the heading and the 0-5 notes sit), no drawing.
// sentence  = the fields run on as one sentence        | ledger = one field per ruled row, caption column left
// photo     = photo left half, form right              | fieldrow = every field on one line from lg
// inverse   = dark field, huge heading low left        | sidebar = form first, notes in a right column
// footnotes = heading across, 3-column form, notes as footnotes | narrow = 28rem form flush left, notes low right
// halves    = brand half with heading + notes, form half | message = large message left, name / e-mail stacked right
// cells     = bordered cells sharing hairlines         | after = form first, heading and notes under it
// spine     = heading set vertically beside the form   | three = heading | form | notes in three columns

export function contactGeometry(layout: ContactFormLayout, { p, t, btn, fields, section }: Ctx): JSX.Element | null {
  const { heading, intro } = p;
  const notes = p.highlights ?? [];
  const line = "w-full rounded-none border-0 border-b border-current/50 bg-transparent px-0 py-2 outline-none focus-visible:border-current focus-visible:shadow-[0_2px_0_var(--ring)]";
  const box = "w-full rounded-[var(--radius)] border border-current/50 bg-transparent px-3 py-2 outline-none focus-visible:border-current focus-visible:ring-2 focus-visible:ring-ring";
  const h = (cls: string) => <Heading level={p.headingLevel} className={`text-balance ${cls}`}>{heading}</Heading>;
  const lede = (cls = "") => intro && <p className={`max-w-prose text-pretty ${t.muted} ${cls}`}>{intro}</p>;
  const list = (cls: string, row = "") =>
    notes.length > 0 && (
      <dl className={cls}>
        {notes.map((n, i) => (
          <div key={i} className={row}>
            <dt className="font-semibold">{n.title}</dt>
            <dd className={`text-sm ${t.muted}`}>{n.description}</dd>
          </div>
        ))}
      </dl>
    );
  switch (layout) {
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
    case "photo":
      return (
        <section id={p.anchorId || undefined} className={t.section}>
          <div className={p.image ? "lg:grid lg:grid-cols-2" : "mx-auto max-w-4xl"}>
            {p.image && (
              <div className="bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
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
    default:
      return null;
  }
}
