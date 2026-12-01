import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { TAZHIB } from "@/components/puck-blocks/surfaces/advieh";
import { Shield } from "@/components/puck-blocks/surfaces/armorial";
import { TILEWORK, TileCorners } from "@/components/puck-blocks/surfaces/azulejos";
import { Ear } from "@/components/puck-blocks/surfaces/herbier";
import { Seal } from "@/components/puck-blocks/surfaces/kigo";
import { MORRIS } from "@/components/puck-blocks/surfaces/orchard";
import { Scene, ToileField } from "@/components/puck-blocks/surfaces/pastorale";
import { Scroll } from "@/components/puck-blocks/surfaces/salon";
import { Rosette, SCALLOP } from "@/components/puck-blocks/surfaces/tree";
import { type FooterContext } from "./context";

// Footer layouts: Classique / Art déco, Art nouveau / Botanique, Baroque / Luxe, Gothique / Héraldique, Folk / Artisanat, Japonais / Wabi-sabi.
// pediment  = Neoclassical: brand carved in a triangular pediment, facts between fluted column shafts, stepped base.
// morris    = Arts & Crafts: hand-printed leaf band, brand in a double-ruled panel, facts in a printed two-column list.
// herbarium  = Botanical illustration: a specimen sheet — drawn ear, brand in italics, facts as a ruled herbarium label.
// toile      = Toile de Jouy: the toile repeat with two oval vignettes, brand in madder, facts in italic pairs.
// etiquette = Luxury Typography: a wine label, spaced caps in a gold double hairline, facts in hairline columns.
// jali     = Filigree: pierced-lattice band in gold, brand centred between hairlines, facts under arched niches.
// velvet   = Baroque: crimson curtain band with a gold fringe, brand between C-scrolls, facts in gilt-ruled columns.
// explicit = Gothic: manuscript closing, « Explicit » rubric, brand between hairlines, facts as ruled ¶ lines.
// heraldic   = Heraldry: brand on a motto ribbon over a row of shields, facts as an armorial roll on sable.
// kilim     = Bohemian: woven zigzag band, loose two-column facts, fringe at the bottom edge.
// azulejo   = Azulejo: a glazed tile band, brand in cobalt, facts in tiles with corner quarter-circles.
// wycinanki = Folk Art: scalloped cut-paper band in red, rosette, facts in symmetric pairs.
// tazhib     = Persian Miniature: brand centred in a gold-ruled lapis panel, facts in a symmetric gold-ruled row.
// seal       = Ukiyo-e: keyline frame, brand set vertically beside its red seal, facts as dated columns.

const ZIGZAG = "h-4 bg-[linear-gradient(135deg,var(--primary)_25%,transparent_25%),linear-gradient(225deg,var(--primary)_25%,transparent_25%)] bg-[length:16px_16px]";
const LATTICE = "h-5 bg-[radial-gradient(circle_at_50%_100%,transparent_5px,var(--ring)_5.5px,var(--ring)_6.5px,transparent_7px),radial-gradient(circle,var(--ring)_1.5px,transparent_2px)] bg-[length:18px_14px,18px_14px] bg-[position:0_0,9px_2px] opacity-70";
// Curtain: vertical velvet folds in primary, then a gold fringe of small arches in ring.
const FOLDS = "h-10 bg-[repeating-linear-gradient(90deg,var(--primary)_0_22px,color-mix(in_oklab,var(--primary)_70%,black)_22px_30px,var(--primary)_30px_44px)]";
const FRINGE = "h-3 bg-[radial-gradient(circle_at_50%_0,var(--ring)_5px,transparent_5.5px)] bg-[length:12px_12px]";

export function footerHeritage(variant: FooterVariant, { brand, note, address, facts, mail, text, tail }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Classique / Art déco
    case "plaque":
      // Symmetric engraved plaque: double frame on a centered axis.
      return (
        <footer className="bg-muted px-6 py-16 text-foreground">
          <div className="mx-auto max-w-3xl border-4 border-double border-foreground/60 p-1.5">
            <div className="border border-foreground/40 px-6 py-10 text-center">
              {brand && <p className="site-heading text-3xl uppercase tracking-[0.12em] sm:text-4xl">{brand}</p>}
              {note && <p className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">{note}</p>}
              {address && <p className="mt-6 whitespace-pre-line text-sm">{address}</p>}
              {facts.length > 0 && (
                <dl className="mx-auto mt-6 grid max-w-md gap-3 border-y border-foreground/30 py-4 text-sm sm:grid-cols-2">
                  {facts.map((f, i) => (
                    <div key={i}>
                      <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{f.label}</dt>
                      <dd className="whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {mail && <p className="mt-6 text-sm">{mail}</p>}
              <p className="mt-6 text-xs text-muted-foreground">{text}</p>
            </div>
          </div>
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
    // Art nouveau / Botanique
    case "frieze":
      // Art Nouveau: a whiplash curve as the top edge, a mosaic band, facts joined by fleurons.
      return (
        <footer className="bg-muted text-foreground">
          <svg aria-hidden viewBox="0 0 1440 48" preserveAspectRatio="none" data-ornament="" className="block h-8 w-full bg-background text-muted sm:h-12">
            <path d="M0 48V30C180 4 300 44 480 26S780 0 960 22s300 26 480-6v32Z" fill="currentColor" />
          </svg>
          <div aria-hidden data-ornament="" className="site-mosaic h-2" />
          <div className="mx-auto max-w-4xl px-6 py-14 text-center">
            {brand && <p className="site-heading text-4xl sm:text-5xl">{brand}</p>}
            {address && <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 flex flex-wrap justify-center gap-x-3 gap-y-2 text-sm">
                {facts.map((f, i) => (
                  <div key={i} className="flex items-baseline gap-2">
                    {i > 0 && <span aria-hidden className="text-primary">❦</span>}
                    <dt className="site-heading italic">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading mt-8 italic text-muted-foreground">{note}</p>}
            {mail && <p className="mt-6 text-sm">{mail}</p>}
            <p className="mt-4 text-xs text-muted-foreground">{text}</p>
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
    case "herbarium":
      return (
        <footer className="border-t border-border bg-card px-6 py-16 text-card-foreground">
          <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-[6rem_1fr]">
            <Ear shape="epeautre" className="mx-auto h-40 w-16 text-primary sm:h-56 sm:w-24" />
            <div>
              <p className="site-heading text-5xl italic">{brand}</p>
              {note && <p className="mt-3 max-w-xl text-muted-foreground italic">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-8 max-w-lg border border-current/40 text-sm">
                  {facts.map((f, i) => (
                    <div key={i} className="grid grid-cols-[8rem_1fr] border-b border-current/20 last:border-0">
                      <dt className="border-r border-current/20 px-3 py-1.5 text-xs tracking-[0.15em] uppercase">{f.label}</dt>
                      <dd className="px-3 py-1.5 whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail()}
            </div>
          </div>
        </footer>
      );
    case "toile":
      return (
        <footer className="relative overflow-hidden border-t-4 border-double border-primary bg-card px-6 py-16 text-center text-card-foreground">
          <ToileField />
          <div className="relative mx-auto max-w-4xl">
            <div className="flex items-center justify-center gap-6">
              <div className="hidden w-32 rounded-[50%] border-2 border-primary px-3 py-4 sm:block"><Scene kind="barn" className="h-auto w-full" /></div>
              <p className="site-heading text-5xl text-primary sm:text-6xl">{brand}</p>
              <div className="hidden w-32 rounded-[50%] border-2 border-primary px-3 py-4 sm:block"><Scene kind="cow" className="h-auto w-full" /></div>
            </div>
            {note && <p className="mx-auto mt-4 max-w-lg italic">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 grid max-w-2xl gap-x-10 gap-y-2 text-left sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="flex justify-between gap-4 border-b border-dotted border-primary/50 py-1">
                    <dt className="italic">{f.label}</dt>
                    <dd className="text-right whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail()}</div>
          </div>
        </footer>
      );
    // Baroque / Luxe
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
    // Gothique / Héraldique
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
    case "heraldic":
      return (
        <footer className="border-t-4 border-double border-primary bg-background px-6 py-16 text-center text-foreground">
          <div className="mx-auto max-w-5xl">
            <div aria-hidden className="flex justify-center gap-4">
              {(["parti", "ecartele", "chevron"] as const).map((d, i) => <Shield key={d} division={d} pair={i} uid={`foot-${i}`} className="h-auto w-12" />)}
            </div>
            <div className="mx-auto mt-4 w-fit bg-primary px-10 py-2 text-primary-foreground [clip-path:polygon(0_0,100%_0,94%_50%,100%_100%,0_100%,6%_50%)]">
              <p className="site-heading text-4xl">{brand}</p>
            </div>
            {note && <p className="mx-auto mt-4 max-w-lg italic text-muted-foreground">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 grid max-w-3xl gap-px border border-border bg-border text-left sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="bg-card px-4 py-3 text-card-foreground">
                    <dt className="text-xs tracking-[0.25em] text-primary uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail()}</div>
          </div>
        </footer>
      );
    // Folk / Artisanat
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
    case "tazhib":
      return (
        <footer className="bg-background px-6 py-16 text-foreground">
          <div className={`mx-auto max-w-4xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 ${TAZHIB}`}>
            <p className="site-heading text-5xl sm:text-6xl">{brand}</p>
            {note && <p className="mx-auto mt-3 max-w-lg opacity-90">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-10 gap-y-4 border-y-4 border-double border-ring py-4">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs tracking-[0.3em] uppercase opacity-80">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="flex justify-center">{tail("opacity-85")}</div>
          </div>
        </footer>
      );
    // Japonais / Wabi-sabi
    case "ember":
      // Wabi Sabi: a short ember line and one quiet row, flush left, lots of dark air.
      return (
        <footer className="bg-background px-6 pt-20 pb-10 text-foreground">
          <div className="mx-auto max-w-5xl">
            <span aria-hidden className="block h-0.5 w-16 bg-primary" />
            <div className="mt-6 flex flex-col gap-x-10 gap-y-3 text-sm lg:flex-row lg:items-baseline">
              {brand && <p className="site-heading text-2xl">{brand}</p>}
              {address && <p className="whitespace-pre-line text-muted-foreground">{address}</p>}
              {facts.map((f, i) => (
                <p key={i} className="text-muted-foreground"><span className="text-foreground">{f.label}</span> {f.value}</p>
              ))}
            </div>
            {note && <p className="site-heading mt-10 max-w-md text-lg text-muted-foreground">{note}</p>}
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1 text-xs text-muted-foreground">
              <p>{text}</p>
              {mail}
            </div>
          </div>
        </footer>
      );
    case "seal":
      return (
        <footer className="bg-muted px-6 py-14 text-foreground">
          <div className="mx-auto grid max-w-6xl gap-8 border-[3px] border-foreground p-6 sm:grid-cols-[auto_1fr] sm:p-10">
            <div className="flex items-start gap-3">
              <p className="site-heading text-4xl sm:[writing-mode:vertical-rl]">{brand}</p>
              <Seal letter={(typeof brand === "string" && brand.slice(0, 1)) || "S"} />
            </div>
            <div>
              {note && <p className="max-w-xl">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                  {facts.map((f, i) => (
                    <div key={i} className="border-l-2 border-ring pl-3">
                      <dt className="text-xs tracking-[0.2em] text-muted-foreground uppercase">{f.label}</dt>
                      <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail()}
            </div>
          </div>
        </footer>
      );
    default:
      return null;
  }
}
