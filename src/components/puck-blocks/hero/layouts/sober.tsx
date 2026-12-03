import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { MIST } from "@/components/puck-blocks/surfaces/spectrum";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Minimal, Apple / Soft UI, Suisse, Bento, Technique, Data viz.
// haze      = Ethereal: the photo dissolving into morning mist, a thin name floating out of the haze, `board` as the seasons.
// utility   = Soft Utility: one soft card (name, lede, CTAs, `board` as a two-column spec table) beside a rounded photo.
// raster   = Swiss: visible 12-column guides, flush-left giant name, red rule, `board` as a numbered index, square photo.
// facts = heading beside a ruled `board` table
// label    = Utilitarian: the name on an equipment plate, `board` as coded fields, photo with crop marks, `note` = plate number.
// micro     = Micrographics: a dense label grid — coded badge, the name, a hairline-framed photo with its figure label, `board`
//             as a mono metadata table.
// triple = data | copy | photo
// quarter = 2x2, copy and photo on opposite corners
// gutter = narrow copy, small photo low right
// stackline = board as full-width rows
// ledgerside = photo bleeding left half, 2x2 numbers
// window = large square, copy on the diagonal
// tray = 2x2 cells
// gaugeline = data row, panorama
// sheetorder = order rows, two stacked photos

export function heroSober(layout: HeroLayout, { shown, t, p, lines, img, wrap, badge, h1, sub, pic, a, cols, head, rows, numbers, b }: HeroContext): JSX.Element | null {
  // Minimal
  if (layout === "split" && shown[0]) {
    return (
      <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            {p.badge && <p className={`text-sm font-medium ${t.muted}`}>{p.badge}</p>}
            <h1 className="mt-3 text-5xl leading-[1.02] text-balance sm:text-6xl">{p.heading}</h1>
            {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          <img src={shown[0].url} alt={shown[0].alt} className="aspect-[4/5] w-full rounded-[var(--radius)] object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
        </div>
      </section>
    );
  }
  // Bento
  if (layout === "pane") {
    const pill = p.badge && <p className="rounded-full bg-foreground/85 px-4 py-1.5 text-sm whitespace-nowrap text-background"><span aria-hidden>● </span>{p.badge}</p>;
    const card = p.note && <p className="max-w-[16rem] rounded-[var(--radius)] bg-card px-4 py-3 text-sm whitespace-pre-line text-card-foreground">{p.note}</p>;
    return (
      <section className={`p-2 sm:p-3 ${t.section}`}>
        <div className={`grid gap-2 sm:gap-3 ${shown[0] ? "lg:grid-cols-2" : ""}`}>
          <div className="rounded-[calc(var(--radius)*1.5)] border border-primary/50 p-1.5">
            <div className="flex h-full flex-col rounded-[var(--radius)] border border-primary/50 bg-card px-6 py-10 text-card-foreground sm:px-10 sm:py-14">
              {!shown[0] && (pill || card) && <div className="mb-8 flex flex-wrap items-start gap-3">{pill}{card}</div>}
              <h1 className="text-5xl leading-[0.95] text-balance break-words sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className="mt-5 max-w-md text-lg text-pretty">{p.subheading}</p>}
              {lines.length > 0 && (
                <ul className="mt-8 divide-y divide-current/15 border-y border-current/15">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-4 py-4">
                      <span className="site-heading min-w-0 text-xl break-words">{l.name}</span>
                      {l.price && <span className="max-w-[40%] shrink-0 text-right font-mono text-sm tabular-nums">{l.price}</span>}
                    </li>
                  ))}
                </ul>
              )}
              <Ctas p={p} />
            </div>
          </div>
          {shown[0] && (
            <div className="motion-media relative isolate min-h-[60svh] overflow-hidden rounded-[var(--radius)] lg:min-h-[86svh]">
              <img src={shown[0].url} alt={shown[0].alt} className="absolute inset-0 -z-10 size-full object-cover" />
              {pill && <div className="absolute top-4 left-1/2 -translate-x-1/2">{pill}</div>}
              {card && <div className="absolute right-3 bottom-3 left-3 flex justify-end">{card}</div>}
            </div>
          )}
        </div>
      </section>
    );
  }
  switch (layout) {
    // Minimal
    case "haze":
      return (
        <section className={`px-6 pt-8 pb-16 sm:pt-12 sm:pb-24 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {img && (
              <div className="motion-media relative overflow-hidden rounded-[var(--radius)]">
                <img src={img.url} alt={img.alt} className="aspect-[16/10] w-full object-cover sm:aspect-[21/9]" />
                <div aria-hidden data-ornament="" className={`absolute inset-x-0 bottom-0 h-2/3 rotate-180 ${MIST}`} />
              </div>
            )}
            <div className={`relative mx-auto max-w-2xl text-center ${img ? "-mt-12 sm:-mt-24" : ""}`}>
              {p.badge && <p className="text-xs tracking-[0.4em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none font-light text-balance sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mx-auto mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} center />
              {lines.length > 0 && (
                <dl className="mx-auto mt-10 flex max-w-lg flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
                  {lines.map((l, i) => (
                    <div key={i}>
                      <dt className="tracking-[0.25em] uppercase opacity-70">{l.name}</dt>
                      <dd className="site-heading text-xl whitespace-pre-line">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      );
    case "gutter":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {badge}
            {h1("mt-4 text-5xl leading-none sm:text-6xl")}
            {sub("mt-6 max-w-[38ch]")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-40">
            {pic(a, "aspect-[4/5]")}
            {p.note && <p className={`mt-3 font-mono text-xs whitespace-pre-line ${t.muted}`}>{p.note}</p>}
          </div>
          <div className="lg:col-span-12">{cols()}</div>
        </div>,
      );
    case "window":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {badge}
            {h1("mt-3 text-5xl leading-[0.95] lg:text-6xl")}
          </div>
          {pic(a, "h-60 sm:h-[30rem] lg:aspect-square lg:h-auto")}
          <div className="self-end">
            {p.note && <p className="site-heading text-xl italic">{p.note}</p>}
            {sub("mt-3 text-base")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
        </div>,
        "px-6 py-10 sm:py-14",
      );
    // Apple / Soft UI
    case "utility":
      return (
        <section className={`px-4 py-8 sm:px-6 sm:py-14 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]" : ""}`}>
            <div className="min-w-0 rounded-[var(--radius)] bg-card p-6 text-card-foreground sm:p-10">
              {p.badge && <p className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">{p.badge}</p>}
              <h1 className="mt-5 text-5xl leading-[0.95] font-bold tracking-tight text-balance lowercase sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className="mt-4 max-w-md text-pretty text-muted-foreground">{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-border bg-border text-sm">
                  {lines.map((l, i) => (
                    <div key={i} className="bg-card px-4 py-3">
                      <dt className="text-xs text-muted-foreground">{l.name}</dt>
                      <dd className="mt-0.5 font-medium tabular-nums">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                <img src={img.url} alt={img.alt} className="aspect-[4/3] size-full object-cover lg:aspect-auto" />
              </div>
            )}
          </div>
        </section>
      );
    // Suisse
    case "raster":
      return (
        <section className={`relative overflow-hidden px-6 pt-12 pb-16 sm:pt-16 ${t.section}`}>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-6xl -translate-x-1/2 grid-cols-12 gap-6 px-6 lg:grid">
            {Array.from({ length: 12 }, (_, i) => <span key={i} className="border-l border-current/[0.07] last:border-r" />)}
          </div>
          <div className="relative mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
            {p.badge && <p className="text-sm font-bold lg:col-span-12"><span aria-hidden className="text-primary">● </span>{p.badge}</p>}
            <h1 className="text-[min(var(--site-cap,99rem),clamp(3.5rem,14vw,12rem))] leading-[0.82] pb-[0.16em] font-bold tracking-[-0.04em] break-words lg:col-span-12">{p.heading}</h1>
            <span aria-hidden className="h-1.5 bg-primary lg:col-span-12" />
            <div className="lg:col-span-5">
              {p.subheading && <p className="text-xl leading-snug text-pretty">{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {lines.length > 0 && (
              <ol className="lg:col-span-3 lg:col-start-6">
                {lines.map((l, i) => (
                  <li key={i} className="grid grid-cols-[2.25rem_1fr] border-t border-current py-2.5">
                    <span className="font-bold text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span><strong className="block">{l.name}</strong>{l.price && <span className={`text-sm whitespace-pre-line ${t.muted}`}>{l.price}</span>}</span>
                  </li>
                ))}
              </ol>
            )}
            {img && (
              <div className="motion-media overflow-hidden lg:col-span-4 lg:col-start-9">
                <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
              </div>
            )}
          </div>
        </section>
      );
    case "facts":
      return head(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
          <div>
            {badge}
            {h1("mt-3 text-[min(2.4rem,8.4vw)] leading-none sm:text-6xl")}
            {sub("mt-5")}
            {p.primaryLabel && <Ctas p={p} onPrimary={p.tone === "primary"} />}
          </div>
          {rows("text-sm sm:text-base")}
        </div>,
        "border-b border-current/20 px-6 py-12 sm:py-16",
      );
    case "triple":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)] lg:gap-12">
          <div className="order-3 self-end lg:order-1">{numbers("flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] lg:flex-col lg:flex-nowrap lg:[&>*]:flex-none")}</div>
          <div className="order-1 lg:order-2 lg:border-x lg:border-current/25 lg:px-10">
            {badge}
            {h1("mt-3 text-5xl leading-[0.98] sm:text-6xl")}
            {sub("mt-6")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          <div className="order-2 lg:order-3">{pic(a, "h-56 lg:h-[32rem]")}</div>
        </div>,
      );
    case "quarter":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2 lg:grid-rows-2">
          <div className="lg:pr-10">
            {badge}
            {h1("mt-3 text-6xl leading-[0.92] sm:text-7xl")}
          </div>
          <div className="lg:row-span-2">{pic(a, "h-64 lg:h-full lg:min-h-[34rem]")}</div>
          <div className="self-end lg:pr-10">
            {sub()}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
            {rows("mt-8")}
          </div>
        </div>,
        "px-6 py-10 sm:py-14",
      );
    case "stackline":
      return wrap(
        <div className="mx-auto max-w-6xl">
          <div className="grid items-end gap-8 sm:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="sm:order-2">
              {badge}
              {h1("mt-2 text-6xl leading-[0.9] sm:text-8xl")}
              {sub("mt-5")}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {pic(a, "h-48 sm:h-64")}
          </div>
          {lines.length > 0 && (
            <dl className="mt-10 border-t-2 border-current">
              {lines.map((l, i) => (
                <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-8 border-b-2 border-current py-3">
                  <dt className="site-heading text-2xl sm:text-4xl">{l.name}</dt>
                  <dd className="text-lg tabular-nums sm:text-2xl">{l.price}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>,
        "px-6 py-10 sm:py-14",
      );
    case "ledgerside":
      return wrap(
        <div className="grid lg:min-h-[84svh] lg:grid-cols-2">
          {pic(a, "h-64 sm:h-96 lg:h-full")}
          <div className="flex flex-col justify-between gap-10 px-6 py-10 lg:px-14">
            <div>
              {badge}
              {h1("mt-3 text-5xl leading-none sm:text-7xl")}
              {sub("mt-5")}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {numbers("grid gap-px bg-border min-[26rem]:grid-cols-2 [&>div]:bg-background [&>div]:py-5 [&>div]:pr-4 min-[26rem]:[&>div:nth-child(even)]:pl-5")}
          </div>
        </div>,
        "",
      );
    // Bento
    case "tray":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-2">
          <div className="flex flex-col justify-center bg-muted p-6 sm:p-12">
            {badge}
            {h1("mt-2 text-5xl leading-[0.95] sm:text-7xl")}
          </div>
          {pic(a, "h-60 lg:h-full lg:min-h-[20rem]")}
          <div className="bg-foreground p-6 text-background max-lg:order-last sm:p-12">
            {p.note && <p className="site-heading text-2xl whitespace-pre-line">{p.note}</p>}
            {rows("mt-5")}
          </div>
          <div className="flex flex-col justify-center border-2 border-foreground p-6 sm:p-12">
            {sub()}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
        </div>,
        "p-3 sm:p-6",
      );
    // Technique
    case "label":
      return (
        <section className={`px-4 py-8 sm:px-6 sm:py-14 ${t.section}`}>
          <div className="mx-auto max-w-6xl border-2 border-current">
            {(p.badge || p.note) && (
              <div className="flex flex-wrap justify-between gap-2 border-b-2 border-current px-4 py-2 font-mono text-xs uppercase">
                <span>{p.badge}</span>
                {p.note && <span className="whitespace-pre-line">{p.note}</span>}
              </div>
            )}
            <div className={img ? "lg:grid lg:grid-cols-[1.25fr_1fr]" : ""}>
              <div className={`p-5 sm:p-8 ${img ? "lg:border-r-2 lg:border-current" : ""}`}>
                <h1 className="text-[min(var(--site-cap,99rem),clamp(3rem,10vw,7rem))] leading-[0.86] uppercase break-words">{p.heading}</h1>
                {p.subheading && <p className={`mt-5 max-w-xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                {lines.length > 0 && (
                  <dl className="mt-8 grid border-t-2 border-current sm:grid-cols-2">
                    {lines.map((l, i) => (
                      <div key={i} className="border-b border-current/40 py-3 sm:odd:pr-4">
                        <dt className={`font-mono text-xs uppercase ${t.muted}`}>{typeof l.name === "string" ? `${String(i + 1).padStart(2, "0")} · ${l.name}` : <>{String(i + 1).padStart(2, "0")} · {l.name}</>}</dt>
                        <dd className="mt-1 text-lg whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Ctas p={p} onPrimary={p.tone === "primary"} />
              </div>
              {img && (
                <figure className="p-8 sm:p-10">
                  <div className="relative">
                    {["-top-3 -left-3 border-t-2 border-l-2", "-top-3 -right-3 border-t-2 border-r-2", "-bottom-3 -left-3 border-b-2 border-l-2", "-right-3 -bottom-3 border-r-2 border-b-2"].map((c) => (
                      <span key={c} aria-hidden className={`absolute size-6 border-current ${c}`} />
                    ))}
                    <div className="motion-media overflow-hidden">
                      <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                    </div>
                  </div>
                  <figcaption className={`mt-5 font-mono text-xs uppercase ${t.muted}`}>{img.alt}</figcaption>
                </figure>
              )}
            </div>
          </div>
        </section>
      );
    case "micro":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-10 lg:grid-cols-12 lg:gap-8" : ""}`}>
            <div className="min-w-0 lg:col-span-5">
              {p.badge && <p className="w-fit border border-current px-2 py-0.5 font-mono text-xs tracking-[0.15em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[0.95] text-balance sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <table className="mt-8 w-full max-w-md border-t border-current font-mono text-xs tabular-nums">
                  {p.boardTitle && <caption className="pb-2 text-left tracking-[0.2em] uppercase">{p.boardTitle}</caption>}
                  <tbody>
                    {lines.map((l, i) => (
                      <tr key={i} className="border-b border-current/25">
                        <td className="w-8 py-1.5 text-primary">{String(i + 1).padStart(2, "0")}</td>
                        <th scope="row" className="py-1.5 text-left font-normal">{l.name}</th>
                        <td className="py-1.5 text-right">{l.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {img && (
              <figure className="lg:col-span-7">
                <div className="motion-media overflow-hidden border border-current p-1.5">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                </div>
                <figcaption className="mt-2 flex justify-between gap-4 font-mono text-[0.7rem] whitespace-pre-line uppercase">
                  <span>fig. a</span>
                  {p.note && <span className="text-right">{p.note}</span>}
                </figcaption>
              </figure>
            )}
          </div>
        </section>
      );
    case "gaugeline":
      return wrap(
        <>
          <div className="mx-auto max-w-7xl px-6 pt-10">
            <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <div>
                {badge}
                {h1("mt-2 text-5xl leading-none sm:text-7xl")}
              </div>
              <div>
                {sub()}
                <Ctas p={p} onPrimary={p.tone === "primary"} />
              </div>
            </div>
            {lines.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 border-t border-current/30 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
                {lines.map((l, i) => (
                  <div key={i} className="border-current/30 py-4 pr-4 sm:not-first:border-l sm:not-first:pl-5">
                    <dt className={`text-sm ${t.muted}`}>{l.name}</dt>
                    <dd className="site-heading text-2xl tabular-nums">{l.price}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {pic(a, "h-56 sm:h-80")}
          {p.note && <p className={`mx-auto max-w-7xl px-6 py-3 font-mono text-xs ${t.muted}`}>{p.note}</p>}
        </>,
        "",
      );
    case "sheetorder":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="border-2 border-current bg-card p-5 text-card-foreground sm:p-8">
            {badge}
            {h1("mt-2 text-5xl leading-none sm:text-6xl")}
            {p.subheading && <p className="mt-4 max-w-prose text-pretty text-muted-foreground">{p.subheading}</p>}
            {rows("mt-6")}
            <Ctas p={p} />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {pic(a, "h-40 lg:h-72")}
            {pic(b, "h-40 lg:h-56")}
          </div>
        </div>,
        "px-6 py-8 sm:py-12",
      );
    default:
      return null;
  }
}
