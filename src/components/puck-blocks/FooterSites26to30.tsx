import type { JSX, ReactNode } from "react";
import { GlyphIcon, GLYPHS, STEPS } from "./glyphs";
import type { FooterProps, FooterVariant } from "./Footer";
import { footerSites31to35 } from "./FooterSites31to35";

// Footers for sites 26-30 (uxplanet-style-architect §2, column 5). FooterSites21to25.tsx chains here from its default.
// jali     = Filigree: pierced-lattice band in gold, brand centred between hairlines, facts under arched niches.
// hud      = Pixel Art: score bar in a stepped frame, facts as HUD counters, `note` as the ▶ prompt.
// paradox  = Surrealism: day-sky band with one cloud, brand in a didone, `note` as the italic caption, facts as captioned plates.
// rebus    = Rebus: brand split by a pictogram, facts as pictogram + label = value.
// explicit = Gothic: manuscript closing, « Explicit » rubric, brand between hairlines, facts as ruled ¶ lines.

const LATTICE = "h-5 bg-[radial-gradient(circle_at_50%_100%,transparent_5px,var(--ring)_5.5px,var(--ring)_6.5px,transparent_7px),radial-gradient(circle,var(--ring)_1.5px,transparent_2px)] bg-[length:18px_14px,18px_14px] bg-[position:0_0,9px_2px] opacity-70";
// One flat cloud: four overlapping circles on the sky band.
const CLOUD = "bg-[radial-gradient(circle_at_30%_60%,var(--card)_22%,transparent_23%),radial-gradient(circle_at_50%_40%,var(--card)_28%,transparent_29%),radial-gradient(circle_at_70%_60%,var(--card)_22%,transparent_23%),radial-gradient(ellipse_at_50%_75%,var(--card)_40%,transparent_41%)]";

export function footerSites26to30(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  switch (variant) {
    case "jali":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className={LATTICE} />
          <div className="mx-auto max-w-5xl px-6 py-14 text-center">
            <p className="site-heading text-4xl">{brand}</p>
            <span aria-hidden className="mx-auto mt-3 block h-px w-40 bg-ring" />
            {note && <p className="mt-3 text-muted-foreground italic">{note}</p>}
            {address && <p className="mt-4 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="rounded-t-full border border-b-0 border-ring px-4 pt-6 pb-3">
                    <dt className="text-xs tracking-[0.2em] uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 border-t border-ring/50 pt-4 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "hud":
      return (
        <footer className="bg-background px-6 py-16 text-foreground">
          <div className={`mx-auto max-w-5xl bg-card p-6 text-card-foreground sm:p-8 ${STEPS}`}>
            {facts.length > 0 && (
              <dl className="grid grid-cols-2 gap-4 border-b-4 border-dotted border-border pb-5 font-mono sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs text-ring uppercase">{f.label}</dt>
                    <dd className="site-heading text-xl whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="site-heading text-4xl sm:text-5xl">{brand}</p>
                {address && <p className="mt-2 text-sm whitespace-pre-line text-muted-foreground">{address}</p>}
              </div>
              {note && <p className="site-heading text-lg text-primary"><span aria-hidden>▶ </span>{note}</p>}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "paradox":
      return (
        <footer className="bg-background text-foreground">
          <div className="relative overflow-hidden bg-muted px-6 pt-16 pb-12">
            <span aria-hidden data-ornament="" className={`absolute top-6 right-[12%] h-24 w-48 ${CLOUD}`} />
            <div className="relative mx-auto max-w-5xl">
              <p className="site-heading text-5xl sm:text-7xl">{brand}</p>
              {note && <p className="site-heading mt-3 text-lg italic">{note}</p>}
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 sm:grid-cols-[1fr_2fr]">
            {address && <p className="whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <li key={i} className="border-t border-current/30 pt-2">
                    <p className="whitespace-pre-line">{f.value}</p>
                    <p className="site-heading text-sm text-muted-foreground italic">{f.label}</p>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground sm:col-span-2">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "rebus": {
      // Inline editing turns `brand` into a node: split only a plain string (public HTML), else render it as is.
      const words = typeof brand === "string" ? brand.split(/\s+/).filter(Boolean) : null;
      return (
        <footer className="bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto max-w-5xl">
            <p className="site-heading flex flex-wrap items-center gap-3 text-4xl font-bold sm:text-5xl" aria-label={words ? brand : undefined}>
              {words
                ? words.map((w, i) => (
                    <span key={i} aria-hidden className="inline-flex items-center gap-3">
                      {i > 0 && <GlyphIcon name="basket" className="size-10 text-primary" />}
                      {w}
                    </span>
                  ))
                : brand}
            </p>
            {note && <p className="mt-3 text-muted-foreground">{note}</p>}
            <div className="mt-8 grid gap-8 md:grid-cols-[1fr_2fr]">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {facts.map((f, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-[var(--radius)] border border-border p-3">
                      <GlyphIcon name={GLYPHS[(i + 2) % GLYPHS.length]} className="mt-0.5 size-6 shrink-0 text-primary" />
                      <div>
                        <dt className="font-mono text-xs uppercase">{f.label} =</dt>
                        <dd className="whitespace-pre-line">{f.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-1 border-t border-border pt-4 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    }
    case "explicit":
      return (
        <footer className="bg-background px-6 py-16 text-foreground">
          <div className="mx-auto max-w-3xl">
            <p className="text-center text-sm tracking-[0.3em] text-primary uppercase [font-variant:small-caps]">Explicit</p>
            <p className="site-heading mt-3 border-y border-primary/50 py-3 text-center text-5xl">{brand}</p>
            {note && <p className="mt-4 text-center text-muted-foreground italic">{note}</p>}
            <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_1.4fr]">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <ul>
                  {facts.map((f, i) => (
                    <li key={i} className="flex flex-wrap gap-x-2 border-b border-primary/25 py-1.5">
                      <span aria-hidden className="text-primary">¶</span>
                      <span className="text-primary [font-variant:small-caps]">{f.label}</span>
                      <span className="whitespace-pre-line">{f.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    default:
      return footerSites31to35(variant, p, mail);
  }
}
