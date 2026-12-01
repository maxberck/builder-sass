import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";
import { FIELD_CLASSES } from "./Foudres";
import { footerGeometry } from "./FooterGeometry";

// Footers for sites 56-65 (uxplanet-style-architect §2, column 5). FooterSites46to55.tsx chains here from its default. Type, rules and
// surfaces only (no drawn ornaments, 2026-11-29 rule).
// credits   = Documentary Photography: the closing credits of a photo report — brand in condensed caps, facts as « role — name »
//             credit lines, the note as the photographer's caption.
// nodes     = Micrographics: numbered nodes (N01…) on one hairline, brand in mono, address and facts as tiny labelled cells.
// fields    = Colour Field: three stacked fields (straw, kriek, night) carrying brand, facts and the address.
// scanbed   = Scanography: brand set small on the black bed, facts as a scan index (« plan n », label, value) with long rules.
// poem      = Concrete Poetry: the brand's words stacked and justified across the measure, facts flowing as one sentence.
// imprint   = Editorial Interface: the paper's imprint box — « Ours » rule, brand as the masthead, facts in two narrow columns.
// shelf     = Soft Utility: one soft rounded panel, facts as rounded labels, brand in lowercase.
// nightlog  = Direct Flash Editorial: a night log — facts as time-stamped rows in mono on the night field, brand in heavy caps.
// colossal  = Exaggerated Type: the brand set across the whole width in the condensed face, facts in a ruled line under it.
// ladder    = Type Specimen: the brand on a three-step size ladder with corps labels, facts as specimen caption rows.

export function footerSites56to65(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  const tail = (cls = "text-muted-foreground") => (
    <div className={`mt-8 flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  switch (variant) {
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
    case "nodes":
      return (
        <footer className="border-t border-border bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="site-heading text-3xl">{brand}</p>
              {note && <p className="max-w-md font-mono text-xs text-muted-foreground">{note}</p>}
            </div>
            {facts.length > 0 && (
              <ol className="mt-8 grid gap-px border-t border-foreground bg-border sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <li key={i} className="bg-card pt-3 pr-4 pb-2">
                    <p className="font-mono text-[0.7rem] text-primary tabular-nums">N{String(i + 1).padStart(2, "0")} · {f.label}</p>
                    <p className="mt-1 text-sm whitespace-pre-line">{f.value}</p>
                  </li>
                ))}
              </ol>
            )}
            {address && <p className="mt-6 font-mono text-xs whitespace-pre-line">{address}</p>}
            {tail()}
          </div>
        </footer>
      );
    case "fields":
      return (
        <footer className="grid gap-2 bg-background px-3 py-3 text-foreground sm:px-6">
          <div className={`px-6 py-10 sm:px-10 ${FIELD_CLASSES.paille}`}>
            <p className="site-heading text-5xl leading-none sm:text-7xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
          </div>
          {facts.length > 0 && (
            <dl className={`grid gap-x-10 gap-y-4 px-6 py-8 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 ${FIELD_CLASSES.griotte}`}>
              {facts.map((f, i) => (
                <div key={i}>
                  <dt className="text-xs tracking-[0.2em] uppercase opacity-80">{f.label}</dt>
                  <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className={`px-6 pt-6 pb-8 sm:px-10 ${FIELD_CLASSES.nuit}`}>
            {address && <p className="whitespace-pre-line">{address}</p>}
            {tail("text-muted-foreground")}
          </div>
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
    case "shelf":
      return (
        <footer className="bg-background px-4 pt-4 pb-6 text-foreground sm:px-6">
          <div className="mx-auto max-w-6xl rounded-[var(--radius)] bg-muted px-6 py-12 sm:px-10">
            <p className="site-heading text-5xl font-bold tracking-tight lowercase">{brand}</p>
            {note && <p className="mt-3 max-w-xl text-muted-foreground">{note}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 flex flex-wrap gap-2">
                {facts.map((f, i) => (
                  <div key={i} className="rounded-full bg-card px-4 py-2 text-sm text-card-foreground">
                    <dt className="inline text-muted-foreground">{f.label} </dt>
                    <dd className="inline font-medium whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {address && <p className="mt-6 whitespace-pre-line">{address}</p>}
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
    default:
      return footerGeometry(variant, p, mail);
  }
}
