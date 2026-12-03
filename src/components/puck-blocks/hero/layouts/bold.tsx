import { ArrowRight } from "lucide-react";
import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import { ctaClass, withAlign } from "@/components/puck-blocks/tokens/buttons";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { SPEED } from "@/components/puck-blocks/surfaces/cronometro";
import { SCALLOPS } from "@/components/puck-blocks/surfaces/etals";
import { FacetPhoto } from "@/components/puck-blocks/surfaces/facets";
import { GlyphIcon, GLYPHS } from "@/components/puck-blocks/surfaces/glyphs";
import { DIAGONAL, SLANT } from "@/components/puck-blocks/surfaces/toasts";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Brutalisme, Color block, Bauhaus / Constructivisme, Avant-garde, Pop / Memphis.
// field     = Colour Field: three stacked fields of flat colour (page, straw, kriek), the name on the first, the CTAs on the second,
//             the photo and `board` on the third (an `overlay` Navbar may sit above it).
// construct = Bauhaus: hard 2px frame on a 12-col grid, uppercase name, circle / square / triangle in primary / muted / ring,
//             `board` as numbered rows, `note` on a yellow square over the photo. Grid-locked, never tilted (unlike Memphis collage).
// montage   = Constructivism: round photo crossed by a red diagonal bar, the name stacked in condensed caps, `board` as
//             numbered black plates.
// dots      = Pointillism: photo seen only through a dot mask, name in the empty space (overlay navbar above).
// easel     = Surrealism: dimmed full-width photo with a framed canvas on it showing the same photo, lined up (picture within the
//             picture), `note` as the italic caption under it.
// velocity  = Futurism: full-bleed photo under speed lines, the name oblique and huge (an `overlay` Navbar may sit above it).
// cubist    = Cubism: the photo cut into four shifted shards, the name set in two weights, `board` as angular tags.
// fauve      = Fauvism: the photo set in a flat cut-out shape on a field of unmixed colours, the name in a wild second colour,
//              `board` as awning chips with scalloped edges.
// collage  = Memphis: circle photo among flat shapes (triangle, dots, stripes, squiggle), `note` as a tilted sticker, `board` as pills.
// rebus     = Rebus: the name spelled word + pictogram, round photo with a red stamp ring (`note`), `board` as the next steamer-out times.
// bandsplit = brand band, photo 2/3 + list
// panelright = photo 3/5, brand panel 2/5
// block = brand field, inset photo

// Stepped frame: three 0-blur rings, no radius (pixel border).
// Easel canvas geometry (% of the photo box); the canvas photo is sized/offset by the inverse so both crops line up.
const CANVAS = { l: 30, t: 14, w: 40, h: 56 };

export function heroBold(layout: HeroLayout, { p, img, lines, wrap, h1, pic, a, t, rows }: HeroContext): JSX.Element | null {
  switch (layout) {
    // Color block
    case "field":
      return (
        <section className="bg-background px-3 pt-24 pb-3 text-foreground sm:px-6 sm:pt-28">
          <div className="mx-auto grid max-w-6xl gap-2">
            <div className="px-5 py-8 sm:px-10 sm:py-12">
              {p.badge && <p className="text-sm tracking-[0.25em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-[0.9] text-balance sm:text-8xl">{p.heading}</h1>
            </div>
            <div className="bg-primary px-5 py-8 text-primary-foreground sm:px-10 sm:py-10">
              {p.subheading && <p className="max-w-prose text-lg text-pretty">{p.subheading}</p>}
              <div className={withAlign("mt-6 flex flex-wrap gap-3", p.ctaAlign)}>
                {p.primaryLabel && (
                  <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta inline-flex items-center gap-2 bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/85", true)}>
                    {p.primaryLabel}
                    <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </a>
                )}
                {p.secondaryLabel && <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "border border-current/40 px-6 py-3 font-medium hover:bg-primary-foreground/10", true)}>{p.secondaryLabel}</a>}
              </div>
            </div>
            {(img || lines.length > 0) && (
              <div className={`bg-card px-5 py-8 text-card-foreground sm:px-10 sm:py-10 ${img ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center" : ""}`}>
                {lines.length > 0 && (
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                    {lines.map((l, i) => (
                      <div key={i}>
                        <dt className="text-xs tracking-[0.2em] uppercase opacity-80">{l.name}</dt>
                        <dd className="site-heading mt-1 text-2xl whitespace-pre-line">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {img && (
                  <div className="motion-media overflow-hidden">
                    <img src={img.url} alt={img.alt} className="aspect-[16/9] w-full object-cover" />
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      );
    case "bandsplit":
      return wrap(
        <>
          <div className="bg-primary px-6 py-10 text-primary-foreground sm:py-14">
            <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <div>
                {p.badge && <p className="text-sm font-medium">{p.badge}</p>}
                {h1("mt-2 text-6xl leading-none sm:text-8xl")}
              </div>
              {p.subheading && <p className="max-w-prose text-lg text-pretty">{p.subheading}</p>}
            </div>
          </div>
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:py-8">
            {pic(a, "h-64 lg:h-[26rem]")}
            <div className="flex flex-col justify-between gap-6">
              {lines.length > 0 && (
                <ul className="divide-y divide-current/20">
                  {lines.map((l, i) => (
                    <li key={i} className="py-3">
                      <span className="site-heading block text-xl">{l.name}</span>
                      <span className={`text-sm ${t.muted}`}>{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="-mt-6 max-lg:order-first max-lg:mt-[-2rem]"><Ctas p={p} onPrimary={p.tone === "primary"} /></div>
            </div>
          </div>
        </>,
        "",
      );
    case "panelright":
      return wrap(
        <div className="grid lg:min-h-[86svh] lg:grid-cols-5">
          <div className="lg:col-span-3 [&>div]:h-full">{pic(a, "h-64 sm:h-96 lg:h-full")}</div>
          <div className="flex flex-col justify-center bg-primary px-6 py-12 text-primary-foreground lg:col-span-2 lg:px-12">
            {p.badge && <p className="text-sm">{p.badge}</p>}
            {h1("mt-4 text-6xl leading-none sm:text-7xl")}
            {p.subheading && <p className="mt-5 max-w-prose text-lg text-pretty">{p.subheading}</p>}
            <div className={withAlign("mt-8 flex flex-wrap gap-3", p.ctaAlign)}>
              {p.primaryLabel && <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/90", true)}>{p.primaryLabel}</a>}
              {p.secondaryLabel && <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "border border-current px-6 py-3 font-medium", true)}>{p.secondaryLabel}</a>}
            </div>
            {rows("mt-10")}
          </div>
        </div>,
        "",
      );
    case "block":
      return wrap(
        <div className="mx-auto max-w-7xl bg-primary text-primary-foreground">
          <div className="grid gap-6 p-6 sm:p-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="flex flex-col justify-between gap-8">
              {h1("text-[min(var(--site-cap,99rem),clamp(4.5rem,15vw,12rem))] leading-[0.8] uppercase")}
              <div>
                {p.subheading && <p className="max-w-prose text-lg text-pretty">{p.subheading}</p>}
                <div className={withAlign("mt-6 flex flex-wrap gap-3", p.ctaAlign)}>
                  {p.primaryLabel && <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/90", true)}>{p.primaryLabel}</a>}
                  {p.secondaryLabel && <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "border border-current px-6 py-3 font-medium", true)}>{p.secondaryLabel}</a>}
                </div>
              </div>
            </div>
            {pic(a, "h-56 lg:h-full lg:min-h-[26rem]")}
          </div>
          <div className="flex flex-wrap justify-between gap-x-10 gap-y-1 border-t border-current/40 px-6 py-4 sm:px-12">
            {p.badge && <span>{p.badge}</span>}
            {lines.map((l, i) => <span key={i}><strong>{l.name}</strong> <span className="tabular-nums">{l.price}</span></span>)}
          </div>
        </div>,
        "p-3 sm:p-6",
      );
    // Bauhaus / Constructivisme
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "montage":
      return (
        <section className={`relative overflow-hidden px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]" : ""}`}>
            <div className="relative min-w-0">
              {p.badge && <p data-ornament="shape" className={`w-fit bg-foreground px-4 py-1 text-sm font-semibold tracking-[0.2em] text-background uppercase ${SLANT}`}>{p.badge}</p>}
              <h1 className="mt-4 text-7xl leading-[0.85] font-bold break-words uppercase sm:text-9xl">{p.heading}</h1>
              <span aria-hidden className="mt-3 block h-3 w-2/3 bg-primary" />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    // Avant-garde
    case "dots":
      return (
        <section className={`overflow-hidden px-6 pt-28 pb-16 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "lg:grid lg:grid-cols-12 lg:items-center lg:gap-10" : ""}`}>
            <div className="lg:col-span-5">
              {p.badge && <p className="inline-block rounded-full bg-muted px-4 py-1 text-sm font-medium text-foreground">{p.badge}</p>}
              <h1 className="mt-5 text-6xl leading-[0.9] text-balance break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
              <Ctas p={p} onPrimary={p.tone === "primary"} center />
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
            <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "cubist":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="text-sm font-semibold tracking-[0.25em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-5xl leading-[0.9] font-extrabold break-words sm:text-7xl">{p.heading}</h1>
              <span aria-hidden data-ornament="" className="mt-4 block h-2 w-24 bg-primary [clip-path:polygon(0_0,100%_0,85%_100%,0_100%)]" />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "fauve":
      return (
        <section className={`relative overflow-hidden px-6 py-12 sm:py-20 ${t.section}`}>
          {/* Flat cut-out fields behind the photo: unmixed colour, no gradient, no shadow. */}
          <span aria-hidden data-ornament="" className="absolute -top-16 -right-20 size-72 rounded-[40%_60%_55%_45%] bg-muted sm:size-[28rem]" />
          <span aria-hidden data-ornament="" className="absolute bottom-0 -left-24 h-40 w-80 rounded-[50%_50%_0_0] bg-ring/80" />
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background">{p.badge}</p>}
              <h1 className="mt-4 text-6xl leading-[0.95] break-words text-primary sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-3">
                  {lines.map((l, i) => (
                    <li key={i} className="overflow-hidden rounded-t-[var(--radius)] text-sm">
                      <span className={`block px-4 pt-1.5 font-semibold ${i % 2 ? "bg-ring text-background" : "bg-primary text-primary-foreground"}`}>{l.name}</span>
                      <span aria-hidden data-ornament="" className={`block h-2.5 ${i % 2 ? "bg-ring" : "bg-primary"} ${SCALLOPS}`} />
                      <span className="block px-4 pb-1 tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="motion-media order-first overflow-hidden rounded-[38%_62%_45%_55%/55%_40%_60%_45%] border-4 border-foreground lg:order-none">
                <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover saturate-150 sm:aspect-[5/4]" />
              </div>
            )}
          </div>
        </section>
      );
    // Pop / Memphis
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    default:
      return null;
  }
}
