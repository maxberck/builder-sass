import type { JSX } from "react";
import type { FooterVariant } from "@/components/puck-blocks/footer/Footer";
import { SPEED } from "@/components/puck-blocks/surfaces/cronometro";
import { SCALLOPS } from "@/components/puck-blocks/surfaces/etals";
import { FIELD_CLASSES } from "@/components/puck-blocks/surfaces/foudres";
import { GlyphIcon, GLYPHS } from "@/components/puck-blocks/surfaces/glyphs";
import { SLANT } from "@/components/puck-blocks/surfaces/toasts";
import { type FooterContext } from "./context";

// Footer layouts: Brutalisme, Color block, Bauhaus / Constructivisme, Avant-garde, Pop / Memphis.
// fields    = Colour Field: three stacked fields (straw, kriek, night) carrying brand, facts and the address.
// halfsplit = brand half / data half
// construct = Bauhaus: 6px top rule, uppercase brand, facts in a hard grid marked circle / square / triangle.
// agitprop  = Constructivism: red slanted plate with the brand, facts in black blocks on a diagonal rule.
// stipple   = Pointillism: brand built from dots over a fading dot field, facts marked by single dots.
// paradox  = Surrealism: day-sky band with one cloud, brand in a didone, `note` as the italic caption, facts as captioned plates.
// speed     = Futurism: speed-line band, oblique brand, facts as fast italic rows.
// facet     = Cubism: angular shard band, brand in two weights, facts in a grid of slanted cells.
// cutout     = Fauvism: a scalloped awning edge in three unmixed colours, brand on the yellow field, facts on flat chips.
// rebus    = Rebus: brand split by a pictogram, facts as pictogram + label = value.

const SHAPES = ["rounded-full bg-primary", "bg-muted ring-1 ring-current/30", "bg-ring [clip-path:polygon(50%_0,100%_100%,0_100%)]"];
const DOTS = "bg-[radial-gradient(circle,var(--primary)_1.6px,transparent_2px)] bg-[length:9px_9px]";
const DOT_TYPE = "bg-[radial-gradient(circle,var(--primary)_2.4px,transparent_2.8px)] bg-[length:7px_7px]";
// One flat cloud: four overlapping circles on the sky band.
const CLOUD = "bg-[radial-gradient(circle_at_30%_60%,var(--card)_22%,transparent_23%),radial-gradient(circle_at_50%_40%,var(--card)_28%,transparent_29%),radial-gradient(circle_at_70%_60%,var(--card)_22%,transparent_23%),radial-gradient(ellipse_at_50%_75%,var(--card)_40%,transparent_41%)]";

export function footerBold(variant: FooterVariant, { brand, note, facts, address, tail, b, addr, legal, mail, text }: FooterContext): JSX.Element | null {
  switch (variant) {
    // Color block
    case "fields":
      return (
        <footer className="grid gap-2 bg-background px-3 py-3 text-foreground sm:px-6">
          <div className={`px-6 py-10 sm:px-10 ${FIELD_CLASSES.paille}`}>
            <p className="site-heading text-5xl leading-none sm:text-7xl">{brand}</p>
            {note && <p className="mt-4 max-w-xl">{note}</p>}
          </div>
          {facts.length > 0 && (
            <dl className={`grid gap-x-10 gap-y-4 px-6 py-8 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 ${FIELD_CLASSES.griotte}`}>
              {facts.map((f, i) => (
                <div key={i}>
                  <dt className="text-xs tracking-[0.2em] uppercase opacity-80">{f.label}</dt>
                  <dd className="mt-1 whitespace-pre-line">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className={`px-6 pt-6 pb-8 sm:px-10 ${FIELD_CLASSES.nuit}`}>
            {address && <p className="whitespace-pre-line">{address}</p>}
            {tail("text-muted-foreground")}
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
            <div className="mt-8">{legal()}</div>
          </div>
        </footer>
      );
    // Bauhaus / Constructivisme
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
    // Avant-garde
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
    // Pop / Memphis
    case "stamp":
      // Memphis: brand in a round, dashed, tilted stamp; facts as outlined pills.
      return (
        <footer className="overflow-hidden bg-card px-6 py-14 text-card-foreground">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 lg:flex-row lg:items-center">
            {brand && (
              <p className="site-heading grid size-44 shrink-0 -rotate-6 place-items-center rounded-full border-4 border-dashed border-foreground bg-primary p-4 text-center text-2xl leading-tight text-primary-foreground">
                {brand}
              </p>
            )}
            <div className="min-w-0 flex-1 text-center lg:text-left">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <ul className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
                  {facts.map((f, i) => (
                    <li key={i} className="rounded-full border-2 border-foreground bg-background px-4 py-1.5 text-sm text-foreground">
                      <strong>{f.label}</strong> {f.value}
                    </li>
                  ))}
                </ul>
              )}
              {note && <p className="site-heading mt-5 text-lg">{note}</p>}
              <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm lg:justify-start">
                {mail}
                <p>{text}</p>
              </div>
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
    default:
      return null;
  }
}
