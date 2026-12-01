import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { FIELDS } from "@/components/puck-blocks/surfaces/affiches";
import { PhotoCorners } from "@/components/puck-blocks/surfaces/album";
import { GOUGE, Fish } from "@/components/puck-blocks/surfaces/criee";
import { STEP_WEDGE } from "@/components/puck-blocks/surfaces/pose";
import { OVERPRINT } from "@/components/puck-blocks/surfaces/zine";
import { type FooterContext } from "./context";

// Footer layouts: Imprimé / Gravure, Papier / Collage, Rétro / Vintage.
// overprint = Risograph: brand overprinted in two inks off-register, facts as stamped rows on the riso paper.
// cyanotype  = Cyanotype: the exposure strip as a band, brand in italics on the Prussian field, facts as a pinned print list.
// relief     = Linocut: a carved black block with a fish cut out, brand in paper white, facts as gouged rows.
// platform   = Plakatstil: a departures board (black, mono) under a poster-colour stripe, brand in huge caps.
// margin    = Conceptual Sketch: brand in a dashed margin column, facts as pencil annotations.
// poster    = Mixed Media: brand on a torn pasted strip, facts as photocopied tickets on a grained wall.
// endpaper = Scrapbook: marbled endpaper band, facts typed on labels mounted with photo corners.
// postcard  = Kitsch: back of a postcard, message left, perforated stamp + ruled address lines right.
// lace      = Shabby Chic: scalloped top edge, dotted lace band, facts in two dotted columns.
// chart     = Nautical: rope rule, compass rose, `note` as coordinates, facts as a tide table.
// gauge     = Steampunk: riveted brass plate with a ticked dial, facts engraved with diamond bullets.

const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";
const ROPE = "h-2 bg-[repeating-linear-gradient(60deg,var(--primary-foreground)_0_4px,transparent_4px_8px)] opacity-60";
const RIVETS = ["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"];
// Marbled endpaper: overlapping soft ellipses in the muted / primary / ring tokens.
const MARBLE = "h-12 bg-[radial-gradient(ellipse_40px_10px_at_20%_40%,color-mix(in_oklab,var(--primary)_35%,transparent),transparent),radial-gradient(ellipse_60px_14px_at_70%_60%,color-mix(in_oklab,var(--ring)_30%,transparent),transparent),radial-gradient(ellipse_30px_8px_at_45%_20%,color-mix(in_oklab,var(--primary)_25%,transparent),transparent)] bg-muted bg-[length:140px_48px]";

export function footerPrint(variant: FooterVariant, { brand, note, address, facts, tail, mail, text }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Imprimé / Gravure
    case "overprint":
      return (
        <footer className="border-t-4 border-dashed border-primary bg-card px-6 py-16 text-card-foreground">
          <div className="mx-auto max-w-6xl">
            <p className={`site-heading text-5xl break-words text-primary uppercase sm:text-7xl ${OVERPRINT}`}>{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-3 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className={`flex justify-between gap-4 border-2 border-ring px-4 py-2 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                    <dt className="font-semibold uppercase">{f.label}</dt>
                    <dd className="text-right whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    case "cyanotype":
      return (
        <footer className="bg-card text-card-foreground">
          <div aria-hidden className="grid h-6 grid-cols-6">
            {STEP_WEDGE.map((s, k) => <span key={k} className={s} />)}
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl italic sm:text-6xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl text-muted-foreground">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="flex justify-between gap-4 border-b border-border pb-2">
                    <dt className="text-sm tracking-[0.15em] uppercase">{f.label}</dt>
                    <dd className="text-right whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    case "relief":
      return (
        <footer className="relative overflow-hidden bg-foreground px-6 py-16 text-background">
          <div aria-hidden data-ornament="" className={`absolute inset-0 opacity-15 ${GOUGE}`} />
          <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <Fish shape="long" className="h-20 w-28" />
              <p className="site-heading mt-3 text-5xl sm:text-6xl">{brand}</p>
              {note && <p className="mt-3 max-w-md opacity-90">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            </div>
            <div>
              {facts.length > 0 && (
                <dl className="divide-y-2 divide-dashed divide-background/40 border-y-2 border-background">
                  {facts.map((f, i) => (
                    <div key={i} className="flex justify-between gap-4 py-2.5">
                      <dt className="font-bold uppercase">{f.label}</dt>
                      <dd className="text-right whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail("opacity-85")}
            </div>
          </div>
        </footer>
      );
    case "platform":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden className="grid h-4 grid-cols-4">
            {FIELDS.map((f) => <span key={f} className={f} />)}
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl leading-none uppercase sm:text-7xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 border-[3px] border-foreground bg-foreground font-mono text-sm text-background">
                {facts.map((f, i) => (
                  <div key={i} className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-4 border-b border-background/25 px-4 py-2 last:border-0">
                    <dt className="font-bold uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    // Papier / Collage
    case "margin":
      return (
        <footer className="bg-background px-6 py-14 text-foreground">
          <div className="mx-auto grid max-w-6xl border-t border-current/30 sm:grid-cols-[11rem_1fr]">
            <p className="site-heading pt-6 text-xl text-primary sm:border-r sm:border-dashed sm:border-primary/60 sm:pr-6">{brand}</p>
            <div className="pt-6 sm:pl-8">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <ul className="mt-4 space-y-1">
                  {facts.map((f, i) => (
                    <li key={i} className="site-heading"><span aria-hidden className="text-primary">— </span>{f.label} : <span className="whitespace-pre-line">{f.value}</span></li>
                  ))}
                </ul>
              )}
              {note && <p className="mt-4 text-muted-foreground italic">{note}</p>}
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                {mail}
                <p>{text}</p>
              </div>
            </div>
          </div>
        </footer>
      );
    case "poster":
      return (
        <footer className="site-grain overflow-hidden bg-background px-6 pt-16 pb-10 text-foreground">
          <div className="mx-auto max-w-6xl">
            {/* Decorative: the brand is already announced by the navbar. */}
            <p aria-hidden data-ornament="shape" className={`site-heading inline-block -rotate-1 bg-primary px-4 pt-2 text-[min(var(--site-cap,99rem),clamp(3rem,12vw,8rem))] leading-none text-primary-foreground uppercase ${TORN}`}>{brand}</p>
            {facts.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-3">
                {facts.map((f, i) => (
                  <li key={i} className={`bg-card px-3 py-2 font-mono text-sm text-card-foreground ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
                    <span className="uppercase">{f.label}</span> <span className="whitespace-pre-line text-muted-foreground">{f.value}</span>
                  </li>
                ))}
              </ul>
            )}
            {note && <p className="site-heading mt-8 text-2xl uppercase">{note}</p>}
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-t border-current/20 pt-4 text-sm text-muted-foreground">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "endpaper":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden data-ornament="" className={MARBLE} />
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="site-heading text-4xl">{brand}</p>
              {note && <p className="mt-3 text-muted-foreground">{note}</p>}
              {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="grid gap-6 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="relative bg-card px-4 py-3 text-card-foreground">
                    <PhotoCorners className="text-foreground/60" />
                    <dt className="font-mono text-xs tracking-[0.2em] text-primary uppercase">{f.label}</dt>
                    <dd className="site-heading mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-1 border-t border-dashed border-border px-6 py-5 text-sm text-muted-foreground">
            {mail}
            <p>{text}</p>
          </div>
        </footer>
      );
    // Rétro / Vintage
    case "receipt":
      // Till receipt: mono, dashed rules, dotted leaders between label and value.
      return (
        <footer className="bg-muted px-6 py-14 text-foreground">
          <div className="mx-auto max-w-md bg-card px-6 py-8 font-mono text-sm text-card-foreground shadow-[6px_6px_0_var(--foreground)]">
            {brand && <p className="site-heading text-center text-3xl">{brand}</p>}
            {address && <p className="mt-2 whitespace-pre-line text-center text-xs uppercase">{address}</p>}
            <div className="my-5 border-t-2 border-dashed border-current/40" />
            <ul className="space-y-2">
              {facts.map((f, i) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span className="shrink-0 uppercase">{f.label}</span>
                  <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-current/40" />
                  <span className="text-right tabular-nums">{f.value}</span>
                </li>
              ))}
            </ul>
            <div className="my-5 border-t-2 border-dashed border-current/40" />
            {note && <p className="text-center uppercase">{note}</p>}
            {mail && <p className="mt-2 text-center break-all">{mail}</p>}
            <p className="mt-4 text-center text-xs opacity-80">{text}</p>
          </div>
        </footer>
      );
    case "brand":
      // South West: the brand burnt as a round branding-iron mark, facts on hard ruled rows.
      return (
        <footer className="bg-muted px-6 py-14 text-foreground">
          <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[auto_1fr]">
            {brand && (
              <p className="site-heading mx-auto grid size-40 place-items-center rounded-full border-[6px] border-double border-primary p-4 text-center text-2xl leading-none text-primary uppercase">
                {brand}
              </p>
            )}
            <div className="min-w-0">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-5 border-t-4 border-foreground">
                  {facts.map((f, i) => (
                    <div key={i} className="flex flex-wrap justify-between gap-x-6 border-b border-foreground/30 py-2">
                      <dt className="font-mono text-xs uppercase">{f.label}</dt>
                      <dd className="text-sm whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {note && <p className="mt-5 font-mono text-sm uppercase">{note}</p>}
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                {mail}
                <p>{text}</p>
              </div>
            </div>
          </div>
        </footer>
      );
    case "bill":
      // Victorian playbill: one centred column, lines in alternating sizes, ornament rules.
      return (
        <footer className="bg-card px-6 py-16 text-center text-card-foreground">
          <div className="mx-auto max-w-xl">
            <p aria-hidden className="text-primary">✦ ✦ ✦</p>
            {brand && <p className="site-heading mt-4 text-4xl uppercase sm:text-5xl">{brand}</p>}
            {address && <p className="site-heading mt-3 text-lg whitespace-pre-line italic">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-6 border-y border-double border-current py-4">
                {facts.map((f, i) => (
                  <div key={i} className={i % 2 ? "site-heading text-lg italic" : "text-sm tracking-[0.25em] uppercase"}>
                    <dt className="inline">{f.label}</dt> <dd className="inline whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading mt-5 text-xl">{note}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "postcard":
      return (
        <footer className="bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto grid max-w-5xl gap-8 rounded-[var(--radius)] border border-border p-6 sm:p-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
            <div className="md:pr-8">
              {note && <p className="site-heading text-2xl text-balance">{note}</p>}
              <div className="mt-6 space-y-1 text-sm text-muted-foreground">
                {mail && <p>{mail}</p>}
                <p>{text}</p>
              </div>
            </div>
            <div className="md:pl-8">
              <p className="site-perforated site-heading ml-auto grid aspect-[4/5] w-24 place-items-center bg-primary p-3 text-center text-lg leading-tight text-primary-foreground">{brand}</p>
              {address && (
                <div className="mt-4">
                  {address.split("\n").map((l, i) => <p key={i} className="border-b border-dotted border-current/40 py-1">{l}</p>)}
                </div>
              )}
              {facts.length > 0 && (
                <dl className="mt-4 space-y-1 text-sm">
                  {facts.map((f, i) => (
                    <div key={i} className="flex flex-wrap justify-between gap-x-4"><dt className="font-bold">{f.label}</dt><dd className="whitespace-pre-line text-muted-foreground">{f.value}</dd></div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </footer>
      );
    case "lace":
      return (
        <footer className="relative bg-muted px-6 pt-16 pb-12 text-center text-foreground">
          {/* Scalloped top edge: page-coloured half circles bite into the band. */}
          <span aria-hidden className="absolute inset-x-0 top-0 h-3 bg-[radial-gradient(circle_at_10px_0,var(--background)_9px,transparent_9.5px)] bg-[length:20px_12px]" />
          <p className="site-heading text-4xl">{brand}</p>
          <span aria-hidden className="mx-auto mt-4 block h-3 w-40 bg-[radial-gradient(circle,var(--primary)_1.5px,transparent_2px)] bg-[length:10px_10px] opacity-60" />
          {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
          {facts.length > 0 && (
            <dl className="mx-auto mt-6 grid max-w-xl gap-x-10 gap-y-1 text-left sm:grid-cols-2">
              {facts.map((f, i) => (
                <div key={i} className="flex items-baseline justify-between gap-4 border-b border-dotted border-current/40 py-1">
                  <dt className="italic">{f.label}</dt><dd className="whitespace-pre-line tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {note && <p className="site-heading mt-6 text-xl italic">{note}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
            {mail}
            <p>{text}</p>
          </div>
        </footer>
      );
    case "chart":
      return (
        <footer className="bg-primary text-primary-foreground">
          <div aria-hidden data-ornament="" className={ROPE} />
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[auto_1fr_1fr] lg:items-start">
            <svg aria-hidden viewBox="0 0 64 64" data-ornament="" className="size-16 lg:size-20">
              <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1" opacity=".6" />
              <path d="M32 2 37 32 32 62 27 32Z" fill="currentColor" />
              <path d="M2 32 32 27 62 32 32 37Z" fill="currentColor" opacity=".5" />
            </svg>
            <div>
              <p className="site-heading text-3xl tracking-[0.15em] uppercase">{brand}</p>
              {note && <p className="mt-2 font-mono text-sm tabular-nums opacity-80">{note}</p>}
              {address && <p className="mt-4 whitespace-pre-line text-sm">{address}</p>}
            </div>
            {facts.length > 0 && (
              <table className="w-full font-mono text-sm">
                <tbody>
                  {facts.map((f, i) => (
                    <tr key={i} className="border-b border-current/30 align-baseline">
                      <th scope="row" className="py-2 pr-4 text-left font-normal uppercase opacity-80">{f.label}</th>
                      <td className="py-2 text-right whitespace-pre-line tabular-nums">{f.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-1 border-t border-current/30 px-6 py-4 text-xs opacity-90">
            {mail}
            <p>{text}</p>
          </div>
        </footer>
      );
    case "gauge":
      return (
        <footer className="bg-background px-6 py-14 text-foreground">
          <div className="relative mx-auto grid max-w-4xl gap-8 rounded-[var(--radius)] border-4 border-double border-primary bg-card p-8 text-card-foreground sm:grid-cols-[auto_1fr] sm:items-center sm:p-10">
            {RIVETS.map((r) => <span key={r} aria-hidden className={`absolute ${r} size-2.5 rounded-full bg-primary`} />)}
            <div aria-hidden className="mx-auto grid size-28 place-items-center rounded-full border-2 border-primary bg-[repeating-conic-gradient(from_-120deg,var(--primary)_0_1.5deg,transparent_1.5deg_15deg)] [mask:radial-gradient(circle,transparent_55%,#000_56%)] sm:mx-0" />
            <div className="min-w-0">
              <p className="site-heading text-3xl tracking-[0.12em] uppercase">{brand}</p>
              {note && <p className="mt-1 text-xs tracking-[0.25em] uppercase text-primary">{note}</p>}
              {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-4 space-y-1 text-sm">
                  {facts.map((f, i) => (
                    <div key={i} className="flex flex-wrap gap-x-3">
                      <dt className="uppercase tracking-wider"><span aria-hidden className="text-primary">◆ </span>{f.label}</dt>
                      <dd className="whitespace-pre-line text-muted-foreground">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 border-t border-primary/40 pt-3 text-xs text-muted-foreground">
                {mail}
                <p>{text}</p>
              </div>
            </div>
          </div>
        </footer>
      );
    default:
      return null;
  }
}
