import type { JSX } from "react";
import { Ctas } from "./HeroParts";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";
import { SCALLOPS } from "./Etals";
import { Ear } from "./Herbier";
import { TAZHIB } from "./Advieh";
import { stripes } from "./Quarts";
import { Seal, BOKASHI } from "./Kigo";
import { GOUGE } from "./Criee";
import { Scene, ToileField } from "./Pastorale";
import { FIELDS } from "./Affiches";
import { Shield } from "./Armorial";
import { heroSites56to65 } from "./HeroSites56to65";

// ShowcaseHero openings for sites 46-55 (uxplanet-style-architect §1b). Each one collapses to a single column without a photo.
// fauve      = Fauvism: the photo set in a flat cut-out shape on a field of unmixed colours, the name in a wild second colour,
//              `board` as awning chips with scalloped edges.
// plate      = Botanical illustration: the photo mounted as a specimen plate (hairline frame, plate number), a drawn ear of grain
//              beside the name, `board` as the herbarium label.
// miniature  = Persian Miniature: the photo inside a gold-ruled illuminated panel with a lapis margin, the name centred above,
//              `board` as a gold-ruled list.
// moire      = Op Art: black-and-white stripes that bend around a round photo, the name in wide caps, `board` as the night's
//              hours on striped tabs.
// cyanotype  = Cyanotype: the photo printed in Prussian blue (shadows blue, lights paper), pinned as a sheet with its exposure
//              time; `board` as the glass list.
// woodblock  = Ukiyo-e: the photo under a graded bokashi sky band in a keyline frame, the name on a vertical title cartouche
//              with a red seal, `board` as the season's dates.
// linocut    = Linocut: a carved black block across the screen, the photo printed hard in one ink beside the name cut out in
//              paper white (an `overlay` Navbar may sit above it).
// toile      = Toile de Jouy: the photo in an oval medallion on the toile repeat, flanked by two engraved vignettes, `board`
//              as the milking times.
// sachplakat = Plakatstil: one object on a flat poster field, the name set huge below it, `board` as the departures bar.
// blazon     = Heraldry: the photo in a shield on the sable field, the name on a motto ribbon, `board` as the tinctures
//              (an `overlay` Navbar may sit above it).

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites46to55(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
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
              <Ctas p={p} />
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
              <Ctas p={p} center={!img} />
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
    case "miniature":
      return (
        <section className={`px-6 py-12 text-center sm:py-20 ${t.section}`}>
          <div className="mx-auto max-w-4xl">
            {p.badge && <p className="text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-3 text-6xl leading-none text-balance text-primary sm:text-8xl">{p.heading}</h1>
            {p.subheading && <p className={`mx-auto mt-5 max-w-lg text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} center />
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
    case "moire":
      return (
        <section className={`relative overflow-hidden px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit border-2 border-foreground bg-card px-3 py-1 text-sm font-bold tracking-[0.2em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-none font-bold break-words uppercase sm:text-7xl">{p.heading}</h1>
              <span aria-hidden data-ornament="" className="mt-4 block h-4 w-2/3 border-2 border-foreground" style={stripes(8, 0)} />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} className="flex border-2 border-foreground text-sm">
                      <span aria-hidden data-ornament="" className="w-3" style={stripes(4, 0)} />
                      <span className="bg-card px-3 py-1 font-bold uppercase">{l.name} <span className="font-mono font-normal tabular-nums">{l.price}</span></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="relative order-first mx-auto grid w-full max-w-[12rem] place-items-center sm:max-w-md lg:order-none">
                {/* Two stripe fields at a slight angle: the moiré around the lens. */}
                <div aria-hidden data-ornament="" className="absolute inset-0 rounded-full border-2 border-foreground" style={stripes(10)} />
                <div aria-hidden data-ornament="" className="absolute inset-0 rotate-[8deg] rounded-full opacity-60 mix-blend-multiply" style={stripes(10)} />
                <div className="motion-media relative m-[16%] overflow-hidden rounded-full border-4 border-foreground">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover grayscale contrast-125" />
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
              <Ctas p={p} />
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
                  <Ctas p={p} center={!img} />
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
            <Ctas p={p} center />
            {lines.length > 0 && (
              <ul className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-1 italic">
                {lines.map((l, i) => <li key={i}>{l.name} — <span className="not-italic tabular-nums">{l.price}</span></li>)}
              </ul>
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
                  <Ctas p={p} />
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
            <Ctas p={p} center />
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
    default:
      return heroSites56to65(layout, p, shown, t);
  }
}
