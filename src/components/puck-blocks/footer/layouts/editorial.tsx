import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { type FooterContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// Footer layouts: Éditorial, Typographique, Photographique.
// exlibris  = Light Academia: library catalogue card, ruled lines, red margin, punched hole.
// imprint   = Editorial Interface: the paper's imprint box — « Ours » rule, brand as the masthead, facts in two narrow columns.
// letterfoot = address block left, note right, brand between rules
// poem      = Concrete Poetry: the brand's words stacked and justified across the measure, facts flowing as one sentence.
// colossal  = Exaggerated Type: the brand set across the whole width in the condensed face, facts in a ruled line under it.
// ladder    = Type Specimen: the brand on a three-step size ladder with corps labels, facts as specimen caption rows.
// hoursled = facts first, huge
// addressled = the address huge
// spinefoot = brand set vertically left
// statement = the house line huge
// lowright = giant brand low right
// credits   = Documentary Photography: the closing credits of a photo report — brand in condensed caps, facts as « role — name »
//             credit lines, the note as the photographer's caption.
// scanbed   = Scanography: brand set small on the black bed, facts as a scan index (« plan n », label, value) with long rules.
// nightlog  = Direct Flash Editorial: a night log — facts as time-stamped rows in mono on the night field, brand in heavy caps.
// photoband = photo strip, one line under it

export function footerEditorial(variant: FooterVariant, { brand, address, facts, note, text, mail, tail, addr, b, legal, p }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Éditorial
    case "colophon":
      // A book's last page: one narrow column, hairline, small caps, lots of air.
      return (
        <footer className="bg-background px-6 pt-24 pb-12 text-center text-foreground">
          <div className="mx-auto max-w-xs">
            <span aria-hidden className="mx-auto block h-px w-12 bg-foreground/40" />
            {brand && <p className="site-heading mt-8 text-xl tracking-wide">{brand}</p>}
            {address && <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-6 space-y-1 text-sm">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading mt-8 text-sm italic text-muted-foreground">{note}</p>}
            <p className="mt-10 text-xs uppercase tracking-[0.2em] text-muted-foreground">{text}</p>
            {mail && <p className="mt-2 text-sm">{mail}</p>}
          </div>
        </footer>
      );
    case "exlibris":
      return (
        <footer className="bg-muted px-6 py-16 text-foreground">
          <div data-ornament="shape" className="relative mx-auto max-w-2xl border border-current/30 bg-card pt-6 pb-12 pl-14 pr-6 text-card-foreground bg-[repeating-linear-gradient(transparent_0_1.75rem,color-mix(in_oklab,var(--primary)_25%,transparent)_1.75rem_calc(1.75rem+1px))] sm:pl-20">
            <span aria-hidden className="absolute inset-y-0 left-10 w-px bg-primary sm:left-14" />
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 leading-7">
              <p className="site-heading text-2xl italic">{brand}</p>
              <p className="text-xs tracking-[0.25em] uppercase text-muted-foreground">Ex-libris</p>
            </div>
            {address && <p className="whitespace-pre-line leading-7">{address}</p>}
            {facts.length > 0 && (
              <dl className="leading-7">
                {facts.map((f, i) => (
                  <div key={i} className="flex flex-wrap justify-between gap-x-6">
                    <dt className="text-xs tracking-[0.2em] uppercase leading-7">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading italic leading-7">{note}</p>}
            {mail && <p className="font-mono text-sm leading-7">{mail}</p>}
            <p className="text-xs leading-7 text-muted-foreground">{text}</p>
            <span aria-hidden data-ornament="" className="absolute bottom-3 left-1/2 size-4 -translate-x-1/2 rounded-full border border-current/30 bg-muted" />
          </div>
        </footer>
      );
    case "imprint":
      return (
        <footer className="bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto max-w-6xl border-t-4 border-double border-foreground pt-6">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <div>
                <p className="text-xs tracking-[0.25em] uppercase">L&apos;ours</p>
                <p className="site-heading mt-2 text-5xl leading-none">{brand}</p>
                {note && <p className="mt-3 max-w-sm text-sm text-muted-foreground italic">{note}</p>}
                {address && <p className="mt-4 text-sm whitespace-pre-line">{address}</p>}
              </div>
              {facts.length > 0 && (
                <dl className="gap-8 text-sm sm:columns-2 [column-rule:1px_solid_var(--border)]">
                  {facts.map((f, i) => (
                    <div key={i} className="mb-4 break-inside-avoid">
                      <dt className="font-semibold">{f.label}</dt>
                      <dd className="whitespace-pre-line text-muted-foreground">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {tail()}
          </div>
        </footer>
      );
    case "letterfoot":
      return (
        <footer className="bg-muted px-6 py-12 text-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 sm:grid-cols-2">
              {addr("text-lg")}
              {note && <p className="text-lg text-pretty italic sm:text-right">{note}</p>}
            </div>
            <div className="my-8 border-y border-foreground py-4">{b("text-center text-4xl leading-none sm:text-6xl")}</div>
            <dl className="space-y-1 text-sm">
              {facts.map((f, i) => (
                <div key={i} className="flex gap-3">
                  <dt className="w-32 shrink-0 text-muted-foreground">{f.label}</dt>
                  <dd className="whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">{legal()}</div>
          </div>
        </footer>
      );
    // Typographique
    case "wordmark":
      return (
        <footer className="overflow-hidden bg-background px-6 pt-12 pb-6 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
            <p>{text}</p>
            {mail}
          </div>
          {/* Decorative: the brand is already announced by the navbar. */}
          <p aria-hidden className="site-heading mx-auto mt-8 max-w-6xl text-[min(var(--site-cap,99rem),clamp(3rem,13vw,11rem))] leading-[0.85] break-words">{brand}</p>
        </footer>
      );
    case "poem":
      return (
        <footer className="bg-foreground px-6 py-16 text-background">
          <div className="mx-auto max-w-6xl">
            <p className="site-heading text-6xl leading-[0.85] break-words lowercase sm:text-8xl">{brand}</p>
            {note && <p className="mt-6 max-w-xl text-lg">{note}</p>}
            {facts.length > 0 && (
              <p className="mt-8 max-w-3xl text-lg leading-relaxed">
                {facts.map((f, i) => (
                  <span key={i}>
                    <span className="text-xs tracking-[0.25em] uppercase opacity-75">{f.label}</span> <span className="whitespace-pre-line">{f.value}</span>
                    {i < facts.length - 1 && <span aria-hidden className="mx-3 opacity-50">/</span>}
                  </span>
                ))}
              </p>
            )}
            {address && <p className="mt-6 whitespace-pre-line opacity-85">{address}</p>}
            {tail("opacity-85 [&_a:hover]:text-current")}
          </div>
        </footer>
      );
    case "colossal":
      return (
        <footer className="overflow-hidden bg-primary px-4 pt-14 pb-8 text-primary-foreground sm:px-6">
          <div className="mx-auto max-w-7xl">
            <p className="site-heading text-[min(var(--site-cap,99rem),clamp(4rem,17vw,14rem))] leading-[0.8] text-balance uppercase">{brand}</p>
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-x-8 gap-y-3 border-t border-current pt-4 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs tracking-[0.25em] uppercase opacity-80">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {note && <p className="italic sm:text-right">{note}</p>}
            </div>
            {tail("opacity-85 [&_a:hover]:text-current")}
          </div>
        </footer>
      );
    case "ladder":
      return (
        <footer className="border-t border-foreground bg-muted px-6 py-16 text-foreground">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-[0.65rem] tabular-nums">48</span>
              <p className="site-heading text-5xl leading-none">{brand}</p>
              {typeof brand === "string" && (
                <>
                  <span aria-hidden className="font-mono text-[0.65rem] tabular-nums">24</span>
                  <p aria-hidden className="site-heading text-2xl">{brand}</p>
                  <span aria-hidden className="font-mono text-[0.65rem] tabular-nums">12</span>
                  <p aria-hidden className="site-heading text-xs">{brand}</p>
                </>
              )}
              {note && <p className="col-start-2 mt-4 max-w-md text-muted-foreground">{note}</p>}
              {address && <p className="col-start-2 mt-2 whitespace-pre-line">{address}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="divide-y divide-foreground/20 border-y border-foreground/20 text-sm">
                {facts.map((f, i) => (
                  <div key={i} className="flex justify-between gap-4 py-2">
                    <dt>{f.label}</dt>
                    <dd className="text-right whitespace-pre-line text-muted-foreground">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mx-auto max-w-6xl">{tail()}</div>
        </footer>
      );
    case "hoursled":
      return (
        <footer className="border-t-2 border-foreground bg-background px-6 pt-10 pb-8 text-foreground">
          <div className="mx-auto max-w-6xl">
            <dl>
              {facts.map((f, i) => (
                <div key={i} className={`flex flex-wrap items-baseline justify-between gap-x-8 ${i === 0 ? "site-heading text-4xl sm:text-6xl" : "border-t border-border py-3"}`}>
                  <dt>{f.label}</dt>
                  <dd className="text-right whitespace-pre-line tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <div>
                {b("text-2xl")}
                {addr("mt-1 text-sm text-muted-foreground")}
              </div>
              {note && <p className="max-w-sm text-sm">{note}</p>}
              {legal()}
            </div>
          </div>
        </footer>
      );
    case "addressled":
      return (
        <footer className="bg-muted px-6 pt-14 pb-8 text-foreground">
          <div className="mx-auto max-w-7xl">
            {addr("site-heading text-4xl leading-[1.02] sm:text-7xl")}
            <div className="mt-10 grid gap-6 border-t border-foreground/40 pt-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
              {b("text-2xl")}
              <p className="text-pretty">
                {facts.map((f, i) => (
                  <span key={i}><span className="text-muted-foreground">{f.label} :</span> <span className="whitespace-pre-line">{f.value}</span>{i < facts.length - 1 ? ". " : ""}</span>
                ))}
              </p>
              {note && <p className="max-w-xs text-sm">{note}</p>}
            </div>
            <div className="mt-8">{legal()}</div>
          </div>
        </footer>
      );
    case "spinefoot":
      return (
        <footer className="bg-muted px-6 py-12 text-foreground">
          <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-12">
            {b("text-4xl leading-none sm:max-h-[22rem] sm:text-6xl sm:[writing-mode:vertical-rl]")}
            <div className="border-foreground/30 sm:border-l sm:pl-10">
              {note && <p className="site-heading text-2xl text-balance">{note}</p>}
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-sm text-muted-foreground">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
              {addr("mt-6")}
              <div className="mt-6">{legal()}</div>
            </div>
          </div>
        </footer>
      );
    case "statement":
      return (
        <footer className="bg-background px-6 py-16 text-foreground">
          <div className="mx-auto max-w-6xl">
            {note && <p className="site-heading text-3xl leading-[1.05] text-balance sm:text-6xl">{note}</p>}
            <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t border-foreground pt-4 text-sm">
              {b("text-lg")}
              {addr()}
              <p>{facts.map((f, i) => <span key={i} className="mr-4 inline-block"><span className="text-muted-foreground">{f.label}</span> <span>{f.value}</span></span>)}</p>
              {legal()}
            </div>
          </div>
        </footer>
      );
    case "lowright":
      return (
        <footer className="overflow-hidden bg-primary px-6 pt-12 pb-6 text-primary-foreground">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <p className="max-w-prose text-pretty">
                {facts.map((f, i) => <span key={i}><strong>{f.label}</strong> <span>{f.value}</span>{i < facts.length - 1 ? " · " : ""}</span>)}
              </p>
              {addr("sm:text-right")}
            </div>
            {note && <p className="mt-4 max-w-md text-sm">{note}</p>}
            {b("mt-10 text-right text-[min(var(--site-cap,99rem),clamp(3rem,13vw,10rem))] leading-[0.85]")}
            <div className="mt-6">{legal("[&_a:hover]:text-current")}</div>
          </div>
        </footer>
      );
    // Photographique
    case "credits":
      return (
        <footer className="border-t-2 border-foreground bg-muted px-6 py-16 text-foreground">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div>
              <p className="site-heading text-5xl leading-none uppercase">{brand}</p>
              {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
              {note && <p className="mt-4 max-w-sm font-mono text-xs whitespace-pre-line text-muted-foreground">{note}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="divide-y divide-foreground/20 border-y border-foreground/20">
                {facts.map((f, i) => (
                  <div key={i} className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr]">
                    <dt className="text-xs tracking-[0.2em] uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line text-muted-foreground">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mx-auto max-w-6xl">{tail()}</div>
        </footer>
      );
    case "scanbed":
      return (
        <footer className="border-t border-border bg-background px-6 py-16 text-foreground">
          <div className="mx-auto max-w-6xl">
            <p className="site-heading text-4xl italic">{brand}</p>
            {note && <p className="mt-2 max-w-lg text-muted-foreground">{note}</p>}
            {facts.length > 0 && (
              <dl className="mt-10 border-t border-border font-mono text-xs uppercase">
                {facts.map((f, i) => (
                  <div key={i} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-b border-border py-3 sm:grid-cols-[4rem_12rem_minmax(0,1fr)]">
                    <span className="text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <dt className="tracking-[0.15em]">{f.label}</dt>
                    <dd className="col-start-2 font-sans text-sm whitespace-pre-line normal-case sm:col-start-auto">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {address && <p className="mt-6 whitespace-pre-line text-muted-foreground">{address}</p>}
            {tail()}
          </div>
        </footer>
      );
    case "nightlog":
      return (
        <footer className="border-t-4 border-primary bg-card px-6 py-16 text-card-foreground">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="site-heading text-5xl leading-[0.9] uppercase sm:text-6xl">{brand}</p>
              {note && <p className="mt-4 max-w-sm text-muted-foreground">{note}</p>}
              {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            </div>
            {facts.length > 0 && (
              <ol className="border-t border-border font-mono text-sm tabular-nums">
                {facts.map((f, i) => (
                  <li key={i} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
                    <span className="text-primary">{f.label}</span>
                    <span className="font-sans whitespace-pre-line">{f.value}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="mx-auto max-w-6xl">{tail()}</div>
        </footer>
      );
    case "photoband":
      return (
        <footer className="bg-background text-foreground">
          {p.image && (
            <div className="bg-muted">
              <img src={p.image} alt={p.imageAlt ?? ""} loading="lazy" className="h-40 w-full object-cover sm:h-72" />
            </div>
          )}
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
            <div>
              {b("text-3xl")}
              {addr("mt-1 text-sm")}
            </div>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm lg:justify-center">
              {facts.map((f, i) => (
                <div key={i}>
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-2">
              {note && <p className="max-w-xs text-sm">{note}</p>}
              {legal()}
            </div>
          </div>
        </footer>
      );
    default:
      return null;
  }
}
