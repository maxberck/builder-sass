import { ArrowRight } from "lucide-react";
import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import { ctaClass, rowAlign, withAlign } from "@/components/puck-blocks/tokens/buttons";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Éditorial, Typographique, Photographique.
// masthead  = Editorial Interface: a newspaper masthead between double rules, dateline (`badge` | `note`), lede with a drop cap
//             beside the lead photo, `board` as « au sommaire ».
// concrete  = Concrete Poetry: type only on the first screen — the name, then `board` as a stair of words sized by dose, a small
//             square photo at the foot.
// stretch   = Exaggerated Type: the name stretched across the full measure, a wide photo band under it, `board` as facts
//             (an `overlay` Navbar may sit above it).
// specimen  = Type Specimen: the name shown on a size ladder (corps 96 / 48 / 24 / 12, only the first is the h1), the photo as
//             the specimen plate, `board` as caption rows.
// witness   = Documentary Photography: the name in condensed caps, one wide documentary photo with a caption bar under it
//             (`note` = the caption, `board` = time-stamped facts).
// scan      = Scanography: the photo laid on the black scanner bed, the name in a condensed italic serif, `note` as the scan line,
//             `board` as a caption list.
// flash     = Direct Flash Editorial: night field, a hard flash photo with a camera date stamp (`note`), heavy caps name,
//             `board` as the hours of the night.
// band = type, then a short photo strip
// title = one big line of type
// tower = photo full height left, bottom-aligned copy
// crown = name across, photo band, board columns
// inlay = wide photo, solid panel
// trio = three photos of unequal height, copy under
// skyline = panorama, copy in 3 of 4 columns
// mirror = square photo bleeding left
// folio = centred photo between two data columns
// clockline = hours as numerals on top
// facade = photo | copy | photo
// aside = wide photo left, copy right, data row under
// bigprice = one giant price, photo bleeding right
// bifolio  = Fine Press: a folded sheet, copy centred on the left leaf (45 %), photo on the right leaf (55 %) bleeding to the edge at
//            full height, a 1px `ring` fold between them, `board` as colophon rows; photo first on phones. Its buttons carry no arrow.

export function heroEditorial(layout: HeroLayout, { t, shown, p, lines, img, wrap, badge, h1, pic, a, sub, rows, cols, head, numbers, b, c }: HeroContext): JSX.Element | null {
  if (layout === "bifolio") {
    const onPrimary = p.tone === "primary";
    return (
      <section className={t.section}>
        <div className={`grid ${img ? "lg:min-h-[86svh] lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]" : ""}`}>
          <div className="flex min-w-0 flex-col items-center justify-center px-6 py-10 text-center sm:px-10 sm:py-14 lg:border-r lg:border-ring lg:px-14 lg:py-20">
            {p.badge && <p className={`text-sm tabular-nums ${p.tone === "default" ? "text-primary" : ""}`}>{p.badge}</p>}
            {h1("mt-4 text-5xl leading-[0.95] sm:text-7xl")}
            {sub("mx-auto mt-6 max-w-md")}
            <div className={`mt-8 flex flex-wrap gap-3 ${rowAlign(p.ctaAlign, "justify-center")}`}>
              {p.primaryLabel && (
                <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta inline-flex min-h-11 items-center rounded-[var(--radius)] bg-primary px-6 py-3 text-lg font-semibold text-primary-foreground hover:bg-primary/85", onPrimary)}>
                  {p.primaryLabel}
                </a>
              )}
              {p.secondaryLabel && (
                <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "inline-flex min-h-11 items-center rounded-[var(--radius)] border border-current/30 px-6 py-3 text-lg underline-offset-4 hover:underline", onPrimary)}>
                  {p.secondaryLabel}
                </a>
              )}
            </div>
            {lines.length > 0 && (
              <dl className="mt-10 w-full max-w-sm border-t border-ring pt-3 text-sm">
                {lines.map((l, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-6 py-1.5">
                    <dt className={`min-w-0 text-left ${t.muted}`}>{l.name}</dt>
                    <dd className="max-w-[60%] shrink-0 text-right whitespace-pre-line tabular-nums">{l.price}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {img && (
            <div className="motion-media relative order-first min-h-[40svh] overflow-hidden bg-muted lg:order-none lg:min-h-0">
              <img src={img.url} alt={img.alt} className="absolute inset-0 size-full object-cover" />
            </div>
          )}
        </div>
      </section>
    );
  }
  // Éditorial
  if (layout === "editorial") {
    return (
      <section className={`${t.section}`}>
        <div className={shown[0] ? "lg:grid lg:min-h-[88svh] lg:grid-cols-5" : "mx-auto max-w-3xl"}>
          {shown[0] && (
             
            <img src={shown[0].url} alt={shown[0].alt} className="aspect-[16/9] w-full object-cover lg:col-span-3 lg:col-start-3 lg:row-start-1 lg:aspect-auto lg:h-full" />
          )}
          <div className="flex flex-col justify-end px-6 py-8 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:py-20 lg:pr-12 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))]">
            <div className="border-y border-current/30 py-6 sm:py-8">
              {p.badge && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{p.badge}</p>}
              <h1 className="mt-6 text-[min(var(--site-cap,99rem),clamp(2.75rem,4.4vw,4.75rem))] leading-[0.95] font-light text-balance break-words">{p.heading}</h1>
            </div>
            {p.subheading && <p className={`mt-6 max-w-md text-lg text-pretty sm:mt-8 ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
        </div>
      </section>
    );
  }
  if (layout === "entry") {
    const defs = typeof p.subheading === "string" ? p.subheading.split(/\n\s*\n/).map((d) => d.trim()).filter(Boolean) : [p.subheading];
    return (
      <section className={`px-6 py-16 sm:py-24 ${t.section}`}>
        <div className={`mx-auto max-w-5xl ${shown[0] ? "lg:flex lg:items-start lg:gap-16" : ""}`}>
          <div className="min-w-0 flex-1">
            <h1 className="text-[min(var(--site-cap,99rem),clamp(3rem,11vw,7.5rem))] leading-[0.9] break-words">{p.heading}</h1>
            {p.badge && <p className="mt-4 font-mono text-sm sm:text-base">{p.badge}</p>}
            {defs.length > 0 && (
              <ol className="mt-8 max-w-2xl space-y-4 border-t border-current/25 pt-8">
                {defs.map((d, i) => (
                  <li key={i} className="flex gap-4 text-lg text-pretty sm:text-xl">
                    <span className="shrink-0 pt-1 font-mono text-sm">{i + 1}.</span>
                    <span className="whitespace-pre-line">{d}</span>
                  </li>
                ))}
              </ol>
            )}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          {shown[0] && (
            <figure className="mt-12 w-44 shrink-0 sm:w-56 lg:mt-2 lg:w-60">
              <div className="motion-media overflow-hidden border border-current/30 bg-card p-2">
                <img src={shown[0].url} alt={shown[0].alt} className="aspect-[3/4] w-full object-cover" />
              </div>
              <figcaption className={`mt-2 font-mono text-xs ${t.muted}`}>{shown[0].alt}</figcaption>
            </figure>
          )}
        </div>
      </section>
    );
  }
  if (layout === "sheet") {
    const widths = ["w-[78%] sm:w-[46%]", "w-[52%] sm:w-[24%]", "w-[60%] sm:w-[32%]"];
    return (
      <section className={`overflow-hidden pt-14 pb-12 sm:pt-20 ${t.section}`}>
        <div className={`mx-auto max-w-6xl px-6 ${lines.length ? "lg:flex lg:gap-20" : ""}`}>
          <div className="min-w-0 lg:flex-[1.4]">
            {p.badge && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{p.badge}</p>}
            <h1 className="mt-3 text-5xl leading-none break-words sm:text-6xl">{p.heading}</h1>
            {p.subheading && <p className="site-heading mt-6 max-w-2xl text-2xl leading-snug font-light text-pretty sm:text-[min(var(--site-cap,99rem),2rem)]">{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          {lines.length > 0 && (
            <dl className="mt-10 border-t border-current/20 lg:mt-2 lg:flex-1">
              {lines.map((l, i) => (
                <div key={i} className="flex gap-6 border-b border-current/20 py-3.5">
                  <dt className={`w-28 shrink-0 text-sm ${t.muted}`}>{l.name}</dt>
                  <dd className="min-w-0 whitespace-pre-line break-words">{l.price}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {shown.length > 0 && (
          <div className="mt-12 flex gap-3 pl-6 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))]">
            {shown.map((img, i) => (
              <div key={i} className={`motion-media shrink-0 overflow-hidden rounded-[var(--radius)] ${widths[i % 3]}`}>
                <img src={img.url} alt={img.alt} className="h-56 w-full object-cover sm:h-80" />
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }
  // Photographique
  if (layout === "spotlight") {
    const [lit, ...dim] = shown;
    return (
      <section className="flex min-h-[85svh] items-center overflow-hidden bg-black px-6 pt-24 pb-16 text-white sm:pt-28">
        <div className="mx-auto grid w-full max-w-6xl gap-10 sm:grid-cols-[auto_1fr] sm:items-center lg:gap-16">
          <h1 className="site-heading text-5xl leading-none break-words sm:max-h-[70svh] sm:text-7xl sm:[writing-mode:vertical-rl] lg:text-8xl">{p.heading}</h1>
          <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-end">
            {lit && (
              <div className="ml-auto w-3/5 sm:ml-0 sm:w-auto lg:order-2">
                <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                  <img src={lit.url} alt={lit.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
                {dim.length > 0 && (
                  <div className="mt-4 hidden gap-3 sm:flex">
                    {dim.slice(0, 3).map((img, i) => (
                       
                      <img key={i} src={img.url} alt={img.alt} className="aspect-[3/4] w-16 object-cover opacity-55 sm:w-20" />
                    ))}
                  </div>
                )}
              </div>
            )}
            <div>
              {p.badge && <p className="text-xs font-semibold tracking-[0.3em] text-white/80 uppercase">{p.badge}</p>}
              {p.subheading && <p className="mt-4 max-w-md text-lg text-pretty text-white/85">{p.subheading}</p>}
              <Ctas p={p} />
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (layout === "horizon") {
    return (
      <section className={`py-10 sm:py-16 ${t.section}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {p.badge && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{p.badge}</p>}
          <h1 className="mt-4 text-[min(var(--site-cap,99rem),clamp(3.5rem,13vw,10rem))] leading-[0.95] break-words uppercase">{p.heading}</h1>
        </div>
        {shown[0] && <img src={shown[0].url} alt={shown[0].alt} className="mt-6 aspect-[2/1] w-full object-cover sm:mt-8 sm:aspect-[3/1] lg:aspect-[5/1]" />}
        <div className={`mx-auto mt-8 max-w-6xl gap-10 px-4 sm:px-6 ${lines.length ? "lg:flex lg:items-end lg:justify-between" : ""}`}>
          <div className="max-w-xl">
            {p.subheading && <p className={`text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
          </div>
          {lines.length > 0 && (
            <div className="mt-10 lg:mt-0">
              {p.boardTitle && <p className={`text-xs tracking-[0.25em] uppercase ${t.muted}`}>{p.boardTitle}</p>}
              <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-4 border-t border-current/30 pt-4">
                {lines.map((l, i) => (
                  <div key={i}>
                    <dt className={`text-xs tracking-[0.2em] uppercase ${t.muted}`}>{l.name}</dt>
                    <dd className="font-mono text-2xl tabular-nums sm:text-3xl">{l.price}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>
    );
  }
  if (layout === "diptych") {
    const pair = shown.slice(0, 2);
    const doors = [[p.primaryLabel, p.primaryHref, p.primaryStyle], [p.secondaryLabel, p.secondaryHref, p.secondaryStyle]] as const;
    const title = (
      <>
        <h1 className="text-[min(var(--site-cap,99rem),clamp(2.75rem,7vw,5.5rem))] leading-none tracking-wide text-balance break-words uppercase">{p.heading}</h1>
        {p.badge && <p className="site-heading mt-2 text-lg italic sm:text-xl">{p.badge}</p>}
        {p.subheading && <p className="mt-5 max-w-md text-pretty">{p.subheading}</p>}
      </>
    );
    if (!pair.length) {
      return (
        <section className={`px-6 py-20 text-center ${t.section}`}>
          <div className="mx-auto flex max-w-3xl flex-col items-center">{title}<Ctas p={p} onPrimary={p.tone === "primary"} center /></div>
        </section>
      );
    }
    return (
      <section className="bg-primary p-2 sm:p-3">
        <div className="relative text-white">
          <div className={`grid gap-2 sm:gap-3 ${pair.length === 2 ? "md:grid-cols-2" : ""}`}>
            {pair.map((img, i) => (
              <div key={i} className={`motion-media relative isolate flex items-end justify-center overflow-hidden px-4 ${i === 0 ? "min-h-[62svh] pt-64 sm:pt-72 md:pt-0" : "min-h-[44svh]"} pb-10 md:min-h-[88svh] md:pb-16`}>
                <img src={img.url} alt={img.alt} className="absolute inset-0 -z-20 size-full object-cover" />
                {/* Same 55% scrim floor as "overlay": white text stays >= 4.7:1 on any photo. */}
                <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
                {doors[i][0] && (
                  <a href={doors[i][1]} className={ctaClass(doors[i][2], "motion-cta border border-white/70 bg-black/40 px-6 py-3 text-sm font-semibold tracking-[0.3em] uppercase hover:bg-black/60")}>
                    {doors[i][0]}
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-24 text-center sm:pt-28">{title}</div>
        </div>
      </section>
    );
  }
  if (layout === "overlay" && shown[0]) {
    return (
      <section className="relative isolate flex min-h-[85svh] items-end overflow-hidden px-6 py-16 text-white sm:py-24">
        <img src={shown[0].url} alt={shown[0].alt} className="absolute inset-0 -z-20 size-full object-cover" />
        {/* Scrim: a 55% black floor everywhere keeps opaque white text >= 4.7:1 even on a pure-white photo (WCAG AA). */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-2xl">
            {p.badge && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">{p.badge}</p>}
            <h1 className="mt-4 text-[min(2.5rem,8.4vw)] text-balance sm:text-7xl">{p.heading}</h1>
            {p.subheading && <p className="mt-6 max-w-xl text-lg text-pretty text-white">{p.subheading}</p>}
            <div className={withAlign("mt-8 flex flex-wrap gap-3", p.ctaAlign)}>
              {p.primaryLabel && (
                <a href={p.primaryHref} className={ctaClass(p.primaryStyle, "motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85")}>
                  {p.primaryLabel}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              )}
              {p.secondaryLabel && (
                <a href={p.secondaryHref} className={ctaClass(p.secondaryStyle, "rounded-[var(--radius)] border border-white/40 px-6 py-3 font-medium hover:bg-white/10")}>
                  {p.secondaryLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
  switch (layout) {
    // Éditorial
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
                <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "crown":
      return wrap(
        <>
          <div className="mx-auto max-w-7xl px-6 pt-8">
            {badge}
            {h1("text-[min(var(--site-cap,99rem),clamp(4rem,17vw,13rem))] leading-[0.82]")}
          </div>
          <div className="mt-6">{pic(a, "h-52 sm:h-[26rem]")}</div>
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 lg:grid-cols-2">
            <div>
              {sub()}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {rows()}
          </div>
        </>,
        "",
      );
    case "inlay":
      return wrap(
        <div className="mx-auto max-w-7xl">
          {pic(a, "h-72 sm:h-[34rem]")}
          <div className="relative mx-4 -mt-16 grid gap-8 bg-background p-6 text-foreground sm:mx-10 sm:p-10 lg:mr-40 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div>
              {badge}
              {h1("mt-3 text-5xl leading-none sm:text-6xl")}
              {sub("mt-5")}
              <Ctas p={p} />
            </div>
            {rows("self-end")}
          </div>
        </div>,
        "px-0 pb-12",
      );
    case "folio": {
      const half = Math.ceil(lines.length / 2);
      const side = (from: number, to: number, cls: string) => (
        <dl className={`space-y-5 max-lg:text-center ${cls}`}>
          {lines.slice(from, to).map((l, i) => (
            <div key={i}>
              <dt className={`text-sm ${t.muted}`}>{l.name}</dt>
              <dd className="site-heading text-2xl whitespace-pre-line">{l.price}</dd>
            </div>
          ))}
        </dl>
      );
      return wrap(
        <div className="mx-auto max-w-6xl text-center">
          {/* Phone: photo, name, action, then the data; lg: data | photo | data, the name under them. */}
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_22rem_minmax(0,1fr)]">
            {side(0, half, "max-lg:order-3 lg:text-right")}
            {pic(a, "h-56 lg:h-[28rem]")}
            {side(half, lines.length, "max-lg:order-3 lg:text-left")}
            <div className="max-lg:order-2 lg:col-span-3">
              <div className="flex justify-center">{badge}</div>
              {h1("mt-2 text-5xl leading-none sm:text-7xl")}
              <div className="mt-5 flex justify-center">{sub()}</div>
              <Ctas p={p} onPrimary={p.tone === "primary"} center />
            </div>
          </div>
        </div>,
        "px-6 py-8 sm:py-12",
      );
    }
    case "aside":
      return wrap(
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            {pic(a, "h-64 sm:h-[30rem]")}
            <div>
              {badge}
              {h1("mt-2 text-5xl leading-[0.95] sm:text-6xl")}
              {sub("mt-5")}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
          </div>
          {cols("mt-6")}
        </div>,
        "px-4 py-4 sm:px-6 sm:py-6",
      );
    // Typographique
    case "concrete": {
      const max = lines.length;
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.35em] uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-7xl leading-[0.85] text-balance lowercase sm:text-9xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "stretch":
      return (
        <section className={`px-4 pt-24 pb-12 sm:px-6 sm:pt-28 ${t.section}`}>
          <div className="mx-auto max-w-7xl">
            {p.badge && <p className="text-sm tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-2 text-[min(var(--site-cap,99rem),clamp(4.5rem,min(21vw,30svh),17rem))] leading-[0.8] text-balance uppercase">{p.heading}</h1>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div>
                {p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                <Ctas p={p} onPrimary={p.tone === "primary"} />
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
              <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "title":
      return head(
        <div className="mx-auto max-w-6xl">
          {badge}
          {h1("mt-4 text-[min(2.5rem,9vw)] leading-[0.95] sm:text-8xl")}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-2 border-t border-current pt-5">
            {sub()}
            {p.primaryLabel && <div className="-mt-6"><Ctas p={p} onPrimary={p.tone === "primary"} /></div>}
          </div>
        </div>,
        "px-6 pt-16 pb-10 sm:pt-28",
      );
    case "clockline":
      return wrap(
        <div className="mx-auto max-w-7xl">
          {lines.length > 0 && (
            <dl className="flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] border-b border-current/30 pb-5">
              {lines.map((l, i) => (
                <div key={i}>
                  <dd className="site-heading text-3xl leading-none text-primary tabular-nums sm:text-7xl">{l.price}</dd>
                  <dt className={`mt-1 text-sm ${t.muted}`}>{l.name}</dt>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-stretch">
            <div className="flex flex-col justify-end">
              {badge}
              {h1("mt-2 text-6xl leading-none sm:text-8xl")}
              {sub("mt-5")}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {pic(a, "h-60 lg:h-full lg:min-h-[26rem]")}
          </div>
        </div>,
        "px-6 py-8",
      );
    case "bigprice": {
      const [first, ...rest] = lines;
      return wrap(
        <div className="grid lg:min-h-[84svh] lg:grid-cols-[minmax(0,1fr)_42vw]">
          <div className="flex flex-col justify-center px-6 py-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))]">
            {badge}
            {h1("mt-2 text-4xl leading-none sm:text-5xl")}
            {first && (
              <p className="mt-6">
                <span className="site-heading block text-7xl leading-none text-primary tabular-nums sm:text-9xl">{first.price}</span>
                <span className="mt-2 block">{first.name}</span>
              </p>
            )}
            {sub("mt-5")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
            {rest.length > 0 && (
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-current/30 pt-4">
                {rest.map((l, i) => (
                  <div key={i} className="flex gap-2">
                    <dt className={t.muted}>{l.name}</dt>
                    <dd className="font-medium tabular-nums">{l.price}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="order-first lg:order-none [&>div]:h-full">{pic(a, "h-48 sm:h-80 lg:h-full")}</div>
        </div>,
        "",
      );
    }
    // Photographique
    case "witness":
      return (
        <section className={`px-6 pt-10 pb-14 sm:pt-16 ${t.section}`}>
          <div className="mx-auto max-w-6xl">
            {p.badge && <p className="font-mono text-xs tracking-[0.2em] uppercase">{p.badge}</p>}
            <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <h1 className="text-5xl leading-[0.92] text-balance uppercase sm:text-7xl lg:text-8xl">{p.heading}</h1>
              <div>
                {p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
                <Ctas p={p} onPrimary={p.tone === "primary"} />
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
    case "band":
      return head(
        <>
          <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-4 px-6 py-10 sm:py-14 lg:grid-cols-2 lg:items-end">
            <div>
              {badge}
              {h1("mt-3 text-[min(2.4rem,8.4vw)] leading-none sm:text-5xl")}
            </div>
            <div>
              {sub()}
              {p.primaryLabel && <Ctas p={p} onPrimary={p.tone === "primary"} />}
            </div>
          </div>
          {pic(a, "h-44 sm:h-64")}
        </>,
        "",
      );
    case "tower":
      return wrap(
        <div className={a ? "lg:grid lg:min-h-[86svh] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "mx-auto max-w-4xl"}>
          {pic(a, "h-60 sm:h-80 lg:h-full")}
          <div className="flex flex-col justify-end px-6 py-10 lg:px-16 lg:py-16">
            {badge}
            {h1("mt-4 text-6xl leading-[0.9] sm:text-8xl")}
            {sub("mt-6")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
            {numbers("mt-12 flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] border-t border-current/30 pt-6")}
          </div>
        </div>,
        "",
      );
    case "trio":
      return wrap(
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-[5fr_3fr_4fr] items-end gap-3 sm:gap-5">
            {pic(a, "h-44 sm:h-96")}
            {pic(b, "h-28 sm:h-60")}
            {pic(c, "h-36 sm:h-80")}
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]">
            <div>
              {badge}
              {h1("mt-2 text-5xl leading-none sm:text-6xl")}
            </div>
            <div>
              {sub()}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {rows("self-start text-sm")}
          </div>
        </div>,
        "px-6 py-8 sm:py-10",
      );
    case "skyline":
      return wrap(
        <>
          {pic(a, "h-60 sm:h-[30rem]")}
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-4">
            <div className="lg:col-span-2">
              {badge}
              {h1("mt-3 text-5xl leading-[0.95] sm:text-7xl")}
            </div>
            <div>
              {sub()}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {rows("self-start text-sm")}
          </div>
        </>,
        "",
      );
    case "mirror":
      return wrap(
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          {pic(a, "h-64 sm:h-96 lg:aspect-square lg:h-auto")}
          <div className="px-6 pb-12 text-right lg:pr-[max(1.5rem,calc((100vw-72rem)/2))]">
            <div className="flex justify-end">{badge}</div>
            {h1("mt-3 text-7xl leading-[0.9] sm:text-9xl")}
            <div className="mt-6 flex justify-end">{sub()}</div>
            <div className="flex justify-end"><Ctas p={p} onPrimary={p.tone === "primary"} /></div>
            <div className="mt-8 text-left">{rows()}</div>
          </div>
        </div>,
        "",
      );
    case "facade":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)] lg:items-stretch">
          {pic(a, "h-56 lg:h-[36rem]")}
          <div className="flex flex-col items-start justify-center lg:px-8">
            {badge}
            {h1("mt-3 text-5xl leading-none sm:text-7xl")}
            {sub("mt-5")}
            <Ctas p={p} onPrimary={p.tone === "primary"} />
            {rows("mt-8 w-full")}
          </div>
          <div className="max-lg:hidden lg:self-end">{pic(b, "h-[20rem]")}</div>
        </div>,
        "px-6 py-8",
      );
    default:
      return null;
  }
}
