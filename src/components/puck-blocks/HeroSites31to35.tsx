import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";
import { DAMASK, GILT, Scroll } from "./Salon";
import { Balloon, BURST } from "./Planche";
import { Drips } from "./Tally";
import { Face } from "./Stickers";
import { PhotoCorners } from "./Album";
import { heroSites36to45 } from "./HeroSites36to45";

// ShowcaseHero openings for sites 31-35 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// gilt    = Baroque: the photo hung in a carved gilt frame on a damask wall, name beside it between two C-scrolls, `board` as the
//           acts of the menu.
// panel   = Pop Art: the first screen as a comic page — name in a starburst panel with the CTAs, the photo panel with `subheading`
//           in a speech balloon, `board` in the yellow caption box.
// wall    = Graffiti: full-bleed photo of a wall, the name sprayed huge with drips, `board` as stencilled times (an `overlay` Navbar
//           may sit above it).
// bubble  = Kawaii: photo in a soft blob with two bunny ears and a face sticker, `board` as pastel chips (out of the oven at…).
// corners = Scrapbook: two prints mounted with photo corners on the album page, ink-stamped captions, `board` as trip stops.

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites31to35(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
    case "gilt":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}>
            {img && (
              // Photo first on phones, landscape crop, so the first 390 px screen holds photo, name and CTA.
              <div data-ornament="shape" className={`bg-muted p-4 sm:p-10 ${DAMASK}`}>
                <div data-ornament="shape" className={`mx-auto max-w-[15rem] sm:max-w-md ${GILT}`}>
                  <div className="motion-media overflow-hidden border-4 border-double border-ring/80">
                    <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover sm:aspect-[4/5]" />
                  </div>
                </div>
              </div>
            )}
            <div className="text-center">
              {p.badge && <p className="text-xs tracking-[0.3em] uppercase [font-variant:small-caps]">{p.badge}</p>}
              <Scroll className="mx-auto mt-4 h-6 w-28 text-ring" />
              <h1 className="mt-3 text-6xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
              <Scroll className="mx-auto mt-3 h-6 w-28 rotate-180 text-ring" />
              {p.subheading && <p className={`mx-auto mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} center />
              {lines.length > 0 && (
                <ol className="mx-auto mt-8 max-w-sm space-y-1.5 text-left">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-baseline gap-3 border-b border-ring/40 pb-1.5">
                      <span className="site-heading min-w-10 shrink-0 text-ring italic">{l.name}</span>
                      <span className="whitespace-pre-line">{l.price}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>
      );
    case "panel":
      return (
        <section className={`px-4 py-8 sm:px-6 sm:py-14 ${t.section}`}>
          <div className={`mx-auto grid max-w-6xl gap-3 border-4 border-foreground bg-foreground p-3 ${img ? "lg:grid-cols-[1fr_1.4fr] lg:grid-rows-[auto_1fr]" : ""}`}>
            <div className="relative overflow-hidden bg-muted p-6 text-foreground sm:p-8">
              {p.badge && <p className="w-fit bg-background px-2 py-0.5 text-sm font-bold uppercase">{p.badge}</p>}
              {/* The name sits on a flat burst; the h1 keeps its text. */}
              <div className="relative mt-4">
                <span aria-hidden data-ornament="" className={`absolute -inset-4 bg-primary ${BURST}`} />
                <h1 className="relative px-2 py-8 text-center text-5xl leading-none tracking-wide text-primary-foreground uppercase sm:text-8xl">{p.heading}</h1>
              </div>
              <Ctas p={p} />
            </div>
            {img && (
              <div className="motion-media relative min-h-64 overflow-hidden bg-background lg:row-span-2">
                <img src={img.url} alt={img.alt} className="absolute inset-0 size-full object-cover" />
                {p.subheading && <Balloon className="relative m-4 sm:m-6">{p.subheading}</Balloon>}
              </div>
            )}
            {(lines.length > 0 || (!img && p.subheading)) && (
              <div className="bg-background p-5 text-foreground">
                {!img && p.subheading && <p className="mb-3 text-pretty">{p.subheading}</p>}
                {lines.length > 0 && (
                  <dl className="w-fit border-[3px] border-foreground bg-muted px-4 py-3">
                    {lines.map((l, i) => (
                      <div key={i} className="flex flex-wrap gap-x-2 font-semibold">
                        <dt className="uppercase">{l.name}</dt>
                        <dd className="whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </div>
        </section>
      );
    case "wall":
      if (!img) return null;
      return (
        <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden px-6 pt-28 pb-14 text-white sm:pb-20">
          <img src={img.url} alt={img.alt} className="absolute inset-0 -z-20 size-full object-cover" />
          {/* Same 55% scrim floor as "overlay": white text stays >= 4.7:1 on any photo. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="mx-auto w-full max-w-6xl">
            {p.badge && <p className="w-fit border-2 border-white px-2 py-0.5 font-mono text-xs tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-4 text-7xl leading-[0.9] break-words [text-shadow:5px_5px_0_var(--primary)] sm:text-[min(var(--site-cap,99rem),9rem)]">{p.heading}</h1>
            <Drips className="max-w-md text-primary" />
            {p.subheading && <p className="mt-4 max-w-xl text-lg text-pretty">{p.subheading}</p>}
            <Ctas p={p} />
            {lines.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2 font-mono text-sm uppercase">
                {lines.map((l, i) => (
                  <li key={i} className="border-2 border-dashed border-white/80 px-3 py-1.5 tracking-[0.2em]">
                    {l.name} <span className="text-primary">{l.price}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    case "bubble":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : "text-center"}`}>
            {img && (
              <div className="relative mx-auto w-full max-w-[17rem] pt-10 sm:max-w-sm lg:max-w-md">
                {/* Two bunny ears behind the blob (decorative). */}
                <span aria-hidden className="absolute top-0 left-[22%] h-24 w-12 -rotate-12 rounded-full border-[6px] border-background bg-muted" />
                <span aria-hidden className="absolute top-0 right-[22%] h-24 w-12 rotate-12 rounded-full border-[6px] border-background bg-muted" />
                <div className="motion-media relative overflow-hidden rounded-[46%_54%_52%_48%/55%_45%_55%_45%] border-[6px] border-background outline-2 outline-border">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
                <span aria-hidden className="absolute -bottom-3 left-1/2 grid -translate-x-1/2 place-items-center rounded-full border-4 border-background bg-card px-4 py-2 text-foreground">
                  <Face />
                </span>
              </div>
            )}
            <div>
              {p.badge && <p className={`w-fit rounded-full bg-muted px-4 py-1 text-sm text-foreground ${img ? "" : "mx-auto"}`}>{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-tight text-balance sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-4 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-8 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm text-card-foreground">
                      {l.name} <span className="text-muted-foreground tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      );
    case "corners":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16" : ""}`}>
            <div>
              {p.badge && <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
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
    default:
      return heroSites36to45(layout, p, shown, t);
  }
}
