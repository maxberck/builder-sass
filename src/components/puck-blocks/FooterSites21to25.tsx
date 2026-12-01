import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";
import { footerSites26to30 } from "./FooterSites26to30";

// Footers for sites 21-25 (uxplanet-style-architect §2, column 5). Kept apart from Footer.tsx, which imports this file.
// margin    = Conceptual Sketch: brand in a dashed margin column, facts as pencil annotations.
// postcard  = Kitsch: back of a postcard, message left, perforated stamp + ruled address lines right.
// construct = Bauhaus: 6px top rule, uppercase brand, facts in a hard grid marked circle / square / triangle.
// poster    = Mixed Media: brand on a torn pasted strip, facts as photocopied tickets on a grained wall.
// lace      = Shabby Chic: scalloped top edge, dotted lace band, facts in two dotted columns.
// Second-of-a-pair footers (2026-11-25 audit: each variant now serves one demo only):
// chart     = Nautical: rope rule, compass rose, `note` as coordinates, facts as a tide table.
// etiquette = Luxury Typography: a wine label, spaced caps in a gold double hairline, facts in hairline columns.
// exlibris  = Light Academia: library catalogue card, ruled lines, red margin, punched hole.
// kilim     = Bohemian: woven zigzag band, loose two-column facts, fringe at the bottom edge.
// pediment  = Neoclassical: brand carved in a triangular pediment, facts between fluted column shafts, stepped base.
// gauge     = Steampunk: riveted brass plate with a ticked dial, facts engraved with diamond bullets.
// stipple   = Pointillism: brand built from dots over a fading dot field, facts marked by single dots.

const TORN = "[clip-path:polygon(0_6%,8%_0,22%_5%,37%_1%,55%_6%,71%_0,88%_4%,100%_1%,99%_94%,84%_100%,66%_95%,48%_100%,30%_94%,14%_100%,1%_96%)]";
const ROPE = "h-2 bg-[repeating-linear-gradient(60deg,var(--primary-foreground)_0_4px,transparent_4px_8px)] opacity-60";
const ZIGZAG = "h-4 bg-[linear-gradient(135deg,var(--primary)_25%,transparent_25%),linear-gradient(225deg,var(--primary)_25%,transparent_25%)] bg-[length:16px_16px]";
const DOTS = "bg-[radial-gradient(circle,var(--primary)_1.6px,transparent_2px)] bg-[length:9px_9px]";
const DOT_TYPE = "bg-[radial-gradient(circle,var(--primary)_2.4px,transparent_2.8px)] bg-[length:7px_7px]";
const RIVETS = ["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"];
const SHAPES = ["rounded-full bg-primary", "bg-muted ring-1 ring-current/30", "bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]"];

export function footerSites21to25(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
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
              <div aria-hidden data-ornament="" className="flex gap-2">{SHAPES.map((s) => <span key={s} className={`size-6 ${s}`} />)}</div>
            </div>
            {facts.length > 0 && (
              <dl className="mt-8 grid border-t-2 border-l-2 border-current sm:grid-cols-3">
                {facts.map((f, i) => (
                  <div key={i} className="border-r-2 border-b-2 border-current p-4">
                    <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase">
                      <span aria-hidden data-ornament="" className={`size-3 shrink-0 ${SHAPES[i % 3]}`} />{f.label}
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
    case "etiquette":
      return (
        <footer className="bg-background px-6 py-16 text-foreground">
          <div className="mx-auto max-w-3xl border border-primary p-1.5">
            <div className="border border-primary/60 px-6 py-10 text-center sm:px-12">
              <p className="site-heading text-[min(var(--site-cap,99rem),clamp(2rem,6vw,3.5rem))] leading-none tracking-[0.3em] uppercase">{brand}</p>
              {note && <p className="site-heading mt-4 italic text-muted-foreground">{note}</p>}
              <span aria-hidden className="mx-auto my-6 block h-px w-24 bg-primary" />
              {facts.length > 0 && (
                <dl className="grid gap-y-4 sm:grid-flow-col sm:auto-cols-fr sm:divide-x sm:divide-primary/40">
                  {facts.map((f, i) => (
                    <div key={i} className="px-4">
                      <dt className="text-[0.7rem] tracking-[0.3em] uppercase text-muted-foreground">{f.label}</dt>
                      <dd className="mt-1 whitespace-pre-line tabular-nums">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {address && <p className="mt-6 text-xs tracking-[0.2em] whitespace-pre-line uppercase">{address}</p>}
            </div>
          </div>
          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-1 text-xs text-muted-foreground">
            {mail}
            <p>{text}</p>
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
    case "kilim":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className={ZIGZAG} />
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="site-heading text-5xl">{brand}</p>
              {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
              {note && <p className="site-heading mt-4 text-lg italic">{note}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">{f.label}</dt>
                    <dd className="mt-1 text-lg font-medium whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-1 px-6 pb-8 text-sm text-muted-foreground">
            {mail}
            <p>{text}</p>
          </div>
          <div aria-hidden data-ornament="" className="h-5 bg-[repeating-linear-gradient(90deg,var(--primary)_0_2px,transparent_2px_7px)] opacity-70" />
        </footer>
      );
    case "pediment":
      return (
        <footer className="bg-background px-6 pt-14 pb-10 text-foreground">
          <div className="mx-auto max-w-5xl">
            <div className="grid aspect-[5/1] place-items-end bg-muted px-[22%] pb-3 text-center [clip-path:polygon(50%_0,100%_100%,0_100%)] sm:aspect-[7/1]">
              <p className="site-heading w-full text-[min(var(--site-cap,99rem),clamp(1rem,3.4vw,2.25rem))] leading-none tracking-[0.3em] uppercase">{brand}</p>
            </div>
            <div aria-hidden className="border-y-4 border-double border-current py-0.5" />
            {facts.length > 0 && (
              <dl className="grid grid-cols-2 gap-px bg-current/25 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none [&>:last-child:nth-child(odd)]:col-span-2 sm:[&>:last-child:nth-child(odd)]:col-span-1">
                {facts.map((f, i) => (
                  <div key={i} className="bg-background bg-[repeating-linear-gradient(90deg,transparent_0_10px,color-mix(in_oklab,var(--foreground)_6%,transparent)_10px_12px)] px-3 py-6 text-center">
                    <dt className="text-xs tracking-[0.25em] uppercase text-muted-foreground">{f.label}</dt>
                    <dd className="site-heading mt-2 text-lg whitespace-pre-line tabular-nums">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div aria-hidden className="space-y-1">
              <div className="h-1.5 bg-foreground" />
              <div className="mx-[-0.5rem] h-1.5 bg-foreground/70" />
              <div className="mx-[-1rem] h-1.5 bg-foreground/40" />
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-1 text-center text-sm text-muted-foreground">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {note && <p className="site-heading italic">{note}</p>}
              {mail}
              <p>{text}</p>
            </div>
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
    case "stipple":
      return (
        <footer className="relative overflow-hidden bg-background px-6 pt-20 pb-10 text-foreground">
          <div aria-hidden data-ornament="" className={`absolute inset-x-0 top-0 h-40 ${DOTS} opacity-50 [mask-image:linear-gradient(#000,transparent)]`} />
          <div className="relative mx-auto max-w-5xl">
            {/* Decorative: the brand is already announced by the navbar. */}
            <p aria-hidden className={`site-heading bg-clip-text text-[min(var(--site-cap,99rem),clamp(3.5rem,14vw,9rem))] leading-none font-bold text-transparent ${DOT_TYPE}`}>{brand}</p>
            <div className="mt-8 flex flex-col gap-x-12 gap-y-3 sm:flex-row sm:flex-wrap">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.map((f, i) => (
                <p key={i} className="flex items-baseline gap-2">
                  <span aria-hidden className="size-2 shrink-0 translate-y-[-1px] rounded-full bg-primary" />
                  <span><strong className="font-semibold">{f.label}</strong> <span className="whitespace-pre-line">{f.value}</span></span>
                </p>
              ))}
            </div>
            {note && <p className="site-heading mt-6 text-lg">{note}</p>}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    default:
      return footerSites26to30(variant, p, mail);
  }
}
