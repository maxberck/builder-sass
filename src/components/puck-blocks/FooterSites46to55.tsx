import type { JSX, ReactNode } from "react";
import type { FooterProps, FooterVariant } from "./Footer";
import { SCALLOPS } from "./Etals";
import { Ear } from "./Herbier";
import { TAZHIB } from "./Advieh";
import { stripes } from "./Quarts";
import { STEPS } from "./Pose";
import { Seal } from "./Kigo";
import { GOUGE, Fish } from "./Criee";
import { Scene, ToileField } from "./Pastorale";
import { FIELDS } from "./Affiches";
import { Shield } from "./Armorial";
import { footerSites56to65 } from "./FooterSites56to65";

// Footers for sites 46-55 (uxplanet-style-architect §2, column 5). FooterSites36to45.tsx chains here from its default.
// cutout     = Fauvism: a scalloped awning edge in three unmixed colours, brand on the yellow field, facts on flat chips.
// herbarium  = Botanical illustration: a specimen sheet — drawn ear, brand in italics, facts as a ruled herbarium label.
// tazhib     = Persian Miniature: brand centred in a gold-ruled lapis panel, facts in a symmetric gold-ruled row.
// moire      = Op Art: a band of tightening stripes, brand in wide caps, facts in black-and-white alternating cells.
// cyanotype  = Cyanotype: the exposure strip as a band, brand in italics on the Prussian field, facts as a pinned print list.
// seal       = Ukiyo-e: keyline frame, brand set vertically beside its red seal, facts as dated columns.
// relief     = Linocut: a carved black block with a fish cut out, brand in paper white, facts as gouged rows.
// toile      = Toile de Jouy: the toile repeat with two oval vignettes, brand in madder, facts in italic pairs.
// platform   = Plakatstil: a departures board (black, mono) under a poster-colour stripe, brand in huge caps.
// heraldic   = Heraldry: brand on a motto ribbon over a row of shields, facts as an armorial roll on sable.

export function footerSites46to55(variant: FooterVariant, p: FooterProps, mail: ReactNode): JSX.Element | null {
  const { brand, address, text, note } = p;
  const facts = p.facts ?? [];
  const tail = (cls = "text-muted-foreground") => (
    <div className={`mt-8 flex flex-wrap gap-x-6 gap-y-1 text-sm ${cls}`}>
      {mail}
      <p>{text}</p>
    </div>
  );
  switch (variant) {
    case "cutout":
      return (
        <footer className="bg-muted text-muted-foreground">
          <div aria-hidden className="grid grid-cols-3">
            <span data-ornament="" className={`h-5 bg-primary ${SCALLOPS}`} />
            <span data-ornament="" className={`h-5 bg-ring ${SCALLOPS}`} />
            <span data-ornament="" className={`h-5 bg-foreground ${SCALLOPS}`} />
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-6xl leading-none text-primary sm:text-7xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 flex flex-wrap gap-3">
                {facts.map((f, i) => (
                  <div key={i} className={`rounded-[var(--radius)] px-4 py-2 ${i % 2 ? "bg-ring text-background" : "bg-card text-card-foreground"}`}>
                    <dt className="text-xs font-semibold uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail("text-muted-foreground")}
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
    case "moire":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden className="grid h-14 grid-cols-4 border-y-2 border-foreground">
            {[16, 12, 8, 5].map((px) => <span key={px} data-ornament="" style={stripes(px)} />)}
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-4xl font-bold uppercase sm:text-6xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid border-2 border-foreground sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className={`px-4 py-3 ${i % 2 ? "bg-foreground text-background" : "bg-card text-card-foreground"}`}>
                    <dt className="text-xs font-bold tracking-[0.2em] uppercase">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
          </div>
        </footer>
      );
    case "cyanotype":
      return (
        <footer className="bg-card text-card-foreground">
          <div aria-hidden className="grid h-6 grid-cols-6">
            {STEPS.map((s, k) => <span key={k} className={s} />)}
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl italic sm:text-6xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl text-muted-foreground">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2">
                {facts.map((f, i) => (
                  <div key={i} className="flex justify-between gap-4 border-b border-border pb-2">
                    <dt className="text-sm tracking-[0.15em] uppercase">{f.label}</dt>
                    <dd className="text-right whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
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
    case "relief":
      return (
        <footer className="relative overflow-hidden bg-foreground px-6 py-16 text-background">
          <div aria-hidden data-ornament="" className={`absolute inset-0 opacity-15 ${GOUGE}`} />
          <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <Fish shape="long" className="h-20 w-28" />
              <p className="site-heading mt-3 text-5xl sm:text-6xl">{brand}</p>
              {note && <p className="mt-3 max-w-md opacity-90">{note}</p>}
              {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            </div>
            <div>
              {facts.length > 0 && (
                <dl className="divide-y-2 divide-dashed divide-background/40 border-y-2 border-background">
                  {facts.map((f, i) => (
                    <div key={i} className="flex justify-between gap-4 py-2.5">
                      <dt className="font-bold uppercase">{f.label}</dt>
                      <dd className="text-right whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {tail("opacity-85")}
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
    case "platform":
      return (
        <footer className="bg-background text-foreground">
          <div aria-hidden className="grid h-4 grid-cols-4">
            {FIELDS.map((f) => <span key={f} className={f} />)}
          </div>
          <div className="mx-auto max-w-6xl px-6 py-14">
            <p className="site-heading text-5xl leading-none uppercase sm:text-7xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
            {address && <p className="mt-3 whitespace-pre-line">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-8 border-[3px] border-foreground bg-foreground font-mono text-sm text-background">
                {facts.map((f, i) => (
                  <div key={i} className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-4 border-b border-background/25 px-4 py-2 last:border-0">
                    <dt className="font-bold uppercase">{f.label}</dt>
                    <dd className="whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tail()}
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
    default:
      return footerSites56to65(variant, p, mail);
  }
}
