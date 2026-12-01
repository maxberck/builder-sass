import type { JSX } from "react";
import { ArrowRight } from "lucide-react";
import { Ctas } from "./HeroParts";
import { heroGeometry } from "./HeroGeometry";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// ShowcaseHero openings for sites 56-65 (uxplanet-style-architect §1b). The concept is carried by type, grid, surfaces and
// real photographs only: no drawn objects, no decorative shapes (2026-11-29 rule). Each collapses to one column without a photo.
// witness   = Documentary Photography: the name in condensed caps, one wide documentary photo with a caption bar under it
//             (`note` = the caption, `board` = time-stamped facts).
// micro     = Micrographics: a dense label grid — coded badge, the name, a hairline-framed photo with its figure label, `board`
//             as a mono metadata table.
// field     = Colour Field: three stacked fields of flat colour (page, straw, kriek), the name on the first, the CTAs on the second,
//             the photo and `board` on the third (an `overlay` Navbar may sit above it).
// scan      = Scanography: the photo laid on the black scanner bed, the name in a condensed italic serif, `note` as the scan line,
//             `board` as a caption list.
// concrete  = Concrete Poetry: type only on the first screen — the name, then `board` as a stair of words sized by dose, a small
//             square photo at the foot.
// masthead  = Editorial Interface: a newspaper masthead between double rules, dateline (`badge` | `note`), lede with a drop cap
//             beside the lead photo, `board` as « au sommaire ».
// utility   = Soft Utility: one soft card (name, lede, CTAs, `board` as a two-column spec table) beside a rounded photo.
// flash     = Direct Flash Editorial: night field, a hard flash photo with a camera date stamp (`note`), heavy caps name,
//             `board` as the hours of the night.
// stretch   = Exaggerated Type: the name stretched across the full measure, a wide photo band under it, `board` as facts
//             (an `overlay` Navbar may sit above it).
// specimen  = Type Specimen: the name shown on a size ladder (corps 96 / 48 / 24 / 12, only the first is the h1), the photo as
//             the specimen plate, `board` as caption rows.

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroSites56to65(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const img = shown[0];
  switch (layout) {
    case "witness":
      return (
        <section className={`px-6 pt-10 pb-14 sm:pt-16 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {p.badge && <p className="font-mono text-xs tracking-[0.2em] uppercase">{p.badge}</p>}
            <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <h1 className="text-5xl leading-[0.92] text-balance uppercase sm:text-7xl lg:text-8xl">{p.heading}</h1>
              <div>
                {p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                <Ctas p={p} />
              </div>
            </div>
            {img && (
              <figure className="mt-10">
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[3/2] w-full object-cover sm:aspect-[21/9]" />
                </div>
                <figcaption className="grid gap-3 border-b-2 border-current py-3 text-sm sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  {p.note && <span className="font-mono text-xs whitespace-pre-line">{p.note}</span>}
                  {lines.length > 0 && (
                    <dl className="flex flex-wrap gap-x-6 gap-y-1 sm:justify-end">
                      {lines.map((l, i) => (
                        <div key={i} className="flex gap-2">
                          <dt className="font-mono tabular-nums">{l.name}</dt>
                          <dd className={t.muted}>{l.price}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </figcaption>
              </figure>
            )}
          </div>
        </section>
      );
    case "micro":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-10 lg:grid-cols-12 lg:gap-8" : ""}`}>
            <div className="min-w-0 lg:col-span-5">
              {p.badge && <p className="w-fit border border-current px-2 py-0.5 font-mono text-xs tracking-[0.15em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[0.95] text-balance sm:text-6xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-4 max-w-md text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <table className="mt-8 w-full max-w-md border-t border-current font-mono text-xs tabular-nums">
                  {p.boardTitle && <caption className="pb-2 text-left tracking-[0.2em] uppercase">{p.boardTitle}</caption>}
                  <tbody>
                    {lines.map((l, i) => (
                      <tr key={i} className="border-b border-current/25">
                        <td className="w-8 py-1.5 text-primary">{String(i + 1).padStart(2, "0")}</td>
                        <th scope="row" className="py-1.5 text-left font-normal">{l.name}</th>
                        <td className="py-1.5 text-right">{l.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {img && (
              <figure className="lg:col-span-7">
                <div className="motion-media overflow-hidden border border-current p-1.5">
                  <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                </div>
                <figcaption className="mt-2 flex justify-between gap-4 font-mono text-[0.7rem] whitespace-pre-line uppercase">
                  <span>fig. a</span>
                  {p.note && <span className="text-right">{p.note}</span>}
                </figcaption>
              </figure>
            )}
          </div>
        </section>
      );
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
              <div className="mt-6 flex flex-wrap gap-3">
                {p.primaryLabel && (
                  <a href={p.primaryHref} className="motion-cta inline-flex items-center gap-2 bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/85">
                    {p.primaryLabel}
                    <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </a>
                )}
                {p.secondaryLabel && <a href={p.secondaryHref} className="border border-current/40 px-6 py-3 font-medium hover:bg-primary-foreground/10">{p.secondaryLabel}</a>}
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
    case "scan":
      return (
        <section className="bg-background px-6 py-10 text-foreground sm:py-16">
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="text-xs tracking-[0.3em] text-muted-foreground uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-[0.9] text-balance italic sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className="mt-5 max-w-md text-pretty text-muted-foreground">{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <dl className="mt-8 max-w-md divide-y divide-border border-y border-border text-sm">
                  {lines.map((l, i) => (
                    <div key={i} className="flex justify-between gap-4 py-2">
                      <dt className="italic">{l.name}</dt>
                      <dd className="text-right text-muted-foreground tabular-nums">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <figure>
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]" />
                </div>
                {p.note && <figcaption className="mt-2 border-t border-border pt-2 font-mono text-[0.7rem] tracking-[0.15em] whitespace-pre-line text-muted-foreground uppercase">{p.note}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      );
    case "concrete": {
      const max = lines.length;
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.35em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-7xl leading-[0.85] text-balance lowercase sm:text-9xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            <div className="min-w-0">
              {lines.length > 0 && (
                <ul className="space-y-1">
                  {p.boardTitle && <li className="pb-2 text-xs tracking-[0.3em] uppercase">{p.boardTitle}</li>}
                  {lines.map((l, i) => (
                    <li key={i} className="flex flex-wrap items-baseline gap-x-3 leading-[0.95]">
                      <span className={`site-heading max-w-full lowercase ${i % 2 ? "text-primary" : ""}`} style={{ fontSize: `${Math.max(1.1, 3.4 - (i * 2.3) / Math.max(1, max - 1))}rem` }}>{l.name}</span>
                      <span className={`font-mono text-xs tabular-nums ${t.muted}`}>{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
              {img && (
                <div className="motion-media mt-8 aspect-square w-40 overflow-hidden sm:w-56">
                  <img src={img.url} alt={img.alt} className="size-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }
    case "masthead":
      return (
        <section className={`px-6 py-8 sm:py-12 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-current pb-2 text-xs tracking-[0.2em] uppercase">
              {p.badge && <p>{p.badge}</p>}
              {p.note && <p className="whitespace-pre-line tabular-nums">{p.note}</p>}
            </div>
            <h1 className="border-b-4 border-double border-current py-4 text-center text-5xl leading-none text-balance sm:text-8xl">{p.heading}</h1>
            <div className={`mt-8 ${img ? "grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" : ""}`}>
              <div className="min-w-0 lg:order-2">
                {p.subheading && <p className="text-lg text-pretty first-letter:float-left first-letter:mr-2 first-letter:font-[family-name:var(--site-heading)] first-letter:text-6xl first-letter:leading-[0.8]">{p.subheading}</p>}
                <Ctas p={p} />
                {lines.length > 0 && (
                  <div className="mt-8 border-t border-current pt-3">
                    {p.boardTitle && <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">{p.boardTitle}</p>}
                    <ul className="mt-2 divide-y divide-current/20">
                      {lines.map((l, i) => (
                        <li key={i} className="flex items-baseline justify-between gap-4 py-2">
                          <span className="site-heading text-lg">{l.name}</span>
                          <span className="text-sm tabular-nums">{l.price}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              {img && (
                <figure className="lg:order-1">
                  <div className="motion-media overflow-hidden">
                    <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                  </div>
                </figure>
              )}
            </div>
          </div>
        </section>
      );
    case "utility":
      return (
        <section className={`px-4 py-8 sm:px-6 sm:py-14 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]" : ""}`}>
            <div className="min-w-0 rounded-[var(--radius)] bg-card p-6 text-card-foreground sm:p-10">
              {p.badge && <p className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">{p.badge}</p>}
              <h1 className="mt-5 text-5xl leading-[0.95] font-bold tracking-tight text-balance lowercase sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className="mt-4 max-w-md text-pretty text-muted-foreground">{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-border bg-border text-sm">
                  {lines.map((l, i) => (
                    <div key={i} className="bg-card px-4 py-3">
                      <dt className="text-xs text-muted-foreground">{l.name}</dt>
                      <dd className="mt-0.5 font-medium tabular-nums">{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                <img src={img.url} alt={img.alt} className="aspect-[4/3] size-full object-cover lg:aspect-auto" />
              </div>
            )}
          </div>
        </section>
      );
    case "flash":
      return (
        <section className="bg-background px-6 py-10 text-foreground sm:py-16">
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit bg-primary px-2 py-1 font-mono text-sm font-bold text-primary-foreground tabular-nums">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-[0.9] text-balance uppercase sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className="mt-5 max-w-md text-pretty text-muted-foreground">{p.subheading}</p>}
              <Ctas p={p} />
              {lines.length > 0 && (
                <ol className="mt-8 max-w-md border-t border-border font-mono text-sm tabular-nums">
                  {lines.map((l, i) => (
                    <li key={i} className="grid grid-cols-[minmax(4.5rem,min-content)_minmax(0,1fr)] gap-3 border-b border-border py-2">
                      <span className="text-primary">{l.name}</span>
                      <span>{l.price}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            {img && (
              <figure className="relative">
                <div className="motion-media overflow-hidden">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover brightness-110 contrast-125 saturate-125 sm:aspect-[3/2]" />
                </div>
                {/* The camera's date stamp, on its own dark backing so it reads on any photo. */}
                {p.note && <figcaption className="absolute right-3 bottom-3 bg-black/75 px-2 py-1 font-mono text-sm whitespace-pre-line text-primary tabular-nums">{p.note}</figcaption>}
              </figure>
            )}
          </div>
        </section>
      );
    case "stretch":
      return (
        <section className={`px-4 pt-24 pb-12 sm:px-6 sm:pt-28 ${t.section}`}>
          <div className="mx-auto max-w-7xl">
            {p.badge && <p className="text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-2 text-[min(var(--site-cap,99rem),clamp(4.5rem,min(21vw,30svh),17rem))] leading-[0.8] text-balance uppercase">{p.heading}</h1>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div>
                {p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                <Ctas p={p} />
              </div>
              {lines.length > 0 && (
                <dl className="flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] self-end border-t border-current pt-3">
                  {lines.map((l, i) => (
                    <div key={i}>
                      <dt className="site-heading text-4xl leading-none sm:text-5xl">{l.name}</dt>
                      <dd className={`mt-1 text-xs tracking-[0.15em] uppercase ${t.muted}`}>{l.price}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {img && (
              <div className="motion-media mt-10 overflow-hidden">
                <img src={img.url} alt={img.alt} className="aspect-[16/9] w-full object-cover sm:aspect-[21/8]" />
              </div>
            )}
          </div>
        </section>
      );
    case "specimen":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="border-b border-current pb-2 text-xs tracking-[0.3em] uppercase">{p.badge}</p>}
              <div className="mt-4 grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3">
                <span className="font-mono text-[0.65rem] tabular-nums">96</span>
                <h1 className="text-5xl leading-[0.95] text-balance sm:text-7xl lg:text-8xl">{p.heading}</h1>
                {/* The smaller sizes repeat the name for the eye only; in the editor the heading is an inline node, so they wait for a string. */}
                {typeof p.heading === "string" && [48, 24, 12].map((c, i) => (
                  <div key={c} aria-hidden className="contents">
                    <span className="mt-2 font-mono text-[0.65rem] tabular-nums">{c}</span>
                    <p className={`site-heading mt-2 leading-none ${["text-3xl sm:text-5xl", "text-xl sm:text-2xl", "text-xs"][i]}`}>{p.heading}</p>
                  </div>
                ))}
              </div>
              {p.subheading && <p className={`mt-6 max-w-md text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} />
            </div>
            {img && (
              <figure>
                <div className="motion-media overflow-hidden border border-current">
                  <img src={img.url} alt={img.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
                {lines.length > 0 && (
                  <dl className="mt-3 divide-y divide-current/20 text-sm">
                    {lines.map((l, i) => (
                      <div key={i} className="flex justify-between gap-4 py-1.5">
                        <dt>{l.name}</dt>
                        <dd className="font-mono text-xs tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </figure>
            )}
          </div>
        </section>
      );
    default:
      return heroGeometry(layout, p, shown, t);
  }
}
