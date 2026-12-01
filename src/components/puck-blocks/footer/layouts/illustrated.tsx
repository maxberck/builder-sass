import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { Character } from "@/components/puck-blocks/surfaces/cast";
import { STEPS } from "@/components/puck-blocks/surfaces/glyphs";
import { RINGS } from "@/components/puck-blocks/surfaces/lineup";
import { BURST } from "@/components/puck-blocks/surfaces/planche";
import { stripes } from "@/components/puck-blocks/surfaces/quarts";
import { Face } from "@/components/puck-blocks/surfaces/stickers";
import { Drips, TallyGroup } from "@/components/puck-blocks/surfaces/tally";
import { type FooterContext } from "./context";

// Footer layouts: Cartoon / BD, Pixel art, Graffiti / Punk, Op art / Psychédélique.
// comic    = Pop Art: the last panel of the page — « Fin » in a burst, facts as yellow caption boxes on the black gutter.
// mascot   = Kawaii: brand beside a round face, facts as soft pills on a pastel band, wavy top edge.
// iris      = Anthropomorphic: the closing iris — brand in a round opening on the ink field, a character waving, facts on chips.
// hud      = Pixel Art: score bar in a stepped frame, facts as HUD counters, `note` as the ▶ prompt.
// spray    = Graffiti: brand sprayed with drips on the dark wall, facts stencilled with tally marks as bullets.
// groove    = Psychedelia: vibrating ring band, brand with an offset second ink, facts as round pills.
// moire      = Op Art: a band of tightening stripes, brand in wide caps, facts in black-and-white alternating cells.

// Wavy top edge for the pastel band (scallops in the background colour).
const WAVE = "h-4 bg-[radial-gradient(circle_at_50%_0,var(--background)_10px,transparent_10.5px)] bg-[length:24px_16px]";

export function footerIllustrated(variant: FooterVariant, { brand, note, address, facts, mail, text, tail }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Cartoon / BD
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
    // Pixel art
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
    // Graffiti / Punk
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
    // Op art / Psychédélique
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
    default:
      return null;
  }
}
