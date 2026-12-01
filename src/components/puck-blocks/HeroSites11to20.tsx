import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import { heroSites21to25 } from "./HeroSites21to25";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// ShowcaseHero openings for sites 11-20 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// vitrail  = Art Nouveau: photo in an asymmetric curved window on a mosaic band, today's case (`board`) under a whiplash rule.
// label    = Utilitarian: the name on an equipment plate, `board` as coded fields, photo with crop marks, `note` = plate number.
// raster   = Swiss: visible 12-column guides, flush-left giant name, red rule, `board` as a numbered index, square photo.
// collage  = Memphis: circle photo among flat shapes (triangle, dots, stripes, squiggle), `note` as a tilted sticker, `board` as pills.
// fragment = Wabi Sabi: torn-edge photo off-centre on a grained field, a few words in the empty space (overlay navbar above).
// plank     = South West: slab name over a wide photo plank (burnt inner edge), `note` as a hanging tag, `board` as pit times.
// cameo     = Victorian: oval photo in a double engraved frame, name on a ribbon, `board` as playbill lines.
// porthole  = Steampunk: round photo in a riveted brass ring, `note` beside a conic dial, `board` as plate rows.
// dots      = Pointillism: photo seen only through a dot mask, name in the empty space (overlay navbar above).
// colonnade = Neoclassical: name carved between double rules, one photo masked into five column shafts.

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites11to20(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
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
              <svg aria-hidden viewBox="0 0 200 24" data-ornament="" className="mt-6 h-6 w-48 text-primary">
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
                        {l.price && <span className="max-w-[60%] shrink-0 text-right tabular-nums">{l.price}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Ctas p={p} />
            </div>
            {img && (
              <figure data-ornament="shape" className="site-mosaic mx-auto w-full max-w-md rounded-[46%_54%_1.5rem_1.5rem/30%_38%_1.5rem_1.5rem] p-2">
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
            <h1 className="text-[min(var(--site-cap,99rem),clamp(3.5rem,14vw,12rem))] leading-[0.82] pb-[0.16em] font-bold tracking-[-0.04em] break-words lg:col-span-12">{p.heading}</h1>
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
                <div data-ornament="shape" className="motion-media overflow-hidden [clip-path:polygon(3%_6%,22%_0,48%_4%,71%_1%,97%_5%,100%_38%,96%_70%,100%_100%,0_100%,2%_64%,0_31%)]">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
                </div>
              </figure>
            )}
          </div>
        </section>
      );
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
                <Ctas p={p} />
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
            <Ctas p={p} center />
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
              <Ctas p={p} />
            </div>
          </div>
        </section>
      );
    case "dots":
      return (
        <section className={`overflow-hidden px-6 pt-28 pb-16 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-10" : ""}`}>
            <div className="lg:col-span-5">
              {p.badge && <p className="inline-block rounded-full bg-muted px-4 py-1 text-sm font-medium text-foreground">{p.badge}</p>}
              <h1 className="mt-5 text-6xl leading-[0.9] text-balance break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            {img && (
              <figure className="mt-12 lg:col-span-7 lg:mt-0">
                {/* Pointillism: the photo shows only through a grid of round dots. */}
                <div className="motion-media overflow-hidden [mask-image:radial-gradient(circle,#000_60%,transparent_64%)] [mask-size:8px_8px]">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]" />
                </div>
              </figure>
            )}
          </div>
        </section>
      );
    case "colonnade":
      return (
        <section className={`px-6 py-12 text-center sm:py-16 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            <div className="border-y-[6px] border-double border-current py-6">
              {p.badge && <p className="text-xs tracking-[0.35em] uppercase">{p.badge}</p>}
              <h1 className="mt-2 text-[min(var(--site-cap,99rem),clamp(2.5rem,8.5vw,7rem))] leading-none tracking-[0.1em] uppercase break-words">{p.heading}</h1>
            </div>
            {img && (
              <figure className="mt-6">
                {/* One photo seen through five column shafts (5 × 17.6 % + 4 × 3 % gaps = 100 %). */}
                <img src={img.url} alt={img.alt} className="aspect-[16/9] w-full object-cover [mask-image:repeating-linear-gradient(90deg,#000_0_17.6%,transparent_17.6%_20.6%)] sm:aspect-[21/9]" />
                <span aria-hidden className="block h-3 border-y border-current" />
              </figure>
            )}
            {p.subheading && <p className={`mx-auto mt-8 max-w-2xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            {lines.length > 0 && (
              <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm tracking-[0.2em] uppercase">
                {lines.map((l, i) => (
                  <li key={i}><strong className="font-semibold">{l.name}</strong>{l.price && <span className={`whitespace-pre-line ${t.muted}`}> {l.price}</span>}</li>
                ))}
              </ul>
            )}
            <Ctas p={p} center />
          </div>
        </section>
      );
    default:
      return heroSites21to25(layout, p, shown, t);
  }
}
