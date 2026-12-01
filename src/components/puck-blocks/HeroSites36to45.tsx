import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";
import { MIST } from "./Spectrum";
import { Character } from "./Cast";
import { DIAGONAL, SLANT } from "./Toasts";
import { TILEWORK, TileCorners } from "./Azulejos";
import { SPEED } from "./Cronometro";
import { ONE_INK, OVERPRINT } from "./Zine";
import { Rosette } from "./Tree";
import { MORRIS } from "./Orchard";
import { RINGS } from "./Lineup";
import { FacetPhoto } from "./Facets";
import { heroSites46to55 } from "./HeroSites46to55";

// ShowcaseHero openings for sites 36-45 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// haze      = Ethereal: the photo dissolving into morning mist, a thin name floating out of the haze, `board` as the seasons.
// iris      = Anthropomorphic: an old-cartoon iris (round opening on an ink field) on the photo, the name on a title-card
//             banner, a rubber-hose vegetable at the edge, `board` as today's chips.
// montage   = Constructivism: round photo crossed by a red diagonal bar, the name stacked in condensed caps, `board` as
//             numbered black plates.
// tilework  = Azulejo: photo set in a glazed tile border, `board` as oven-out times on a dotted ruler.
// velocity  = Futurism: full-bleed photo under speed lines, the name oblique and huge (an `overlay` Navbar may sit above it).
// riso      = Risograph: one-ink photo with a misregistered second-ink copy, overprinted name, `board` as stamped chips.
// papercut  = Folk Art: round photo inside a paper-cut rosette, symmetric name, `board` as order lead times.
// wallpaper = Arts & Crafts: arched photo in a hand-printed leaf border, Goudy name, `board` as the cellar's bottles.
// swirl     = Psychedelia: round photo at the centre of vibrating rings on the night field (an `overlay` Navbar may sit above).
// cubist    = Cubism: the photo cut into four shifted shards, the name set in two weights, `board` as angular tags.

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites36to45(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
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
              <Ctas p={p} center />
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
    case "iris":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14" : "text-center"}`}>
            <div className={img ? "order-2 lg:order-1" : ""}>
              {p.badge && <p className={`w-fit rounded-full border-2 border-current px-3 py-0.5 text-sm font-semibold uppercase ${img ? "" : "mx-auto"}`}>{p.badge}</p>}
              {/* Title card: the name on a banner with notched ends. */}
              <div className={`mt-4 w-fit max-w-full border-[3px] border-foreground bg-primary px-3 sm:px-6 py-3 text-primary-foreground [clip-path:polygon(0_0,100%_0,96%_50%,100%_100%,0_100%,4%_50%)] ${img ? "" : "mx-auto"}`}>
                <h1 className="px-2 text-4xl leading-none tracking-wide uppercase sm:px-4 sm:text-7xl">{p.heading}</h1>
              </div>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-7 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-foreground bg-card px-3 py-1 text-sm text-card-foreground">
                      <strong className="font-semibold">{l.name}</strong> <span className="tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="relative order-1 mx-auto w-full max-w-[12rem] sm:max-w-sm lg:order-2 lg:max-w-md">
                {/* The iris: an ink field with a round opening on the photo (small on phones: name + CTA stay in the first screen). */}
                <div className="rounded-[var(--radius)] bg-foreground p-3 sm:p-8">
                  <div className="motion-media overflow-hidden rounded-full border-4 border-card">
                    <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  </div>
                </div>
                <Character body="long" fill={0} className="absolute -bottom-4 -left-10 h-20 w-16 text-foreground sm:-bottom-6 sm:h-36 sm:w-32" />
              </div>
            )}
          </div>
        </section>
      );
    case "montage":
      return (
        <section className={`relative overflow-hidden px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]" : ""}`}>
            <div className="relative min-w-0">
              {p.badge && <p data-ornament="shape" className={`w-fit bg-foreground px-4 py-1 text-sm font-semibold tracking-[0.2em] text-background uppercase ${SLANT}`}>{p.badge}</p>}
              <h1 className="mt-4 text-7xl leading-[0.85] font-bold break-words uppercase sm:text-9xl">{p.heading}</h1>
              <span aria-hidden className="mt-3 block h-3 w-2/3 bg-primary" />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ol className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-stretch text-sm font-semibold uppercase">
                      <span className="bg-primary px-2 py-1 text-primary-foreground tabular-nums">{i + 1}</span>
                      <span className="bg-foreground px-3 py-1 text-background">{l.name} <span className="font-normal normal-case">{l.price}</span></span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            {img && (
              <div className="relative order-first mx-auto w-full max-w-[15rem] sm:max-w-sm lg:order-none lg:max-w-md">
                <div className="motion-media overflow-hidden rounded-full border-[6px] border-foreground">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover grayscale contrast-125" />
                </div>
                <span aria-hidden data-ornament="" className={`${DIAGONAL} top-1/2 -left-1/4 h-8 mix-blend-multiply`} />
              </div>
            )}
          </div>
        </section>
      );
    case "tilework":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16" : ""}`}>
            {img && (
              <div data-ornament="shape" className={`mx-auto w-full max-w-[17rem] p-3 sm:max-w-md sm:p-5 ${TILEWORK}`}>
                <div className="motion-media overflow-hidden border-2 border-primary">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover sm:aspect-[4/5]" />
                </div>
              </div>
            )}
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.3em] text-primary uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-none text-balance text-primary sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <div className="relative mt-8 max-w-sm border border-primary/40 bg-card px-6 py-5 text-card-foreground">
                  <TileCorners />
                  {p.boardTitle && <p className="text-xs tracking-[0.25em] text-primary uppercase">{p.boardTitle}</p>}
                  <ul className="mt-2 space-y-1.5">
                    {lines.map((l, i) => (
                      <li key={i} className="flex items-baseline gap-2">
                        <span>{l.name}</span>
                        <span aria-hidden className="flex-1 border-b border-dotted border-primary/50" />
                        <span className="font-mono text-sm text-primary tabular-nums">{l.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    case "velocity":
      if (!img) return null;
      return (
        <section className="relative isolate flex min-h-[86svh] items-end overflow-hidden px-6 pt-28 pb-14 text-white sm:pb-20">
          <img src={img.url} alt={img.alt} className="absolute inset-0 -z-20 size-full object-cover" />
          {/* Same 55% scrim floor as "overlay": white text stays >= 4.7:1 on any photo. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
          <div aria-hidden data-ornament="" className={`absolute inset-0 -z-10 text-white/15 ${SPEED}`} />
          <div className="mx-auto w-full max-w-6xl">
            {p.badge && <p className="w-fit bg-primary px-3 py-1 text-sm font-semibold tracking-[0.2em] text-primary-foreground uppercase italic">{p.badge}</p>}
            <h1 className="mt-4 -skew-x-12 px-[0.12em] text-6xl leading-[0.85] font-extrabold break-words uppercase italic [text-shadow:6px_0_0_var(--primary)] sm:text-[min(var(--site-cap,99rem),9rem)]">{p.heading}</h1>
            {p.subheading && <p className="mt-5 max-w-xl text-lg text-pretty">{p.subheading}</p>}
            <Ctas p={p} />
            {lines.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold uppercase italic">
                {lines.map((l, i) => (
                  <li key={i} className="border-b-2 border-primary pb-0.5">{l.name} <span className="font-mono not-italic tabular-nums">{l.price}</span></li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    case "riso":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit bg-ring px-2 py-0.5 text-sm font-semibold text-background uppercase">{p.badge}</p>}
              <h1 className={`mt-4 text-5xl leading-[1.05] break-words text-primary uppercase sm:text-7xl ${OVERPRINT}`}>{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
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
    case "papercut":
      return (
        <section className={`px-6 py-12 text-center sm:py-20 ${t.section}`}>
          <div className="mx-auto max-w-3xl">
            {img && (
              <div className="relative mx-auto w-full max-w-[14rem] sm:max-w-xs">
                <Rosette className="absolute -inset-[18%] size-[136%]" />
                <div className="motion-media relative overflow-hidden rounded-full border-[6px] border-background">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
              </div>
            )}
            {p.badge && <p className={`text-sm tracking-[0.3em] uppercase ${img ? "mt-14" : ""}`}>{p.badge}</p>}
            <h1 className="mt-3 text-6xl leading-none text-balance text-primary sm:text-8xl">{p.heading}</h1>
            {p.subheading && <p className={`mx-auto mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} center />
            {lines.length > 0 && (
              <ul className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2">
                {lines.map((l, i) => (
                  <li key={i} className="rounded-full bg-muted px-4 py-1.5 text-sm text-foreground">
                    {l.name} · <strong className="font-semibold">{l.price}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    case "wallpaper":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="italic">{p.badge}</p>}
              <h1 className="mt-2 text-6xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <dl className="mt-8 max-w-sm border-y-4 border-double border-current/40">
                  {lines.map((l, i) => (
                    <div key={i} className="flex justify-between gap-4 border-b border-current/20 py-2 last:border-0">
                      <dt className="italic">{l.name}</dt>
                      <dd className="text-right whitespace-pre-line tabular-nums">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <div data-ornament="shape" className={`order-first mx-auto w-full max-w-[16rem] rounded-t-full p-4 sm:max-w-sm sm:p-6 lg:order-none lg:max-w-md ${MORRIS}`}>
                <div className="motion-media overflow-hidden rounded-t-full border-2 border-foreground/60">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    case "swirl":
      return (
        <section className={`relative overflow-hidden px-6 pt-24 pb-14 sm:pt-28 sm:pb-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : "text-center"}`}>
            {img && (
              <div data-ornament="shape" className={`mx-auto w-full max-w-[15rem] rounded-full p-5 sm:max-w-sm sm:p-8 ${RINGS}`}>
                <div className="motion-media overflow-hidden rounded-full border-4 border-background">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
              </div>
            )}
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.35em] text-ring uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-[0.95] break-words text-primary [text-shadow:4px_4px_0_var(--ring)] sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-8 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-ring px-4 py-1 text-sm">
                      {l.name} <span className="text-primary tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      );
    case "cubist":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="text-sm font-semibold tracking-[0.25em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-5xl leading-[0.9] font-extrabold break-words sm:text-7xl">{p.heading}</h1>
              <span aria-hidden data-ornament="" className="mt-4 block h-2 w-24 bg-primary [clip-path:polygon(0_0,100%_0,85%_100%,0_100%)]" />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} data-ornament="shape" className="border border-current/40 px-3 py-1 text-sm [clip-path:polygon(6%_0,100%_0,94%_100%,0_100%)]">
                      {l.name} <span className="font-semibold tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="motion-media order-first overflow-hidden lg:order-none">
                <FacetPhoto src={img.url} alt={img.alt} className="aspect-[16/11] sm:aspect-[4/3]" />
              </div>
            )}
          </div>
        </section>
      );
    default:
      return heroSites46to55(layout, p, shown, t);
  }
}
