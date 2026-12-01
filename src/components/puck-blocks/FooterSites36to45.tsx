import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";
import { MIST } from "./Spectrum";
import { Character } from "./Cast";
import { SLANT } from "./Toasts";
import { TILEWORK, TileCorners } from "./Azulejos";
import { SPEED } from "./Cronometro";
import { OVERPRINT } from "./Zine";
import { Rosette, SCALLOP } from "./Tree";
import { MORRIS } from "./Orchard";
import { RINGS } from "./Lineup";
import { footerSites46to55 } from "./FooterSites46to55";

// Footers for sites 36-45 (uxplanet-style-architect §2, column 5). FooterSites31to35.tsx chains here from its default.
// mist      = Ethereal: the page fades into a pale band, thin brand, facts floating in one airy row.
// iris      = Anthropomorphic: the closing iris — brand in a round opening on the ink field, a character waving, facts on chips.
// agitprop  = Constructivism: red slanted plate with the brand, facts in black blocks on a diagonal rule.
// azulejo   = Azulejo: a glazed tile band, brand in cobalt, facts in tiles with corner quarter-circles.
// speed     = Futurism: speed-line band, oblique brand, facts as fast italic rows.
// overprint = Risograph: brand overprinted in two inks off-register, facts as stamped rows on the riso paper.
// wycinanki = Folk Art: scalloped cut-paper band in red, rosette, facts in symmetric pairs.
// morris    = Arts & Crafts: hand-printed leaf band, brand in a double-ruled panel, facts in a printed two-column list.
// groove    = Psychedelia: vibrating ring band, brand with an offset second ink, facts as round pills.
// facet     = Cubism: angular shard band, brand in two weights, facts in a grid of slanted cells.

export function footerSites36to45(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  const tail = (cls = "text-muted-foreground") => (
    <div className={`mt-8 flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  switch (variant) {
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
    case "iris":
      return (
        <footer className="bg-foreground px-6 py-16 text-background">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[auto_1fr]">
            <div className="relative mx-auto grid size-56 place-items-center rounded-full bg-background text-foreground">
              <p className="site-heading px-6 text-center text-4xl leading-none uppercase">{brand}</p>
              <Character body="round" fill={1} className="absolute -right-6 -bottom-4 h-24 w-20 text-foreground" />
            </div>
            <div>
              <p className="site-heading text-2xl uppercase">C&apos;est tout pour aujourd&apos;hui !</p>
              {note && <p className="mt-2 opacity-85">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-6 flex flex-wrap gap-2">
                  {facts.map((f, i) => (
                    <div key={i} className="rounded-full border-2 border-background px-4 py-1.5 text-sm">
                      <dt className="inline font-semibold uppercase">{f.label}</dt> <dd className="inline whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail("opacity-85")}
            </div>
          </div>
        </footer>
      );
    case "agitprop":
      return (
        <footer className="relative overflow-hidden border-t-8 border-foreground bg-background px-6 py-16 text-foreground">
          <div className="mx-auto max-w-6xl">
            <p data-ornament="shape" className={`site-heading w-fit max-w-full bg-primary px-6 py-3 text-4xl sm:px-10 font-bold text-primary-foreground uppercase sm:text-7xl ${SLANT}`}>{brand}</p>
            {note && <p className="mt-5 max-w-xl text-lg font-semibold uppercase">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="bg-foreground px-4 py-3 text-background">
                    <dt className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    case "azulejo":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden data-ornament="" className={`h-11 border-y-2 border-primary ${TILEWORK}`} />
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl text-primary">{brand}</p>
            {note && <p className="mt-3 max-w-xl text-muted-foreground italic">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid border-t border-l border-primary/40 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="relative border-r border-b border-primary/40 bg-card px-7 py-6 text-center text-card-foreground">
                    <TileCorners />
                    <dt className="text-xs tracking-[0.25em] text-primary uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    case "speed":
      return (
        <footer className="overflow-x-clip bg-foreground text-background">
          <div aria-hidden data-ornament="" className={`h-10 bg-primary text-foreground/40 ${SPEED}`} />
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading -skew-x-12 px-[0.12em] text-6xl font-extrabold uppercase italic sm:text-8xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl italic opacity-85">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 divide-y divide-background/25 border-y border-background/25">
                {facts.map((f, i) => (
                  <div key={i} className="flex flex-wrap justify-between gap-x-6 py-2.5 italic">
                    <dt className="font-semibold uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail("opacity-85")}
          </div>
        </footer>
      );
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
    case "wycinanki":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden className="h-6 bg-primary" />
          <div aria-hidden data-ornament="" className={`bg-primary ${SCALLOP}`} />
          <div className="mx-auto max-w-4xl px-6 py-14 text-center">
            <Rosette className="mx-auto size-16" />
            <p className="site-heading mt-3 text-5xl text-primary">{brand}</p>
            {note && <p className="mx-auto mt-3 max-w-md text-muted-foreground">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 grid max-w-2xl gap-y-3 sm:grid-cols-2 sm:gap-x-10">
                {facts.map((f, i) => (
                  <div key={i} className="flex items-baseline justify-center gap-2 border-b-2 border-dotted border-ring/60 pb-2">
                    <dt className="font-semibold">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail()}</div>
          </div>
        </footer>
      );
    case "morris":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden data-ornament="" className={`h-14 border-y-4 border-double border-foreground/40 ${MORRIS}`} />
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1fr_1.4fr]">
            <div className="border-4 border-double border-foreground/40 bg-card px-6 py-8 text-center text-card-foreground">
              <p className="site-heading text-5xl">{brand}</p>
              {note && <p className="mt-3 italic">{note}</p>}
            </div>
            <div>
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {facts.map((f, i) => (
                    <div key={i} className="border-b border-foreground/25 py-2.5">
                      <dt className="text-sm italic">{f.label}</dt>
                      <dd className="whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail()}
            </div>
          </div>
        </footer>
      );
    case "groove":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className={`h-8 ${RINGS}`} />
          <div className="mx-auto max-w-5xl px-6 py-14 text-center">
            <p className="site-heading text-6xl text-primary [text-shadow:3px_3px_0_var(--ring)] sm:text-7xl">{brand}</p>
            {note && <p className="mx-auto mt-4 max-w-md">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 flex flex-wrap justify-center gap-3">
                {facts.map((f, i) => (
                  <div key={i} className="rounded-full border-2 border-ring px-5 py-2">
                    <dt className="text-xs tracking-[0.25em] text-muted-foreground uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail()}</div>
          </div>
        </footer>
      );
    case "facet":
      return (
        <footer className="bg-muted text-foreground">
          <div aria-hidden data-ornament="" className="h-10 bg-[linear-gradient(115deg,var(--primary)_0_18%,var(--ring)_18%_31%,var(--border)_31%_52%,var(--primary)_52%_60%,var(--card)_60%_78%,var(--ring)_78%)]" />
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl leading-none sm:text-7xl"><span className="font-extrabold">{brand}</span></p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} data-ornament="shape" className="border border-foreground/30 bg-background px-5 py-3 [clip-path:polygon(4%_0,100%_0,96%_100%,0_100%)]">
                    <dt className="text-xs font-semibold tracking-[0.2em] uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    default:
      return footerSites46to55(variant, p, mail);
  }
}
