import type { JSX, ReactNode } from "react";
import { Ctas } from "./HeroParts";
import type { TONES } from "./tones";
import type { HeroLayout, ShowcaseHeroProps } from "./ShowcaseHero";

// 2026-11-30 rework. Type, grid, surfaces, real photographs and `board` data only (uxplanet-style-architect §1a): no drawing.
// Page headers (inner pages, `data-header="plain"` makes an overlay Navbar above them solid):
//   title = one big line of type | facts = heading beside a ruled `board` table | band = type, then a short photo strip
// Openings, one site each; the comment names the grid:
//   tower: photo full height left, bottom-aligned copy | crown: name across, photo band, board columns | triple: data | copy | photo
//   quarter: 2x2, copy and photo on opposite corners | gutter: narrow copy, small photo low right | inlay: wide photo, solid panel
//   trio: three photos of unequal height, copy under | skyline: panorama, copy in 3 of 4 columns | mirror: square photo bleeding left
//   stackline: board as full-width rows | folio: centred photo between two data columns | bandsplit: brand band, photo 2/3 + list
//   ledgerside: photo bleeding left half, 2x2 numbers | window: large square, copy on the diagonal | clockline: hours as numerals on top
//   panelright: photo 3/5, brand panel 2/5 | block: brand field, inset photo | tray: 2x2 cells | facade: photo | copy | photo
//   aside: wide photo left, copy right, data row under | gaugeline: data row, panorama | sheetorder: order rows, two stacked photos | bigprice: one giant price, photo bleeding right

type Img = { url: string; alt: string };
type Tone = (typeof TONES)[keyof typeof TONES];

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
export function heroGeometry(layout: HeroLayout, p: ShowcaseHeroProps, shown: Img[], t: Tone): JSX.Element | null {
  const lines = (p.board ?? []).filter((l) => l.name);
  const [a, b, c] = shown;
  const pic = (img: Img | undefined, cls: string) =>
    img && (
      <div className="motion-media min-w-0 overflow-hidden bg-muted">
        <img src={img.url} alt={img.alt} className={`w-full object-cover ${cls}`} />
      </div>
    );
  const badge = p.badge && <p className={`text-sm font-medium ${p.tone === "default" ? "text-primary" : ""}`}>{p.badge}</p>;
  const sub = (cls = "") => p.subheading && <p className={`max-w-prose text-lg text-pretty ${t.muted} ${cls}`}>{p.subheading}</p>;
  const h1 = (cls: string) => <h1 className={`min-w-0 text-balance break-words ${cls}`}>{p.heading}</h1>;
  const rows = (cls = "") =>
    lines.length > 0 && (
      <dl className={`divide-y divide-current/20 border-y border-current/20 ${cls}`}>
        {lines.map((l, i) => (
          <div key={i} className="flex items-baseline justify-between gap-6 py-2.5">
            <dt className="min-w-0">{l.name}</dt>
            <dd className="max-w-[60%] shrink-0 text-right font-medium whitespace-pre-line tabular-nums">{l.price}</dd>
          </div>
        ))}
      </dl>
    );
  const cols = (cls = "") =>
    lines.length > 0 && (
      <dl className={`grid gap-x-8 gap-y-4 sm:grid-cols-3 ${cls}`}>
        {lines.map((l, i) => (
          <div key={i} className="border-t border-current/30 pt-3">
            <dt className={`text-sm ${t.muted}`}>{l.name}</dt>
            <dd className="site-heading text-2xl whitespace-pre-line tabular-nums">{l.price}</dd>
          </div>
        ))}
      </dl>
    );
  const numbers = (cls = "") =>
    lines.length > 0 && (
      <dl className={cls}>
        {lines.map((l, i) => (
          <div key={i}>
            <dd className="site-heading text-4xl leading-none tabular-nums sm:text-5xl">{l.price}</dd>
            <dt className={`mt-2 text-sm ${t.muted}`}>{l.name}</dt>
          </div>
        ))}
      </dl>
    );
  const wrap = (inner: ReactNode, cls = "px-6 py-12 sm:py-20") => <section className={`${cls} ${t.section}`}>{inner}</section>;
  const head = (inner: ReactNode, cls: string) => <section data-header="plain" className={`${cls} ${t.section}`}>{inner}</section>;
  switch (layout) {
    case "title":
      return head(
        <div className="mx-auto max-w-6xl">
          {badge}
          {h1("mt-4 text-[min(2.5rem,9vw)] leading-[0.95] sm:text-8xl")}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-2 border-t border-current pt-5">
            {sub()}
            {p.primaryLabel && <div className="-mt-6"><Ctas p={p} /></div>}
          </div>
        </div>,
        "px-6 pt-16 pb-10 sm:pt-28",
      );
    case "facts":
      return head(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
          <div>
            {badge}
            {h1("mt-3 text-[min(2.4rem,8.4vw)] leading-none sm:text-6xl")}
            {sub("mt-5")}
            {p.primaryLabel && <Ctas p={p} />}
          </div>
          {rows("text-sm sm:text-base")}
        </div>,
        "border-b border-current/20 px-6 py-12 sm:py-16",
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
              {p.primaryLabel && <Ctas p={p} />}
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
            <Ctas p={p} />
            {numbers("mt-12 flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] border-t border-current/30 pt-6")}
          </div>
        </div>,
        "",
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
              <Ctas p={p} />
            </div>
            {rows()}
          </div>
        </>,
        "",
      );
    case "triple":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)] lg:gap-12">
          <div className="order-3 self-end lg:order-1">{numbers("flex flex-wrap gap-x-4 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%] lg:flex-col lg:flex-nowrap lg:[&>*]:flex-none")}</div>
          <div className="order-1 lg:order-2 lg:border-x lg:border-current/25 lg:px-10">
            {badge}
            {h1("mt-3 text-5xl leading-[0.98] sm:text-6xl")}
            {sub("mt-6")}
            <Ctas p={p} />
          </div>
          <div className="order-2 lg:order-3">{pic(a, "h-56 lg:h-[32rem]")}</div>
        </div>,
      );
    case "quarter":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2 lg:grid-rows-2">
          <div className="lg:pr-10">
            {badge}
            {h1("mt-3 text-6xl leading-[0.92] sm:text-7xl")}
          </div>
          <div className="lg:row-span-2">{pic(a, "h-64 lg:h-full lg:min-h-[34rem]")}</div>
          <div className="self-end lg:pr-10">
            {sub()}
            <Ctas p={p} />
            {rows("mt-8")}
          </div>
        </div>,
        "px-6 py-10 sm:py-14",
      );
    case "gutter":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {badge}
            {h1("mt-4 text-5xl leading-none sm:text-6xl")}
            {sub("mt-6 max-w-[38ch]")}
            <Ctas p={p} />
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-40">
            {pic(a, "aspect-[4/5]")}
            {p.note && <p className={`mt-3 font-mono text-xs whitespace-pre-line ${t.muted}`}>{p.note}</p>}
          </div>
          <div className="lg:col-span-12">{cols()}</div>
        </div>,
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
              <Ctas p={p} />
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
              <Ctas p={p} />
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
            <div className="flex justify-end"><Ctas p={p} /></div>
            <div className="mt-8 text-left">{rows()}</div>
          </div>
        </div>,
        "",
      );
    case "stackline":
      return wrap(
        <div className="mx-auto max-w-6xl">
          <div className="grid items-end gap-8 sm:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="sm:order-2">
              {badge}
              {h1("mt-2 text-6xl leading-[0.9] sm:text-8xl")}
              {sub("mt-5")}
              <Ctas p={p} />
            </div>
            {pic(a, "h-48 sm:h-64")}
          </div>
          {lines.length > 0 && (
            <dl className="mt-10 border-t-2 border-current">
              {lines.map((l, i) => (
                <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-8 border-b-2 border-current py-3">
                  <dt className="site-heading text-2xl sm:text-4xl">{l.name}</dt>
                  <dd className="text-lg tabular-nums sm:text-2xl">{l.price}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>,
        "px-6 py-10 sm:py-14",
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
              <Ctas p={p} center />
            </div>
          </div>
        </div>,
        "px-6 py-8 sm:py-12",
      );
    }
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
              <div className="-mt-6 max-lg:order-first max-lg:mt-[-2rem]"><Ctas p={p} /></div>
            </div>
          </div>
        </>,
        "",
      );
    case "ledgerside":
      return wrap(
        <div className="grid lg:min-h-[84svh] lg:grid-cols-2">
          {pic(a, "h-64 sm:h-96 lg:h-full")}
          <div className="flex flex-col justify-between gap-10 px-6 py-10 lg:px-14">
            <div>
              {badge}
              {h1("mt-3 text-5xl leading-none sm:text-7xl")}
              {sub("mt-5")}
              <Ctas p={p} />
            </div>
            {numbers("grid gap-px bg-border min-[26rem]:grid-cols-2 [&>div]:bg-background [&>div]:py-5 [&>div]:pr-4 min-[26rem]:[&>div:nth-child(even)]:pl-5")}
          </div>
        </div>,
        "",
      );
    case "window":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {badge}
            {h1("mt-3 text-5xl leading-[0.95] lg:text-6xl")}
          </div>
          {pic(a, "h-60 sm:h-[30rem] lg:aspect-square lg:h-auto")}
          <div className="self-end">
            {p.note && <p className="site-heading text-xl italic">{p.note}</p>}
            {sub("mt-3 text-base")}
            <Ctas p={p} />
          </div>
        </div>,
        "px-6 py-10 sm:py-14",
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
              <Ctas p={p} />
            </div>
            {pic(a, "h-60 lg:h-full lg:min-h-[26rem]")}
          </div>
        </div>,
        "px-6 py-8",
      );
    case "panelright":
      return wrap(
        <div className="grid lg:min-h-[86svh] lg:grid-cols-5">
          <div className="lg:col-span-3 [&>div]:h-full">{pic(a, "h-64 sm:h-96 lg:h-full")}</div>
          <div className="flex flex-col justify-center bg-primary px-6 py-12 text-primary-foreground lg:col-span-2 lg:px-12">
            {p.badge && <p className="text-sm">{p.badge}</p>}
            {h1("mt-4 text-6xl leading-none sm:text-7xl")}
            {p.subheading && <p className="mt-5 max-w-prose text-lg text-pretty">{p.subheading}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {p.primaryLabel && <a href={p.primaryHref} className="motion-cta bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/90">{p.primaryLabel}</a>}
              {p.secondaryLabel && <a href={p.secondaryHref} className="border border-current px-6 py-3 font-medium">{p.secondaryLabel}</a>}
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
                <div className="mt-6 flex flex-wrap gap-3">
                  {p.primaryLabel && <a href={p.primaryHref} className="motion-cta bg-primary-foreground px-6 py-3 font-medium text-primary hover:bg-primary-foreground/90">{p.primaryLabel}</a>}
                  {p.secondaryLabel && <a href={p.secondaryHref} className="border border-current px-6 py-3 font-medium">{p.secondaryLabel}</a>}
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
    case "tray":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-3 lg:grid-cols-2">
          <div className="flex flex-col justify-center bg-muted p-6 sm:p-12">
            {badge}
            {h1("mt-2 text-5xl leading-[0.95] sm:text-7xl")}
          </div>
          {pic(a, "h-60 lg:h-full lg:min-h-[20rem]")}
          <div className="bg-foreground p-6 text-background max-lg:order-last sm:p-12">
            {p.note && <p className="site-heading text-2xl whitespace-pre-line">{p.note}</p>}
            {rows("mt-5")}
          </div>
          <div className="flex flex-col justify-center border-2 border-foreground p-6 sm:p-12">
            {sub()}
            <Ctas p={p} />
          </div>
        </div>,
        "p-3 sm:p-6",
      );
    case "facade":
      return wrap(
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)] lg:items-stretch">
          {pic(a, "h-56 lg:h-[36rem]")}
          <div className="flex flex-col items-start justify-center lg:px-8">
            {badge}
            {h1("mt-3 text-5xl leading-none sm:text-7xl")}
            {sub("mt-5")}
            <Ctas p={p} />
            {rows("mt-8 w-full")}
          </div>
          <div className="max-lg:hidden lg:self-end">{pic(b, "h-[20rem]")}</div>
        </div>,
        "px-6 py-8",
      );
    case "gaugeline":
      return wrap(
        <>
          <div className="mx-auto max-w-7xl px-6 pt-10">
            <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <div>
                {badge}
                {h1("mt-2 text-5xl leading-none sm:text-7xl")}
              </div>
              <div>
                {sub()}
                <Ctas p={p} />
              </div>
            </div>
            {lines.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 border-t border-current/30 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
                {lines.map((l, i) => (
                  <div key={i} className="border-current/30 py-4 pr-4 sm:not-first:border-l sm:not-first:pl-5">
                    <dt className={`text-sm ${t.muted}`}>{l.name}</dt>
                    <dd className="site-heading text-2xl tabular-nums">{l.price}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {pic(a, "h-56 sm:h-80")}
          {p.note && <p className={`mx-auto max-w-7xl px-6 py-3 font-mono text-xs ${t.muted}`}>{p.note}</p>}
        </>,
        "",
      );
    case "sheetorder":
      return wrap(
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="border-2 border-current bg-card p-5 text-card-foreground sm:p-8">
            {badge}
            {h1("mt-2 text-5xl leading-none sm:text-6xl")}
            {p.subheading && <p className="mt-4 max-w-prose text-pretty text-muted-foreground">{p.subheading}</p>}
            {rows("mt-6")}
            <Ctas p={p} />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {pic(a, "h-40 lg:h-72")}
            {pic(b, "h-40 lg:h-56")}
          </div>
        </div>,
        "px-6 py-8 sm:py-12",
      );
    case "aside":
      return wrap(
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            {pic(a, "h-64 sm:h-[30rem]")}
            <div>
              {badge}
              {h1("mt-2 text-5xl leading-[0.95] sm:text-6xl")}
              {sub("mt-5")}
              <Ctas p={p} />
            </div>
          </div>
          {cols("mt-6")}
        </div>,
        "px-4 py-4 sm:px-6 sm:py-6",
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
            <Ctas p={p} />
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
    default:
      return null;
  }
}
