import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import { GlyphIcon, GLYPHS } from "./glyphs";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// ShowcaseHero openings for sites 26-30 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// cartouche = Filigree: wide photo, the name in a multifoil medallion drawn in double gold hairlines over its corner, `board` as
//             the day's tiers (Étage 1…).
// arcade    = Pixel Art: the photo drawn in big pixels (a 56 px copy, image-rendering: pixelated) inside a stepped frame, `board` as
//             a HUD row (label / value).
// easel     = Surrealism: dimmed full-width photo with a framed canvas on it showing the same photo, lined up (picture within the
//             picture), `note` as the italic caption under it.
// rebus     = Rebus: the name spelled word + pictogram, round photo with a red stamp ring (`note`), `board` as the next steamer-out times.
// initial   = Gothic: an illuminated initial (first letter over the photo in a framed square), amber rubric badge, `board` as
//             the night's offices marked ¶ (an `overlay` Navbar may sit above it).

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/** Unsplash URLs get a tiny copy (pixel art by scaling it up); any other URL is returned as is (shown sharp). */
export function pixelSrc(url: string): string {
  if (!/^https:\/\/images\.unsplash\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("w", "56");
  u.searchParams.set("h", "42");
  u.searchParams.set("fit", "crop");
  return u.toString();
}

// Stepped frame: three 0-blur rings, no radius (pixel border).
const STEPS = "shadow-[0_0_0_4px_var(--foreground),0_0_0_8px_var(--background),0_0_0_12px_var(--primary)]";
// Easel canvas geometry (% of the photo box); the canvas photo is sized/offset by the inverse so both crops line up.
const CANVAS = { l: 30, t: 14, w: 40, h: 56 };

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function hero26(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
    case "cartouche":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-start gap-12 lg:grid-cols-[1.45fr_1fr] lg:gap-16" : ""}`}>
            <div className="relative">
              <div className="relative z-10 mx-auto max-w-sm rounded-[3rem] border border-ring bg-card p-2 text-card-foreground lg:absolute lg:-bottom-14 lg:left-8 lg:mx-0 lg:w-[23rem]">
                <div className="rounded-[2.6rem] border-4 border-double border-ring px-8 py-6 text-center sm:py-9">
                  <Filet />
                  {p.badge && <p className="mt-4 text-xs tracking-[0.25em] uppercase">{p.badge}</p>}
                  <h1 className="mt-2 text-5xl leading-none text-balance break-words sm:text-6xl">{p.heading}</h1>
                  <Filet flip />
                </div>
              </div>
              {img && (
                <div className="motion-media mt-6 overflow-hidden lg:mt-0">
                  <img src={img.url} alt={img.alt} className="aspect-[16/9] w-full sm:aspect-[4/3] object-cover" />
                </div>
              )}
            </div>
            <div className="lg:pt-6">
              {p.subheading && <p className={`max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <div className="mt-8 border-y border-ring/60 py-4">
                  {p.boardTitle && <p className="text-xs tracking-[0.25em] text-primary uppercase">{p.boardTitle}</p>}
                  <ol className="mt-3 space-y-3">
                    {lines.map((l, i) => (
                      <li key={i} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-3 border-b border-dotted border-ring/50 pb-2 last:border-0">
                        <span className="text-xs tracking-[0.15em] text-muted-foreground uppercase">Étage {i + 1}</span>
                        <span><span className="site-heading text-lg">{l.name}</span> <span className={`block text-sm whitespace-pre-line ${t.muted}`}>{l.price}</span></span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    case "arcade":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]" : ""}`}>
            <div>
              {p.badge && <p className="inline-block bg-primary px-2 py-1 font-mono text-xs text-primary-foreground uppercase">{p.badge}</p>}
              <h1 className="mt-5 text-6xl leading-[0.9] break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            {(img || lines.length > 0) && (
              <figure className="m-3">
                {img && (
                  <div className={`motion-media overflow-hidden ${STEPS}`}>
                    <img src={pixelSrc(img.url)} alt={img.alt} className="aspect-[4/3] w-full object-cover [image-rendering:pixelated]" />
                  </div>
                )}
                {lines.length > 0 && (
                  <dl className={`mt-7 grid grid-cols-2 gap-px bg-border font-mono text-sm sm:grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] ${STEPS}`}>
                    {lines.map((l, i) => (
                      <div key={i} className="bg-card px-3 py-2 text-card-foreground">
                        <dt className="text-xs text-ring uppercase">{l.name}</dt>
                        <dd className="site-heading text-xl whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </figure>
            )}
          </div>
        </section>
      );
    case "easel":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {img && (
              <figure className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
                <img src={img.url} alt={img.alt} className="absolute inset-0 size-full object-cover brightness-[.7] saturate-[.6]" />
                {/* The canvas shows the same photo, lined up with the one behind it. */}
                <div
                  aria-hidden
                  className="motion-media absolute overflow-hidden outline-[10px] outline-card outline-solid"
                  style={{ left: `${CANVAS.l}%`, top: `${CANVAS.t}%`, width: `${CANVAS.w}%`, height: `${CANVAS.h}%` }}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="absolute max-w-none object-cover"
                    style={{ width: `${(100 / CANVAS.w) * 100}%`, height: `${(100 / CANVAS.h) * 100}%`, left: `${(-CANVAS.l / CANVAS.w) * 100}%`, top: `${(-CANVAS.t / CANVAS.h) * 100}%` }}
                  />
                </div>
                <svg aria-hidden viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute h-[22%] text-card" style={{ left: `${CANVAS.l}%`, top: `${CANVAS.t + CANVAS.h + 2}%`, width: `${CANVAS.w}%` }}>
                  <path d="M20 0 8 30M80 0l12 30M50 0v30" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                </svg>
              </figure>
            )}
            <div className="mx-auto mt-10 max-w-2xl text-center">
              {p.note && <p className="site-heading text-lg italic">{p.note}</p>}
              {p.badge && <p className={`mt-2 text-sm tracking-[0.2em] uppercase ${t.muted}`}>{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[0.95] text-balance break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mx-auto mt-6 max-w-xl text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              {lines.length > 0 && (
                <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
                  {lines.map((l, i) => (
                    <li key={i}><span className="italic">{l.name}</span> <span className="whitespace-pre-line tabular-nums">{l.price}</span></li>
                  ))}
                </ul>
              )}
              <Ctas p={p} center />
            </div>
          </div>
        </section>
      );
    case "rebus": {
      const words = typeof p.heading === "string" ? p.heading.split(/\s+/).filter(Boolean) : null;
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-[1.2fr_1fr]" : ""}`}>
            <div>
              {p.badge && <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[1.05] font-bold break-words sm:text-7xl" aria-label={words ? p.heading : undefined}>
                {words
                  ? words.map((w, i) => (
                      <span key={i} aria-hidden className="mr-3 inline-flex items-center gap-2 align-middle">
                        {w}
                        <span className="inline-grid size-[0.9em] place-items-center rounded-[var(--radius)] bg-primary text-primary-foreground">
                          <GlyphIcon name={GLYPHS[i % 2]} className="size-[0.62em]" />
                        </span>
                      </span>
                    ))
                  : p.heading}
              </h1>
              {p.subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <div className="mt-8">
                  {p.boardTitle && <p className="font-mono text-xs tracking-[0.2em] uppercase">{p.boardTitle}</p>}
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {lines.map((l, i) => (
                      <li key={i} className="flex items-center gap-2 rounded-[var(--radius)] border border-current/25 bg-card px-3 py-2 text-card-foreground">
                        <GlyphIcon name="steam" className="size-4 text-primary" />
                        <span className="font-semibold tabular-nums">{l.price}</span>
                        <span className="text-sm">{l.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {img && (
              <figure className="relative order-first mx-auto w-full max-w-[13rem] lg:order-none lg:max-w-md">
                <div className="motion-media overflow-hidden rounded-full">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
                {p.note && (
                  <p className="absolute -right-10 bottom-0 grid size-24 rotate-[-8deg] lg:right-0 lg:bottom-2 lg:size-32 place-items-center rounded-full border-4 border-double border-primary bg-background/90 p-3 text-center font-mono text-[0.6rem] font-bold whitespace-pre-line text-primary uppercase lg:size-36 lg:text-xs">{p.note}</p>
                )}
              </figure>
            )}
          </div>
        </section>
      );
    }
    case "initial": {
      const first = typeof p.heading === "string" ? p.heading.trim().charAt(0) : "";
      return (
        <section className={`px-6 pt-28 pb-16 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-start gap-10 lg:grid-cols-[22rem_1fr] lg:gap-16" : ""}`}>
            {img && (
              <figure className="relative mx-auto aspect-square w-full max-w-[22rem] border-4 border-double border-primary p-2">
                <div className="motion-media relative size-full overflow-hidden">
                  <img src={img.url} alt={img.alt} className="size-full object-cover brightness-[.55]" />
                  {first && <span aria-hidden className="site-heading absolute inset-0 grid place-items-center text-[13rem] leading-none text-primary">{first}</span>}
                </div>
              </figure>
            )}
            <div className="border-y border-primary/40 py-8">
              {p.badge && <p className="text-sm tracking-[0.2em] text-primary uppercase [font-variant:small-caps]">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-2xl text-lg text-pretty lg:columns-2 lg:gap-10 ${t.muted}`}><span aria-hidden className="text-primary">¶ </span>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ul className="mt-8 space-y-2">
                  {lines.map((l, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-3 border-b border-primary/25 pb-2">
                      <span aria-hidden className="text-primary">¶</span>
                      <span className="site-heading text-2xl">{l.name}</span>
                      <span className={`whitespace-pre-line ${t.muted}`}>{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      );
    }
    default:
      return null;
  }
}

// Filigree rule: a fine line with a central lozenge and two curls (gold = ring token).
function Filet({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 160 16" className={`mx-auto h-4 w-40 text-ring ${flip ? "mt-4 rotate-180" : ""}`}>
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M0 8h62M98 8h62M80 2l6 6-6 6-6-6z" />
        <path d="M62 8c4-6 10-6 12 0M98 8c-4-6-10-6-12 0M30 8c3 4 8 4 10 0M130 8c-3 4-8 4-10 0" />
      </g>
    </svg>
  );
}
