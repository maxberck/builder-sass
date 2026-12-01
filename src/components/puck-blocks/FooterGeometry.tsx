import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";

// 2026-11-30 rework: footers told apart by what leads and where it sits, no drawing. Used by two sites at most, never neighbours.
// hoursled = facts first, huge | addressled = the address huge | photoband = photo strip, one line under it | oneline = one ruled line
// index2 = two ruled index columns | halfsplit = brand half / data half | stackrows = each fact a full-width row | corners = four corners
// spinefoot = brand set vertically left | statement = the house line huge | tablefoot = a real table | lowright = giant brand low right
// slashes = facts run on with slashes, centred | letterfoot = address block left, note right, brand between rules

export function footerGeometry(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  const tail = (cls = "text-muted-foreground") => (
    <div className={`flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  const b = (cls: string) => <p className={`site-heading break-words ${cls}`}>{brand}</p>;
  const addr = (cls = "") => address && <p className={`whitespace-pre-line ${cls}`}>{address}</p>;
  switch (variant) {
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
              {tail()}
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
            <div className="mt-8">{tail()}</div>
          </div>
        </footer>
      );
    case "photoband":
      return (
        <footer className="bg-background text-foreground">
          {p.image && (
            <div className="bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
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
              {tail()}
            </div>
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
            <div className="mt-3">{tail()}</div>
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
            {tail()}
          </div>
        </footer>
      );
    case "halfsplit":
      return (
        <footer className="grid text-foreground lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-8 bg-primary px-6 py-12 text-primary-foreground sm:px-12">
            {b("text-5xl leading-none sm:text-7xl")}
            {note && <p className="max-w-sm text-lg">{note}</p>}
          </div>
          <div className="bg-card px-6 py-12 text-card-foreground sm:px-12">
            {addr("site-heading text-2xl")}
            <dl className="mt-6 space-y-3">
              {facts.map((f, i) => (
                <div key={i} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4">
                  <dt className="text-sm text-muted-foreground">{f.label}</dt>
                  <dd className="whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">{tail()}</div>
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
              {tail("opacity-85 [&_a:hover]:text-current")}
            </div>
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
              <div className="sm:flex sm:justify-end">{tail()}</div>
            </div>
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
              <div className="mt-6">{tail()}</div>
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
              {tail()}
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
            <div className="mt-5">{tail()}</div>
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
            <div className="mt-6">{tail("[&_a:hover]:text-current")}</div>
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
            <div className="mt-6 flex justify-center">{tail()}</div>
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
            <div className="mt-6">{tail()}</div>
          </div>
        </footer>
      );
    default:
      return null;
  }
}
