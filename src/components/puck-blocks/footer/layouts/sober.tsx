import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { MIST } from "@/components/puck-blocks/surfaces/spectrum";
import { type FooterContext } from "./context";

// Footer layouts: Minimal, Apple / Soft UI, Suisse, Bento, Technique, Data viz.
// mist      = Ethereal: the page fades into a pale band, thin brand, facts floating in one airy row.
// oneline = one ruled line
// corners = four corners
// slashes = facts run on with slashes, centred
// shelf     = Soft Utility: one soft rounded panel, facts as rounded labels, brand in lowercase.
// index2 = two ruled index columns
// stackrows = each fact a full-width row
// tablefoot = a real table
// nodes     = Micrographics: numbered nodes (N01…) on one hairline, brand in mono, address and facts as tiny labelled cells.

export function footerSober(variant: FooterVariant, { brand, note, address, facts, tail, b, addr, legal, mail, text }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Minimal
    case "mist":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className={`h-16 ${MIST}`} />
          <div className="mx-auto max-w-4xl px-6 pb-16 text-center">
            <p className="site-heading text-6xl font-light">{brand}</p>
            {note && <p className="mx-auto mt-4 max-w-md text-muted-foreground italic">{note}</p>}
            {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-x-12 gap-y-5">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs tracking-[0.3em] text-muted-foreground uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail()}</div>
          </div>
        </footer>
      );
    case "oneline":
      return (
        <footer className="bg-background px-6 py-6 text-foreground">
          <div className="mx-auto max-w-7xl border-t border-foreground pt-4">
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
              {b("text-xl")}
              {addr("text-sm [white-space:normal]")}
              {facts.map((f, i) => (
                <p key={i} className="text-sm"><span className="text-muted-foreground">{f.label}</span> <span>{f.value}</span></p>
              ))}
            </div>
            {note && <p className="mt-3 text-sm">{note}</p>}
            <div className="mt-3">{legal()}</div>
          </div>
        </footer>
      );
    case "corners":
      return (
        <footer className="border-t border-border bg-background px-6 py-10 text-foreground">
          <div className="mx-auto grid min-h-[20rem] max-w-7xl content-between gap-10 sm:grid-cols-2">
            {b("text-3xl leading-none sm:text-5xl")}
            <div className="sm:text-right">{addr()}</div>
            <dl className="self-end text-sm">
              {facts.map((f, i) => (
                <div key={i} className="flex flex-wrap gap-x-2">
                  <dt className="text-muted-foreground">{f.label}</dt>
                  <dd className="whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="self-end sm:text-right">
              {note && <p className="mb-3 text-pretty sm:ml-auto sm:max-w-xs">{note}</p>}
              <div className="sm:flex sm:justify-end">{legal()}</div>
            </div>
          </div>
        </footer>
      );
    case "slashes":
      return (
        <footer className="border-t border-border bg-background px-6 py-16 text-center text-foreground">
          <div className="mx-auto max-w-4xl">
            <p className="text-lg leading-loose text-pretty sm:text-xl">
              {facts.map((f, i) => (
                <span key={i}>
                  <span className="text-muted-foreground">{f.label}</span> <span>{f.value}</span>
                  {i < facts.length - 1 && <span aria-hidden className="mx-3 text-primary">/</span>}
                </span>
              ))}
            </p>
            {b("mt-8 text-4xl")}
            {addr("mt-2 [white-space:normal]")}
            {note && <p className="mx-auto mt-6 max-w-md text-pretty text-muted-foreground">{note}</p>}
            <div className="mt-6 flex justify-center">{legal()}</div>
          </div>
        </footer>
      );
    // Apple / Soft UI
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
    // Suisse
    case "columns":
      return (
        <footer className="border-t border-border bg-card px-6 py-12 text-sm text-card-foreground">
          <div className={`mx-auto grid max-w-6xl gap-8 ${facts.length ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            <div>
              <p className="site-heading text-2xl">{brand}</p>
              {note && <p className="site-heading mt-3 max-w-xs text-base whitespace-pre-line text-muted-foreground italic">{note}</p>}
            </div>
            {address && <p className="whitespace-pre-line text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="space-y-3">
                {facts.map((f, i) => (
                  <div key={i} className="border-b border-dashed border-border pb-3 last:border-0">
                    <dt className="site-heading text-base italic">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-muted-foreground">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="space-y-2 text-muted-foreground sm:text-right">
              {mail && <p>{mail}</p>}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "ledger":
      // Fact sheet: brand over full-width ruled rows, label column / value column.
      return (
        <footer className="border-t-2 border-foreground bg-background px-6 py-12 text-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[1fr_2fr]">
              <div>
                {brand && <p className="site-heading text-3xl uppercase sm:text-4xl">{brand}</p>}
                {address && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{address}</p>}
              </div>
              <dl className="border-t border-foreground/30">
                {facts.map((f, i) => (
                  <div key={i} className="grid gap-1 border-b border-foreground/30 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{f.label}</dt>
                    <dd className="tabular-nums whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
                {mail && (
                  <div className="grid gap-1 border-b border-foreground/30 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">E-mail</dt>
                    <dd className="break-all">{mail}</dd>
                  </div>
                )}
              </dl>
            </div>
            <p className="mt-8 text-xs text-muted-foreground">{text}</p>
          </div>
        </footer>
      );
    case "grid":
      // Swiss index: thick rule, brand flush left over 8 columns, numbered fact columns.
      return (
        <footer className="bg-background px-6 pt-10 pb-8 text-foreground">
          <div className="mx-auto max-w-6xl border-t-4 border-foreground pt-6">
            <div className="grid gap-8 lg:grid-cols-12">
              {brand && <p className="site-heading text-[min(var(--site-cap,99rem),clamp(2.5rem,8vw,6rem))] leading-[0.9] font-bold tracking-tight lg:col-span-8">{brand}</p>}
              {address && <p className="whitespace-pre-line text-sm lg:col-span-4 lg:text-right">{address}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="border-t border-foreground pt-3">
                    <dt className="text-sm font-bold"><span className="text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span> {f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-sm tabular-nums">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10 flex flex-wrap justify-between gap-3 text-xs">
              <p>{text}</p>
              {mail}
            </div>
          </div>
        </footer>
      );
    case "index2":
      return (
        <footer className="bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto max-w-5xl gap-14 sm:columns-2">
            {b("mb-6 text-4xl leading-none")}
            {facts.map((f, i) => (
              <div key={i} className="mb-4 flex break-inside-avoid items-baseline justify-between gap-4 border-b border-current/25 pb-2">
                <span>{f.label}</span>
                <span className="text-right whitespace-pre-line text-muted-foreground">{f.value}</span>
              </div>
            ))}
            {addr("mb-4 break-inside-avoid")}
            {note && <p className="mb-4 break-inside-avoid text-pretty">{note}</p>}
            {legal()}
          </div>
        </footer>
      );
    case "stackrows":
      return (
        <footer className="bg-foreground px-6 py-12 text-background">
          <div className="mx-auto max-w-7xl">
            {facts.map((f, i) => (
              <p key={i} className="site-heading flex flex-wrap justify-between gap-x-8 border-b border-current/40 py-3 text-2xl sm:text-4xl">
                <span>{f.label}</span>
                <span className="whitespace-pre-line">{f.value}</span>
              </p>
            ))}
            <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
              {b("text-xl")}
              {addr("text-sm opacity-85")}
              {note && <p className="max-w-sm text-sm opacity-85">{note}</p>}
              {legal("opacity-85 [&_a:hover]:text-current")}
            </div>
          </div>
        </footer>
      );
    case "tablefoot":
      return (
        <footer className="bg-card px-6 py-12 text-card-foreground">
          <div className="mx-auto max-w-6xl">
            <table className="w-full border-collapse text-left">
              <caption className="site-heading pb-4 text-left text-3xl">{brand}</caption>
              <tbody>
                {facts.map((f, i) => (
                  <tr key={i} className="border-t border-current/40 align-top">
                    <th scope="row" className="w-1/3 py-3 pr-6 font-medium">{f.label}</th>
                    <td className="py-3 whitespace-pre-line">{f.value}</td>
                  </tr>
                ))}
                {address && (
                  <tr className="border-y border-current/40 align-top">
                    <th scope="row" className="py-3 pr-6 font-medium">Adresse</th>
                    <td className="py-3 whitespace-pre-line">{address}</td>
                  </tr>
                )}
              </tbody>
            </table>
            {note && <p className="mt-5 max-w-prose">{note}</p>}
            <div className="mt-5">{legal()}</div>
          </div>
        </footer>
      );
    // Technique
    case "manifest":
      // Utilitarian shipping label: hard frame, coded cells, a printed (decorative) barcode.
      return (
        <footer className="bg-muted px-4 py-12 text-foreground sm:px-6">
          <div className="mx-auto max-w-4xl border-2 border-foreground bg-card font-mono text-sm text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground px-4 py-3">
              {brand && <p className="site-heading text-3xl uppercase sm:text-4xl">{brand}</p>}
              {note && <p className="text-xs uppercase tracking-wider">{note}</p>}
            </div>
            {address && (
              <div className="border-b-2 border-foreground px-4 py-3">
                <p className="text-xs uppercase text-muted-foreground">00 · Adresse</p>
                <p className="mt-1 whitespace-pre-line">{address}</p>
              </div>
            )}
            <dl className="grid sm:grid-cols-2">
              {facts.map((f, i) => (
                <div key={i} className="border-b-2 border-foreground px-4 py-3 sm:odd:border-r-2">
                  <dt className="text-xs uppercase text-muted-foreground">{`${String(i + 1).padStart(2, "0")} · ${f.label}`}</dt>
                  <dd className="mt-1 whitespace-pre-line tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-end justify-between gap-4 px-4 py-4">
              <div>
                {mail && <p className="break-all">{mail}</p>}
                <p className="mt-1 text-xs">{text}</p>
              </div>
              <span aria-hidden data-ornament="" className="block h-10 w-40 bg-[repeating-linear-gradient(90deg,var(--foreground)_0_2px,transparent_2px_4px,var(--foreground)_4px_7px,transparent_7px_9px)]" />
            </div>
          </div>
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
    default:
      return null;
  }
}
