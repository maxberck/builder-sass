import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { FIELDS } from "@/components/puck-blocks/surfaces/affiches";
import { PhotoCorners } from "@/components/puck-blocks/surfaces/album";
import { GOUGE } from "@/components/puck-blocks/surfaces/criee";
import { ONE_INK, OVERPRINT } from "@/components/puck-blocks/surfaces/zine";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Imprimé / Gravure, Papier / Collage, Rétro / Vintage.
// riso      = Risograph: one-ink photo with a misregistered second-ink copy, overprinted name, `board` as stamped chips.
// cyanotype  = Cyanotype: the photo printed in Prussian blue (shadows blue, lights paper), pinned as a sheet with its exposure
//              time; `board` as the glass list.
// linocut    = Linocut: a carved black block across the screen, the photo printed hard in one ink beside the name cut out in
//              paper white (an `overlay` Navbar may sit above it).
// sachplakat = Plakatstil: one object on a flat poster field, the name set huge below it, `board` as the departures bar.
// sketch    = Conceptual Sketch: photo overdrawn with pencil construction lines (plate circle, axes), `note` on a dimension line,
//             `board` as dashed callouts.
// pasted    = Mixed Media: each word of the name on a pasted paper strip, photocopied photo with tape, `note` as a poster ticket,
//             `board` as strips (an `overlay` Navbar may sit above it).
// corners = Scrapbook: two prints mounted with photo corners on the album page, ink-stamped captions, `board` as trip stops.
// plank     = South West: slab name over a wide photo plank (burnt inner edge), `note` as a hanging tag, `board` as pit times.
// cameo     = Victorian: oval photo in a double engraved frame, name on a ribbon, `board` as playbill lines.
// porthole  = Steampunk: round photo in a riveted brass ring, `note` beside a conic dial, `board` as plate rows.
// souvenir  = Kitsch: photo on a perforated postcard, `badge` as a script banner, `note` on a stamp, `board` inside a postmark.
// lace      = Shabby Chic: round photo in a dotted lace ring, today's cakes (`board`) on a slightly askew handwritten card.

// Torn paper edge for the pasted strips (slightly ragged top and bottom).
const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";

export function heroPrint(layout: HeroLayout, { p, t, shown, img, lines }: HeroContext): JSX.Element | null {
  // Rétro / Vintage
  if (layout === "board") {
    const lines = (p.board ?? []).filter((l) => l.name);
    return (
      <section className={`px-4 py-6 sm:px-6 sm:py-16 ${t.section}`}>
        <div className={`mx-auto grid max-w-6xl gap-4 sm:gap-6 ${shown[0] ? "lg:grid-cols-[1fr_1.15fr]" : ""}`}>
          {shown[0] && (
            <div className="motion-media overflow-hidden rounded-[var(--radius)]">
              <img src={shown[0].url} alt={shown[0].alt} className="aspect-[16/9] size-full object-cover sm:aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]" />
            </div>
          )}
          <div className="flex flex-col gap-8 rounded-[var(--radius)] bg-foreground p-6 text-background sm:p-12">
            <div>
              {p.badge && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-4xl leading-[1.02] text-balance break-words sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className="mt-5 max-w-lg text-lg text-pretty">{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            {lines.length > 0 && (
              <div className="border-t border-dashed border-background/40 pt-6">
                {p.boardTitle && <p className="site-heading text-2xl italic">{p.boardTitle}</p>}
                <ul className="mt-3">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-baseline gap-3 py-1.5">
                      <span className="site-heading min-w-0 break-words text-lg">{l.name}</span>
                      <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-background/40" />
                      {l.price && <span className="max-w-1/2 shrink-0 text-right font-mono tabular-nums">{l.price}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }
  switch (layout) {
    // Imprimé / Gravure
    case "riso":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit bg-ring px-2 py-0.5 text-sm font-semibold text-background uppercase">{p.badge}</p>}
              <h1 className={`mt-4 text-5xl leading-[1.05] break-words text-primary uppercase sm:text-7xl ${OVERPRINT}`}>{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} className={`border-2 border-primary px-3 py-1 text-sm ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                      <span className="font-semibold uppercase">{l.name}</span> <span className="tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="relative order-first mx-auto w-full max-w-[18rem] sm:max-w-md lg:order-none">
                {/* second ink, off-register under the first */}
                <div aria-hidden className="absolute inset-0 translate-x-2 translate-y-1.5 bg-ring/70" />
                <div className="motion-media relative overflow-hidden bg-primary">
                  <img src={img.url} alt={img.alt} className={`aspect-[4/3] w-full object-cover sm:aspect-[4/5] ${ONE_INK}`} />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    case "cyanotype":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none text-balance italic sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <dl className="mt-8 max-w-sm divide-y divide-border border-y border-border">
                  {lines.map((l, i) => (
                    <div key={i} className="flex justify-between gap-4 py-2">
                      <dt>{l.name}</dt>
                      <dd className="tabular-nums whitespace-pre-line">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <figure className="order-first mx-auto w-full max-w-[18rem] -rotate-1 bg-primary p-3 pb-8 text-primary-foreground sm:max-w-md lg:order-none">
                {/* Cyanotype print: grey photo screened onto the Prussian field — shadows go blue, lights stay paper. */}
                <div className="motion-media relative overflow-hidden bg-background">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover opacity-90 mix-blend-screen grayscale contrast-125 sm:aspect-[4/5]" />
                </div>
                {p.note && <figcaption className="mt-2 font-mono text-xs">{p.note}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      );
    case "linocut":
      return (
        <section className="relative overflow-hidden bg-foreground px-6 pt-24 pb-14 text-background sm:pt-28 sm:pb-20">
          <div aria-hidden data-ornament="" className={`absolute inset-0 opacity-15 ${GOUGE}`} />
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit bg-primary px-3 py-1 text-sm font-bold text-primary-foreground uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-6xl leading-[0.9] break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className="mt-5 max-w-md text-lg text-pretty opacity-90">{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2 text-sm">
                  {lines.map((l, i) => (
                    <li key={i} className="border-2 border-background px-3 py-1"><span className="font-bold uppercase">{l.name}</span> <span className="tabular-nums">{l.price}</span></li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="order-first mx-auto w-full max-w-[18rem] rotate-1 bg-background p-3 sm:max-w-md lg:order-none">
                {/* One-ink relief print: hard black-and-white on the printing paper. */}
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover mix-blend-multiply grayscale contrast-200 sm:aspect-[4/5]" />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    case "sachplakat":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl border-[3px] border-foreground ${FIELDS[0]}`}>
            <div className={`grid ${img ? "lg:grid-cols-[1fr_1.1fr]" : ""}`}>
              {img && (
                <div className="grid place-items-center bg-muted p-6 sm:p-10">
                  <div className="motion-media w-full max-w-[14rem] overflow-hidden rounded-full border-[3px] border-foreground sm:max-w-sm">
                    <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  </div>
                </div>
              )}
              <div className="flex min-w-0 flex-col justify-end p-6 sm:p-10">
                {p.badge && <p className="text-sm font-bold tracking-[0.2em] uppercase">{p.badge}</p>}
                <h1 className="mt-3 text-5xl leading-[0.9] break-words uppercase sm:text-7xl">{p.heading}</h1>
                {p.subheading && <p className="mt-5 max-w-md text-lg text-pretty opacity-90">{p.subheading}</p>}
                <div className="[&_a:first-child]:bg-muted [&_a:first-child]:text-muted-foreground [&_a:first-child:hover]:bg-muted/85">
                  <Ctas p={p} onPrimary={p.tone === "primary"} />
                </div>
              </div>
            </div>
            {lines.length > 0 && (
              <ul className="flex flex-wrap border-t-[3px] border-foreground bg-foreground text-background">
                {lines.map((l, i) => (
                  <li key={i} className="flex-1 basis-40 border-r border-background/30 px-4 py-2 font-mono text-sm last:border-0">
                    <span className="font-bold">{l.name}</span> <span className="tabular-nums">{l.price}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    // Papier / Collage
    case "sketch":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : ""}`}>
            <div>
              {p.badge && <p className="site-heading text-lg text-primary">{p.badge}</p>}
              <h1 className="mt-2 text-6xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              <svg aria-hidden viewBox="0 0 240 10" className="mt-4 h-2.5 w-56 text-current/60">
                <path d="M2 6c40-3 80-4 120-2s78 3 116-1" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="5 3" strokeLinecap="round" />
              </svg>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <div className="mt-8 max-w-lg">
                  {p.boardTitle && <p className="site-heading text-primary">{p.boardTitle}</p>}
                  <ul className="mt-2 space-y-2">
                    {lines.map((l, i) => (
                      <li key={i} className="grid grid-cols-[auto_1fr_auto] items-baseline gap-3">
                        <span className="site-heading">{l.name}</span>
                        <span aria-hidden className="border-b border-dashed border-current/40" />
                        <span className="text-sm whitespace-pre-line tabular-nums">{l.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {img && (
              <figure>
                <div className="relative">
                  <div className="motion-media overflow-hidden">
                    <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  </div>
                  {/* Pencil construction lines drawn over the photo: plate circle, axes, rim. */}
                  <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full text-white/85">
                    <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeDasharray="4 3">
                      <circle cx="50" cy="50" r="36" vectorEffect="non-scaling-stroke" />
                      <circle cx="50" cy="50" r="44" vectorEffect="non-scaling-stroke" strokeDasharray="1 3" />
                      <path d="M50 2v96M2 50h96" vectorEffect="non-scaling-stroke" />
                    </g>
                  </svg>
                </div>
                {p.note && (
                  <figcaption className="mt-3 grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-2 text-primary">
                    <span aria-hidden className="h-3 border-l border-current" />
                    <span aria-hidden className="border-t border-current" />
                    <span className="site-heading text-center text-sm whitespace-pre-line">{p.note}</span>
                    <span aria-hidden className="border-t border-current" />
                    <span aria-hidden className="h-3 border-l border-current" />
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </section>
      );
    case "pasted": {
      const words = typeof p.heading === "string" ? p.heading.split(/\s+/).filter(Boolean) : [p.heading];
      return (
        <section className={`site-grain overflow-hidden px-6 pt-28 pb-16 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-12" : ""}`}>
            {img && (
              <figure className="relative lg:col-span-7">
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover contrast-125 saturate-[.85]" />
                </div>
                <span aria-hidden data-ornament="" className="absolute -top-3 left-10 h-6 w-28 -rotate-6 bg-foreground/70" />
                {p.note && (
                  <p className="absolute right-4 -bottom-5 rotate-2 bg-primary px-3 py-2 font-mono text-sm whitespace-pre-line text-primary-foreground">{p.note}</p>
                )}
              </figure>
            )}
            <div className="lg:col-span-5">
              {p.badge && <p className="inline-block bg-foreground px-2 py-1 font-mono text-xs text-background uppercase">{p.badge}</p>}
              <h1 className="mt-5 text-6xl leading-none uppercase sm:text-7xl" aria-label={typeof p.heading === "string" ? p.heading : undefined}>
                {words.map((w, i) => (
                  <span key={i} aria-hidden data-ornament="shape" className={`mr-2 mb-2 inline-block bg-foreground px-3 pt-2 pb-1 text-background ${TORN} ${i % 2 ? "rotate-1" : "-rotate-1"}`}>{w}</span>
                ))}
              </h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <ul className="mt-8 space-y-2">
                  {lines.map((l, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-x-4 border-l-4 border-primary bg-card px-3 py-2 font-mono text-sm text-card-foreground">
                      <span>{l.name}</span>
                      <span className="whitespace-pre-line">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
          </div>
        </section>
      );
    }
    case "corners":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16" : ""}`}>
            <div>
              {p.badge && <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <ol className="mt-8 max-w-sm border-l-2 border-dashed border-primary/60 pl-4 text-sm">
                  {lines.map((l, i) => (
                    <li key={i} className="py-1"><span className="site-heading">{l.name}</span> <span className="font-mono text-primary">{l.price}</span></li>
                  ))}
                </ol>
              )}
            </div>
            {img && (
              <div className="grid grid-cols-[1.3fr_1fr] items-start gap-5 rounded-[var(--radius)] bg-card p-5 text-card-foreground sm:gap-8 sm:p-8">
                {shown.slice(0, 2).map((s, i) => (
                  <figure key={i} className={`relative bg-background p-2 pb-3 ${i ? "mt-14" : ""}`}>
                    <div className="motion-media overflow-hidden">
                      <img src={s.url} alt={s.alt} className={`w-full object-cover ${i ? "aspect-square" : "aspect-[4/5]"}`} />
                    </div>
                    <PhotoCorners />
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    // Rétro / Vintage
    case "plank":
      return (
        <section className={`px-4 py-10 sm:px-6 sm:py-14 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {p.badge && <p className={`font-mono text-xs uppercase ${t.muted}`}>{p.badge}</p>}
            <h1 className="mt-3 text-[min(var(--site-cap,99rem),clamp(3.25rem,12vw,9.5rem))] leading-[0.86] uppercase break-words">{p.heading}</h1>
            {img && (
              <figure className="relative mt-8">
                <div className="motion-media relative overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[16/10] w-full object-cover sm:aspect-[21/8]" />
                </div>
                {p.note && (
                  <p className="absolute -top-5 right-4 rotate-3 border-2 border-foreground bg-card px-4 pt-5 pb-3 font-mono text-xs leading-relaxed whitespace-pre-line text-card-foreground uppercase sm:right-10">
                    <span aria-hidden className="absolute top-1.5 left-1/2 size-2.5 -translate-x-1/2 rounded-full border-2 border-foreground" />
                    {p.note}
                  </p>
                )}
              </figure>
            )}
            <div className={`mt-8 ${lines.length > 0 ? "grid gap-10 lg:grid-cols-[1.2fr_1fr]" : ""}`}>
              <div>
                {p.subheading && <p className={`max-w-xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                <Ctas p={p} onPrimary={p.tone === "primary"} />
              </div>
              {lines.length > 0 && (
                <div>
                  {p.boardTitle && <p className="font-mono text-xs uppercase">{p.boardTitle}</p>}
                  <dl className="mt-3 border-t-4 border-current">
                    {lines.map((l, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-4 border-b border-current/30 py-2.5">
                        <dt className="site-heading min-w-0 text-lg uppercase break-words">{l.name}</dt>
                        <dd className="max-w-[60%] shrink-0 text-right font-mono text-sm whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    case "cameo":
      return (
        <section className={`px-6 py-14 text-center sm:py-20 ${t.section}`}>
          <div className="mx-auto max-w-3xl">
            {p.badge && <p className="text-xs tracking-[0.3em] uppercase">{p.badge}</p>}
            {img && (
              <figure className="mx-auto mt-6 w-56 rounded-[50%] border-[6px] border-double border-primary p-2 sm:w-72">
                <div className="motion-media overflow-hidden rounded-[50%]">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
              </figure>
            )}
            <div className={`relative mx-auto inline-block max-w-full bg-primary px-8 py-3 text-primary-foreground [clip-path:polygon(0_0,100%_0,95%_50%,100%_100%,0_100%,5%_50%)] sm:px-14 ${img ? "-mt-6" : "mt-6"}`}>
              <h1 className="text-4xl leading-tight text-balance break-words sm:text-6xl">{p.heading}</h1>
            </div>
            <p aria-hidden className="mt-5 text-primary">— ✦ —</p>
            {p.subheading && <p className={`mx-auto mt-3 max-w-xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            {lines.length > 0 && (
              <div className="mx-auto mt-8 max-w-md border-y border-current/40 py-5">
                {p.boardTitle && <p className="text-xs tracking-[0.3em] uppercase">{p.boardTitle}</p>}
                <ul className="mt-2 space-y-1">
                  {lines.map((l, i) => (
                    <li key={i} className={["site-heading text-2xl uppercase", "site-heading text-xl italic", "text-sm tracking-[0.2em] uppercase"][i % 3]}>
                      {l.name}{l.price && <span className="tabular-nums"> · {l.price}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
          </div>
        </section>
      );
    case "porthole":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20" : ""}`}>
            {img && (
              <figure className="relative mx-auto w-full max-w-[26rem] rounded-full bg-primary p-4 sm:p-5">
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i / 8) * 2 * Math.PI;
                  return (
                    <span key={i} data-rivet aria-hidden className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/70"
                      style={{ left: `calc(50% + ${Math.cos(a).toFixed(3)} * (50% - 0.6rem))`, top: `calc(50% + ${Math.sin(a).toFixed(3)} * (50% - 0.6rem))` }} />
                  );
                })}
                <div className="motion-media overflow-hidden rounded-full border-2 border-background/60">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
              </figure>
            )}
            <div>
              {p.badge && <p className={`font-mono text-xs uppercase ${t.muted}`}>{p.badge}</p>}
              <h1 className="mt-3 text-5xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {p.note && (
                <div className="mt-8 flex items-center gap-4">
                  <span aria-hidden className="relative grid size-16 shrink-0 place-items-center rounded-full bg-[conic-gradient(var(--primary)_0_70%,var(--muted)_70%_100%)]">
                    <span className="absolute inset-2 rounded-full bg-background" />
                    <span className="absolute top-1/2 left-1/2 h-0.5 w-6 origin-left -rotate-[35deg] bg-primary" />
                  </span>
                  <p className="font-mono text-sm whitespace-pre-line">{p.note}</p>
                </div>
              )}
              {lines.length > 0 && (
                <div className="mt-8">
                  {p.boardTitle && <p className={`font-mono text-xs uppercase ${t.muted}`}>{p.boardTitle}</p>}
                  <dl className="mt-2 divide-y divide-current/20 rounded-[var(--radius)] border border-current/30">
                    {lines.map((l, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                        <dt className="site-heading min-w-0 break-words">{l.name}</dt>
                        <dd className="max-w-[60%] shrink-0 text-right font-mono text-sm whitespace-pre-line text-primary tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
          </div>
        </section>
      );
    case "souvenir":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}>
            {img && (
              <figure className="relative mx-auto w-full max-w-xl">
                <div className="site-perforated bg-card p-4 shadow-[0_1px_0_var(--border)]">
                  <div className="motion-media overflow-hidden">
                    <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                  </div>
                </div>
                {p.badge && (
                  <p className="site-heading absolute bottom-8 left-0 -rotate-3 bg-primary px-5 py-2 text-2xl text-primary-foreground sm:text-3xl">{p.badge}</p>
                )}
                {p.note && (
                  <p className="site-perforated absolute -top-5 right-3 w-28 rotate-3 bg-muted p-3 text-center text-xs font-bold whitespace-pre-line text-foreground sm:w-32">{p.note}</p>
                )}
              </figure>
            )}
            <div>
              {!img && p.badge && <p className="site-heading text-2xl text-primary">{p.badge}</p>}
              <h1 className="text-6xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <div className="mt-8 flex items-center gap-5">
                  {/* Postmark: dashed circle with the lines inside, wavy cancel lines beside it. */}
                  <div className="grid size-44 shrink-0 place-items-center rounded-full border-2 border-dashed border-primary p-5 text-center">
                    <div>
                      {p.boardTitle && <p className="text-[0.65rem] font-bold tracking-[0.2em] text-primary uppercase">{p.boardTitle}</p>}
                      <ul className="mt-1 space-y-0.5 text-xs leading-tight">
                        {lines.map((l, i) => (
                          <li key={i}><strong className="font-bold">{l.name}</strong> <span className="whitespace-pre-line">{l.price}</span></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <svg aria-hidden viewBox="0 0 80 40" className="hidden h-10 w-20 text-primary sm:block">
                    {[8, 20, 32].map((y) => (
                      <path key={y} d={`M0 ${y}q10-6 20 0t20 0 20 0 20 0`} fill="none" stroke="currentColor" strokeWidth="2" />
                    ))}
                  </svg>
                </div>
              )}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
          </div>
        </section>
      );
    case "lace":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-2 lg:gap-20" : ""}`}>
            <div>
              {p.badge && <p className="site-heading text-lg text-primary italic">{p.badge}</p>}
              <h1 className="mt-2 text-6xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <div className="mt-8 max-w-sm -rotate-1 rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground">
                  {p.boardTitle && <p className="site-heading text-xl italic">{p.boardTitle}</p>}
                  <ul className="mt-3 space-y-2">
                    {lines.map((l, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-4 border-b border-dotted border-current/40 pb-1">
                        <span>{l.name}</span>
                        <span className="whitespace-pre-line tabular-nums">{l.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {img && (
              <figure className="mx-auto w-full max-w-md">
                {/* Doily: a dotted lace ring around the round photo. */}
                <div className="rounded-full bg-card bg-[radial-gradient(circle,var(--border)_2px,transparent_2.5px)] bg-[length:12px_12px] p-5 outline-2 outline-offset-4 outline-primary/30 outline-dashed">
                  <div className="motion-media overflow-hidden rounded-full">
                    <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  </div>
                </div>
              </figure>
            )}
          </div>
        </section>
      );
    default:
      return null;
  }
}
