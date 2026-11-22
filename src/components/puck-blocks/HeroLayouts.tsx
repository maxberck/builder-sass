import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// ShowcaseHero openings for sites 11-15 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// vitrail  = Art Nouveau: photo in an asymmetric curved window on a mosaic band, today's case (`board`) under a whiplash rule.
// label    = Utilitarian: the name on an equipment plate, `board` as coded fields, photo with crop marks, `note` = plate number.
// raster   = Swiss: visible 12-column guides, flush-left giant name, red rule, `board` as a numbered index, square photo.
// collage  = Memphis: circle photo among flat shapes (triangle, dots, stripes, squiggle), `note` as a tilted sticker, `board` as pills.
// fragment = Wabi Sabi: torn-edge photo off-centre on a grained field, a few words in the empty space (overlay navbar above).

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function moreHero(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
    case "vitrail":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20" : ""}`}>
            <div className="max-w-xl">
              {p.badge && <p className="site-heading text-lg italic text-primary">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              <svg aria-hidden viewBox="0 0 200 24" className="mt-6 h-6 w-48 text-primary">
                <path d="M2 12c30-16 46 14 72 2s34-14 52-2 30 16 72-8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              {p.subheading && <p className={`mt-6 text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <div className="mt-8">
                  {p.boardTitle && <p className="text-xs tracking-[0.25em] uppercase">{p.boardTitle}</p>}
                  <ul className="mt-3 divide-y divide-current/15 border-y border-current/15">
                    {lines.map((l, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-4 py-2.5">
                        <span className="site-heading min-w-0 text-lg break-words">{l.name}</span>
                        {l.price && <span className="shrink-0 tabular-nums">{l.price}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Ctas p={p} />
            </div>
            {img && (
              <figure className="site-mosaic mx-auto w-full max-w-md rounded-[46%_54%_1.5rem_1.5rem/30%_38%_1.5rem_1.5rem] p-2">
                <div className="motion-media overflow-hidden rounded-[45%_53%_1rem_1rem/29%_37%_1rem_1rem]">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
              </figure>
            )}
          </div>
        </section>
      );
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
                <h1 className="text-[clamp(3rem,10vw,7rem)] leading-[0.86] uppercase break-words">{p.heading}</h1>
                {p.subheading && <p className={`mt-5 max-w-xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                {lines.length > 0 && (
                  <dl className="mt-8 grid border-t-2 border-current sm:grid-cols-2">
                    {lines.map((l, i) => (
                      <div key={i} className="border-b border-current/40 py-3 sm:odd:pr-4">
                        <dt className={`font-mono text-xs uppercase ${t.muted}`}>{`${String(i + 1).padStart(2, "0")} · ${l.name}`}</dt>
                        <dd className="mt-1 text-lg whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <Ctas p={p} />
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
    case "raster":
      return (
        <section className={`relative overflow-hidden px-6 pt-12 pb-16 sm:pt-16 ${t.section}`}>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-6xl -translate-x-1/2 grid-cols-12 gap-6 px-6 lg:grid">
            {Array.from({ length: 12 }, (_, i) => <span key={i} className="border-l border-current/[0.07] last:border-r" />)}
          </div>
          <div className="relative mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
            {p.badge && <p className="text-sm font-bold lg:col-span-12"><span aria-hidden className="text-primary">● </span>{p.badge}</p>}
            <h1 className="text-[clamp(3.5rem,14vw,12rem)] leading-[0.82] pb-[0.16em] font-bold tracking-[-0.04em] break-words lg:col-span-12">{p.heading}</h1>
            <span aria-hidden className="h-1.5 bg-primary lg:col-span-12" />
            <div className="lg:col-span-5">
              {p.subheading && <p className="text-xl leading-snug text-pretty">{p.subheading}</p>}
              <Ctas p={p} />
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
    case "collage":
      return (
        <section className={`overflow-hidden px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-2" : ""}`}>
            <div>
              {p.badge && <p className="inline-block -rotate-2 rounded-full border-[3px] border-foreground bg-muted px-4 py-1 text-sm font-bold text-foreground">{p.badge}</p>}
              <h1 className="mt-6 text-6xl leading-[0.95] text-balance break-words sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-current px-4 py-1.5 text-sm">
                      <strong>{l.name}</strong>{l.price && <span className="tabular-nums"> · {l.price}</span>}
                    </li>
                  ))}
                </ul>
              )}
              <Ctas p={p} />
            </div>
            {img && (
              <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
                <span aria-hidden className="absolute top-4 -left-2 size-24 bg-primary [clip-path:polygon(50%_0,100%_100%,0_100%)] sm:size-28" />
                <span aria-hidden className="absolute top-0 right-0 size-36 bg-[radial-gradient(var(--foreground)_2px,transparent_2.5px)] bg-[length:14px_14px]" />
                <span aria-hidden className="absolute -right-2 bottom-4 h-14 w-44 rotate-6 bg-[repeating-linear-gradient(45deg,var(--foreground)_0_6px,transparent_6px_14px)]" />
                <svg aria-hidden viewBox="0 0 160 30" className="absolute bottom-0 left-2 w-36 text-primary">
                  <path d="M4 15l16-10 16 20 16-20 16 20 16-20 16 20 16-20 16 20 16-10" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <div className="motion-media absolute inset-[11%] overflow-hidden rounded-full border-4 border-foreground">
                  <img src={img.url} alt={img.alt} className="size-full object-cover" />
                </div>
                {p.note && (
                  <p className="absolute top-[4%] right-[2%] grid size-28 rotate-12 place-items-center rounded-full border-[3px] border-foreground bg-muted p-3 text-center text-sm leading-tight font-bold whitespace-pre-line text-foreground sm:size-32">
                    {p.note}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      );
    case "fragment":
      return (
        <section className={`site-grain overflow-hidden px-6 pt-28 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "lg:grid lg:grid-cols-12 lg:items-end lg:gap-10" : "pb-20"}`}>
            <div className="pb-14 lg:col-span-4 lg:pb-24">
              {p.badge && <p className={`text-sm tracking-wide ${t.muted}`}>{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[1.02] text-balance sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-xs leading-relaxed text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            {img && (
              <figure className="lg:col-span-7 lg:col-start-6">
                <div className="motion-media overflow-hidden [clip-path:polygon(3%_6%,22%_0,48%_4%,71%_1%,97%_5%,100%_38%,96%_70%,100%_100%,0_100%,2%_64%,0_31%)]">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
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
