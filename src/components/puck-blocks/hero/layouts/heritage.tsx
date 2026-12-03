import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { TAZHIB } from "@/components/puck-blocks/surfaces/advieh";
import { Shield } from "@/components/puck-blocks/surfaces/armorial";
import { TILEWORK, TileCorners } from "@/components/puck-blocks/surfaces/azulejos";
import { Ear } from "@/components/puck-blocks/surfaces/herbier";
import { Seal, BOKASHI } from "@/components/puck-blocks/surfaces/kigo";
import { MORRIS } from "@/components/puck-blocks/surfaces/orchard";
import { Scene, ToileField } from "@/components/puck-blocks/surfaces/pastorale";
import { DAMASK, GILT, Scroll } from "@/components/puck-blocks/surfaces/salon";
import { Rosette } from "@/components/puck-blocks/surfaces/tree";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Classique / Art déco, Art nouveau / Botanique, Baroque / Luxe, Gothique / Héraldique, Folk / Artisanat, Japonais / Wabi-sabi.
// colonnade = Neoclassical: name carved between double rules, one photo masked into five column shafts.
// vitrail  = Art Nouveau: photo in an asymmetric curved window on a mosaic band, today's case (`board`) under a whiplash rule.
// wallpaper = Arts & Crafts: arched photo in a hand-printed leaf border, Goudy name, `board` as the cellar's bottles.
// plate      = Botanical illustration: the photo mounted as a specimen plate (hairline frame, plate number), a drawn ear of grain
//              beside the name, `board` as the herbarium label.
// toile      = Toile de Jouy: the photo in an oval medallion on the toile repeat, flanked by two engraved vignettes, `board`
//              as the milking times.
// cartouche = Filigree: wide photo, the name in a multifoil medallion drawn in double gold hairlines over its corner, `board` as
//             the day's tiers (Étage 1…).
// gilt    = Baroque: the photo hung in a carved gilt frame on a damask wall, name beside it between two C-scrolls, `board` as the
//           acts of the menu.
// initial   = Gothic: an illuminated initial (first letter over the photo in a framed square), amber rubric badge, `board` as
//             the night's offices marked ¶ (an `overlay` Navbar may sit above it).
// blazon     = Heraldry: the photo in a shield on the sable field, the name on a motto ribbon, `board` as the tinctures
//              (an `overlay` Navbar may sit above it).
// tilework  = Azulejo: photo set in a glazed tile border, `board` as oven-out times on a dotted ruler.
// papercut  = Folk Art: round photo inside a paper-cut rosette, symmetric name, `board` as order lead times.
// miniature  = Persian Miniature: the photo inside a gold-ruled illuminated panel with a lapis margin, the name centred above,
//              `board` as a gold-ruled list.
// fragment = Wabi Sabi: torn-edge photo off-centre on a grained field, a few words in the empty space (overlay navbar above).
// woodblock  = Ukiyo-e: the photo under a graded bokashi sky band in a keyline frame, the name on a vertical title cartouche
//              with a red seal, `board` as the season's dates.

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

export function heroHeritage(layout: HeroLayout, { t, p, shown, img, lines }: HeroContext): JSX.Element | null {
  // Classique / Art déco
  if (layout === "poster") {
    // Fan ornaments: conic-gradient rays on --primary, decorative only.
    const fan = "[background:repeating-conic-gradient(from_90deg_at_0_0,var(--primary)_0deg_2deg,transparent_2deg_9deg)]";
    return (
      <section className={`relative isolate overflow-hidden px-4 py-6 sm:px-6 sm:py-16 ${t.section}`}>
        <div aria-hidden data-ornament="" className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[180%] max-w-[120rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.10] [background:repeating-conic-gradient(var(--primary)_0deg_0.6deg,transparent_0.6deg_10deg)]" />
        <div className={`relative mx-auto max-w-3xl border-4 border-double border-primary p-2 sm:p-3 ${t.section}`}>
          <div aria-hidden data-ornament="" className={`absolute top-2 left-2 size-14 sm:size-20 ${fan}`} />
          <div aria-hidden data-ornament="" className={`absolute top-2 right-2 size-14 -scale-x-100 sm:size-20 ${fan}`} />
          <div className="border border-primary/60 px-5 py-8 text-center sm:px-12 sm:py-14">
            {p.badge && (
              <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.35em] uppercase">
                <span aria-hidden className="h-px w-8 bg-primary" />
                {p.badge}
                <span aria-hidden className="h-px w-8 bg-primary" />
              </p>
            )}
            <h1 className="mt-6 text-[min(var(--site-cap,99rem),clamp(2.4rem,8vw,5.25rem))] leading-[0.95] tracking-wide text-balance break-words uppercase">{p.heading}</h1>
            {shown[0] && (
              <div className="mx-auto mt-8 w-full max-w-[11rem] rounded-t-full sm:mt-10 sm:max-w-xs border border-primary/60 p-2">
                <div className="motion-media overflow-hidden rounded-t-full">
                  <img src={shown[0].url} alt={shown[0].alt} className="aspect-[3/4] w-full rounded-t-full object-cover" />
                </div>
              </div>
            )}
            {p.subheading && <p className={`mx-auto mt-6 max-w-lg text-lg text-pretty sm:mt-8 ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
          </div>
        </div>
      </section>
    );
  }
  switch (layout) {
    // Classique / Art déco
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
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
          </div>
        </section>
      );
    // Art nouveau / Botanique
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "wallpaper":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="italic">{p.badge}</p>}
              <h1 className="mt-2 text-6xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "plate":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : "text-center"}`}>
            <div className="min-w-0">
              {p.badge && <p className="italic">{p.badge}</p>}
              <div className={`mt-3 flex items-end gap-4 ${img ? "" : "justify-center"}`}>
                <Ear shape="froment" className="h-28 w-12 shrink-0 text-primary sm:h-40 sm:w-16" />
                <h1 className="min-w-0 text-5xl leading-none text-balance sm:text-7xl">{p.heading}</h1>
              </div>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} center={!img} />
              {lines.length > 0 && (
                <dl className={`mt-8 max-w-sm border border-current/40 text-sm ${img ? "" : "mx-auto text-left"}`}>
                  {p.boardTitle && <p className="border-b border-current/40 px-3 py-1.5 text-xs tracking-[0.2em] uppercase">{p.boardTitle}</p>}
                  {lines.map((l, i) => (
                    <div key={i} className="grid grid-cols-[7rem_1fr] border-b border-current/20 last:border-0">
                      <dt className="border-r border-current/20 px-3 py-1.5 italic">{l.name}</dt>
                      <dd className="px-3 py-1.5 whitespace-pre-line tabular-nums">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <figure className="order-first mx-auto w-full max-w-[15rem] border border-border bg-card p-3 sm:max-w-sm sm:p-6 lg:order-none">
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover sepia-[.25] sm:aspect-[4/5]" />
                </div>
                <figcaption className="mt-3 flex justify-between text-xs tracking-[0.2em] text-muted-foreground uppercase">
                  <span>Pl. I</span>
                  {p.note && <span className="italic normal-case">{p.note}</span>}
                </figcaption>
              </figure>
            )}
          </div>
        </section>
      );
    case "toile":
      return (
        <section className={`relative overflow-hidden px-6 py-12 text-center sm:py-20 ${t.section}`}>
          <ToileField />
          <div className="relative mx-auto max-w-5xl">
            {img && (
              <div className="flex items-center justify-center gap-4 sm:gap-8">
                <Scene kind="tree" className="hidden h-auto w-40 sm:block" />
                <div className="motion-media w-full max-w-[10rem] overflow-hidden rounded-[50%] border-[6px] border-double border-primary sm:max-w-xs">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
                <Scene kind="cow" className="hidden h-auto w-40 sm:block" />
              </div>
            )}
            {p.badge && <p className={`italic ${img ? "mt-8" : ""}`}>{p.badge}</p>}
            <h1 className="mt-2 text-6xl leading-none text-balance text-primary sm:text-8xl">{p.heading}</h1>
            {p.subheading && <p className={`mx-auto mt-5 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
            {lines.length > 0 && (
              <ul className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-1 italic">
                {lines.map((l, i) => <li key={i}>{l.name} — <span className="not-italic tabular-nums">{l.price}</span></li>)}
              </ul>
            )}
          </div>
        </section>
      );
    // Baroque / Luxe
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
              <Ctas p={p} onPrimary={p.tone === "primary"} center />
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
    // Gothique / Héraldique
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "blazon":
      return (
        <section className={`relative overflow-hidden px-6 pt-24 pb-14 text-center sm:pt-28 sm:pb-20 ${t.section}`}>
          <div className="mx-auto max-w-4xl">
            {img ? (
              <div className="relative mx-auto w-full max-w-[13rem] sm:max-w-xs">
                {/* The photo held in the shield, bordered or (primary). */}
                <div className="motion-media overflow-hidden border-4 border-primary [clip-path:polygon(0_0,100%_0,100%_45%,92%_70%,72%_88%,50%_100%,28%_88%,8%_70%,0_45%)]">
                  <img src={img.url} alt={img.alt} className="aspect-[5/6] w-full object-cover" />
                </div>
              </div>
            ) : (
              <Shield division="parti" uid="hero" className="mx-auto h-auto w-28" />
            )}
            {/* Motto ribbon */}
            <div className="relative mx-auto -mt-6 w-fit bg-primary px-10 py-2 text-primary-foreground [clip-path:polygon(0_0,100%_0,94%_50%,100%_100%,0_100%,6%_50%)]">
              <h1 className="text-4xl leading-none sm:text-6xl">{p.heading}</h1>
            </div>
            {p.badge && <p className="mt-5 text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
            {p.subheading && <p className={`mx-auto mt-4 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
            {lines.length > 0 && (
              <dl className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
                {lines.map((l, i) => (
                  <div key={i}>
                    <dt className="tracking-[0.2em] text-primary uppercase">{l.name}</dt>
                    <dd className="whitespace-pre-line italic">{l.price}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      );
    // Folk / Artisanat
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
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
    case "miniature":
      return (
        <section className={`px-6 py-12 text-center sm:py-20 ${t.section}`}>
          <div className="mx-auto max-w-4xl">
            {p.badge && <p className="text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-3 text-6xl leading-none text-balance text-primary sm:text-8xl">{p.heading}</h1>
            {p.subheading && <p className={`mx-auto mt-5 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} center />
            {img && (
              <div className={`mx-auto mt-10 max-w-3xl bg-primary p-3 sm:p-5 ${TAZHIB}`}>
                <div className="motion-media overflow-hidden border-2 border-ring">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]" />
                </div>
              </div>
            )}
            {lines.length > 0 && (
              <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-2 border-y-4 border-double border-ring py-3">
                {lines.map((l, i) => (
                  <li key={i}>{l.name} <span className="text-primary tabular-nums">{l.price}</span></li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    // Japonais / Wabi-sabi
    case "fragment":
      return (
        <section className={`site-grain overflow-hidden px-6 pt-28 sm:pt-32 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "lg:grid lg:grid-cols-12 lg:items-end lg:gap-10" : "pb-20"}`}>
            <div className="pb-14 lg:col-span-4 lg:pb-24">
              {p.badge && <p className={`text-sm tracking-wide ${t.muted}`}>{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[1.02] text-balance sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-xs leading-relaxed text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "woodblock":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className="mx-auto max-w-6xl border-[3px] border-foreground p-3 sm:p-4">
            <div className={`relative grid gap-6 ${img ? "lg:grid-cols-[1fr_auto]" : ""}`}>
              {img && (
                <div className="flex flex-col border border-foreground">
                  {/* Bokashi: the graded sky strip printed above the scene. */}
                  <div aria-hidden data-ornament="" className={`h-8 border-b border-foreground sm:h-14 ${BOKASHI}`} />
                  <div className="motion-media overflow-hidden lg:flex-1">
                    <img src={img.url} alt={img.alt} className="aspect-[16/10] w-full object-cover saturate-[.8] sm:aspect-[16/9] lg:aspect-auto lg:h-full" />
                  </div>
                </div>
              )}
              <div className={`flex min-w-0 flex-col gap-5 ${img ? "sm:flex-row lg:w-80 lg:flex-col" : "items-center text-center"}`}>
                {/* Title cartouche: the name on a narrow vertical label, seal underneath. */}
                <div className="flex items-center justify-between gap-3 border-2 border-foreground bg-card px-4 py-3 text-card-foreground sm:shrink-0 sm:flex-col sm:justify-start sm:px-3 sm:py-4">
                  <h1 className="min-w-0 text-4xl leading-tight break-words sm:text-5xl sm:[writing-mode:vertical-rl] lg:text-4xl">{p.heading}</h1>
                  <Seal letter={(typeof p.heading === "string" && p.heading.slice(0, 1)) || "S"} />
                </div>
                <div className="min-w-0">
                  {p.badge && <p className="text-sm tracking-[0.25em] uppercase">{p.badge}</p>}
                  {p.subheading && <p className={`mt-3 text-pretty ${t.muted}`}>{p.subheading}</p>}
                  <Ctas p={p} onPrimary={p.tone === "primary"} center={!img} />
                  {lines.length > 0 && (
                    <ul className="mt-6 space-y-1 border-l-2 border-ring pl-3 text-sm">
                      {lines.map((l, i) => <li key={i}><span className="font-bold">{l.name}</span> · <span className="tabular-nums">{l.price}</span></li>)}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    default:
      return null;
  }
}
