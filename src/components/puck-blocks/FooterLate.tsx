import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";

// Footers for sites 21-25 (uxplanet-style-architect §2, column 5). Kept apart from Footer.tsx, which imports this file.
// margin    = Conceptual Sketch: brand in a dashed margin column, facts as pencil annotations.
// postcard  = Kitsch: back of a postcard, message left, perforated stamp + ruled address lines right.
// construct = Bauhaus: 6px top rule, uppercase brand, facts in a hard grid marked circle / square / triangle.
// poster    = Mixed Media: brand on a torn pasted strip, facts as photocopied tickets on a grained wall.
// lace      = Shabby Chic: scalloped top edge, dotted lace band, facts in two dotted columns.

const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";
const SHAPES = ["rounded-full bg-primary", "bg-muted ring-1 ring-current/30", "bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]"];

export function lateFooter(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  switch (variant) {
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
    case "construct":
      return (
        <footer className="border-t-[6px] border-foreground bg-background px-6 py-12 text-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <p className="site-heading text-4xl font-bold uppercase break-words sm:text-5xl">{brand}</p>
              <div aria-hidden className="flex gap-2">{SHAPES.map((s) => <span key={s} className={`size-6 ${s}`} />)}</div>
            </div>
            {facts.length > 0 && (
              <dl className="mt-8 grid border-t-2 border-l-2 border-current sm:grid-cols-3">
                {facts.map((f, i) => (
                  <div key={i} className="border-r-2 border-b-2 border-current p-4">
                    <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase">
                      <span aria-hidden className={`size-3 shrink-0 ${SHAPES[i % 3]}`} />{f.label}
                    </dt>
                    <dd className="mt-2 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {note && <p className="font-semibold uppercase">{note}</p>}
              <div className="space-y-1 text-muted-foreground">{mail && <p>{mail}</p>}<p>{text}</p></div>
            </div>
          </div>
        </footer>
      );
    case "poster":
      return (
        <footer className="site-grain overflow-hidden bg-background px-6 pt-16 pb-10 text-foreground">
          <div className="mx-auto max-w-6xl">
            {/* Decorative: the brand is already announced by the navbar. */}
            <p aria-hidden className={`site-heading inline-block -rotate-1 bg-primary px-4 pt-2 text-[clamp(3rem,12vw,8rem)] leading-none text-primary-foreground uppercase ${TORN}`}>{brand}</p>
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
    default:
      return null;
  }
}
