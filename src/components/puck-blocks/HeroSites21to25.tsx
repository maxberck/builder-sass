import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import { heroSites26to30 } from "./HeroSites26to30";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// ShowcaseHero openings for sites 21-25 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// sketch    = Conceptual Sketch: photo overdrawn with pencil construction lines (plate circle, axes), `note` on a dimension line,
//             `board` as dashed callouts.
// souvenir  = Kitsch: photo on a perforated postcard, `badge` as a script banner, `note` on a stamp, `board` inside a postmark.
// construct = Bauhaus: hard 2px frame on a 12-col grid, uppercase name, circle / square / triangle in primary / muted / ring,
//             `board` as numbered rows, `note` on a yellow square over the photo. Grid-locked, never tilted (unlike Memphis collage).
// pasted    = Mixed Media: each word of the name on a pasted paper strip, photocopied photo with tape, `note` as a poster ticket,
//             `board` as strips (an `overlay` Navbar may sit above it).
// lace      = Shabby Chic: round photo in a dotted lace ring, today's cakes (`board`) on a slightly askew handwritten card.

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

// Torn paper edge for the pasted strips (slightly ragged top and bottom).
const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites21to25(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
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
              <Ctas p={p} />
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
              <Ctas p={p} />
            </div>
          </div>
        </section>
      );
    case "construct":
      return (
        <section className={`px-6 py-12 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl border-2 border-current ${img ? "lg:grid lg:grid-cols-12" : ""}`}>
            <div className={`p-6 sm:p-10 ${img ? "border-b-2 border-current lg:col-span-7 lg:border-r-2 lg:border-b-0" : ""}`}>
              {p.badge && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-6xl leading-[0.85] font-bold uppercase break-words sm:text-8xl">{p.heading}</h1>
              <div aria-hidden className="mt-6 flex items-end gap-3">
                <span data-ornament="" className="size-10 rounded-full bg-primary" />
                <span data-ornament="" className="size-10 bg-muted" />
                <span data-ornament="" className="size-10 bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
              </div>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <ol className="mt-8 border-t-2 border-current">
                  {lines.map((l, i) => (
                    <li key={i} className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b-2 border-current py-2">
                      <span className="font-mono text-sm">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-semibold uppercase">{l.name}</span>
                      <span className="whitespace-pre-line tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ol>
              )}
              <Ctas p={p} />
            </div>
            {img && (
              <figure className="relative lg:col-span-5">
                <div className="motion-media h-full overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-square size-full object-cover" />
                </div>
                <span aria-hidden data-ornament="" className="absolute top-6 left-6 size-14 rounded-full bg-primary" />
                {p.note && (
                  <p className="absolute right-0 bottom-0 grid aspect-square w-36 place-items-center bg-muted p-4 text-center text-sm font-bold whitespace-pre-line text-muted-foreground uppercase">{p.note}</p>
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
              <Ctas p={p} />
            </div>
          </div>
        </section>
      );
    }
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
              <Ctas p={p} />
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
      return heroSites26to30(layout, p, shown, t);
  }
}
