import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";
import { Scroll } from "./Salon";
import { BURST } from "./Planche";
import { Drips, TallyGroup } from "./Tally";
import { Face } from "./Stickers";
import { PhotoCorners } from "./Album";
import { footerSites36to45 } from "./FooterSites36to45";

// Footers for sites 31-35 (uxplanet-style-architect §2, column 5). FooterSites26to30.tsx chains here from its default.
// velvet   = Baroque: crimson curtain band with a gold fringe, brand between C-scrolls, facts in gilt-ruled columns.
// comic    = Pop Art: the last panel of the page — « Fin » in a burst, facts as yellow caption boxes on the black gutter.
// spray    = Graffiti: brand sprayed with drips on the dark wall, facts stencilled with tally marks as bullets.
// mascot   = Kawaii: brand beside a round face, facts as soft pills on a pastel band, wavy top edge.
// endpaper = Scrapbook: marbled endpaper band, facts typed on labels mounted with photo corners.

// Curtain: vertical velvet folds in primary, then a gold fringe of small arches in ring.
const FOLDS = "h-10 bg-[repeating-linear-gradient(90deg,var(--primary)_0_22px,color-mix(in_oklab,var(--primary)_70%,black)_22px_30px,var(--primary)_30px_44px)]";
const FRINGE = "h-3 bg-[radial-gradient(circle_at_50%_0,var(--ring)_5px,transparent_5.5px)] bg-[length:12px_12px]";
// Wavy top edge for the pastel band (scallops in the background colour).
const WAVE = "h-4 bg-[radial-gradient(circle_at_50%_0,var(--background)_10px,transparent_10.5px)] bg-[length:24px_16px]";
// Marbled endpaper: overlapping soft ellipses in the muted / primary / ring tokens.
const MARBLE = "h-12 bg-[radial-gradient(ellipse_40px_10px_at_20%_40%,color-mix(in_oklab,var(--primary)_35%,transparent),transparent),radial-gradient(ellipse_60px_14px_at_70%_60%,color-mix(in_oklab,var(--ring)_30%,transparent),transparent),radial-gradient(ellipse_30px_8px_at_45%_20%,color-mix(in_oklab,var(--primary)_25%,transparent),transparent)] bg-muted bg-[length:140px_48px]";

export function footerSites31to35(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  switch (variant) {
    case "velvet":
      return (
        <footer className="bg-foreground text-background">
          <div aria-hidden data-ornament="" className={FOLDS} />
          <div aria-hidden data-ornament="" className={FRINGE} />
          <div className="mx-auto max-w-5xl px-6 py-14 text-center">
            <Scroll className="mx-auto h-6 w-28 text-ring" />
            <p className="site-heading mt-2 text-5xl">{brand}</p>
            <Scroll className="mx-auto mt-2 h-6 w-28 rotate-180 text-ring" />
            {note && <p className="mt-4 italic opacity-85">{note}</p>}
            {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 grid max-w-3xl border-y border-ring/60 sm:grid-cols-2 sm:divide-x sm:divide-ring/60 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="px-4 py-4">
                    <dt className="text-xs tracking-[0.25em] uppercase [font-variant:small-caps] opacity-80">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm opacity-85">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "comic":
      return (
        <footer className="bg-background px-4 py-14 text-foreground sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-3 border-4 border-foreground bg-foreground p-3 lg:grid-cols-[1fr_2fr]">
            <div className="grid place-items-center bg-muted p-8 text-foreground">
              <div className="relative grid place-items-center">
                <span aria-hidden data-ornament="" className={`absolute -inset-6 bg-primary ${BURST}`} />
                <p className="site-heading relative text-5xl text-primary-foreground uppercase">{brand}</p>
              </div>
              <p className="site-heading mt-8 text-2xl tracking-widest uppercase">Fin</p>
            </div>
            <div className="bg-background p-6">
              {note && <p className="font-semibold">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-5 flex flex-wrap gap-3">
                  {facts.map((f, i) => (
                    <div key={i} className="border-[3px] border-foreground bg-muted px-3 py-2">
                      <dt className="text-xs font-bold uppercase">{f.label}</dt>
                      <dd className="whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                {mail}
                <p>{text}</p>
              </div>
            </div>
          </div>
        </footer>
      );
    case "spray":
      // Its own wall (muted + hard top rule): a dark pre-footer above never merges into it.
      return (
        <footer className="border-t-4 border-border bg-muted px-6 py-16 text-foreground">
          <div className="mx-auto max-w-6xl">
            <p className="site-heading text-6xl leading-none [text-shadow:4px_4px_0_var(--primary)] sm:text-8xl">{brand}</p>
            <Drips className="max-w-xs text-primary" />
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_2fr]">
              <div>
                {address && <p className="whitespace-pre-line">{address}</p>}
                {note && <p className="mt-3 text-muted-foreground">{note}</p>}
              </div>
              {facts.length > 0 && (
                <dl className="grid gap-3 font-mono text-sm uppercase sm:grid-cols-2">
                  {facts.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 border-b-2 border-border pb-2">
                      <TallyGroup n={(i % 4) + 1} className="h-6 w-8 shrink-0 text-primary" />
                      <dt className="tracking-[0.2em]">{f.label}</dt>
                      <dd className="ml-auto text-right whitespace-pre-line normal-case">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "mascot":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className={WAVE} />
          <div className="mx-auto max-w-5xl px-6 py-12 text-center">
            <span aria-hidden className="mx-auto grid size-20 place-items-center rounded-full border-4 border-background bg-card">
              <Face mood="wink" />
            </span>
            <p className="site-heading mt-3 text-4xl">{brand}</p>
            {note && <p className="mt-2 text-muted-foreground">{note}</p>}
            {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-6 flex flex-wrap justify-center gap-2">
                {facts.map((f, i) => (
                  <div key={i} className="flex gap-2 rounded-full bg-background px-4 py-2 text-sm">
                    <dt className="text-muted-foreground">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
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
    default:
      return footerSites36to45(variant, p, mail);
  }
}
