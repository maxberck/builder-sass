import type { JSX } from "react";
import { Ctas } from "@/components/puck-blocks/hero/HeroParts";
import type { HeroLayout } from "@/components/puck-blocks/hero/ShowcaseHero";
import { Character } from "@/components/puck-blocks/surfaces/cast";
import { STEPS } from "@/components/puck-blocks/surfaces/glyphs";
import { RINGS } from "@/components/puck-blocks/surfaces/lineup";
import { Balloon, BURST } from "@/components/puck-blocks/surfaces/planche";
import { stripes } from "@/components/puck-blocks/surfaces/quarts";
import { Face } from "@/components/puck-blocks/surfaces/stickers";
import { Drips } from "@/components/puck-blocks/surfaces/tally";
import { type HeroContext } from "./context";

/* eslint-disable @next/next/no-img-element -- arbitrary client URLs */
// ShowcaseHero layouts: Cartoon / BD, Pixel art, Graffiti / Punk, Op art / Psychédélique.
// panel   = Pop Art: the first screen as a comic page — name in a starburst panel with the CTAs, the photo panel with `subheading`
//           in a speech balloon, `board` in the yellow caption box.
// bubble  = Kawaii: photo in a soft blob with two bunny ears and a face sticker, `board` as pastel chips (out of the oven at…).
// iris      = Anthropomorphic: an old-cartoon iris (round opening on an ink field) on the photo, the name on a title-card
//             banner, a rubber-hose vegetable at the edge, `board` as today's chips.
// arcade    = Pixel Art: the photo drawn in big pixels (a 56 px copy, image-rendering: pixelated) inside a stepped frame, `board` as
//             a HUD row (label / value).
// wall    = Graffiti: full-bleed photo of a wall, the name sprayed huge with drips, `board` as stencilled times (an `overlay` Navbar
//           may sit above it).
// swirl     = Psychedelia: round photo at the centre of vibrating rings on the night field (an `overlay` Navbar may sit above).
// moire      = Op Art: black-and-white stripes that bend around a round photo, the name in wide caps, `board` as the night's
//              hours on striped tabs.

/** Unsplash URLs get a tiny copy (pixel art by scaling it up); any other URL is returned as is (shown sharp). */
export function pixelSrc(url: string): string {
  if (!/^https:\/\/images\.unsplash\.com\//.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set("w", "56");
  u.searchParams.set("h", "42");
  u.searchParams.set("fit", "crop");
  return u.toString();
}

export function heroIllustrated(layout: HeroLayout, { t, img, p, lines }: HeroContext): JSX.Element | null {
  switch (layout) {
    // Cartoon / BD
    case "panel":
      return (
        <section className={`px-4 py-8 sm:px-6 sm:py-14 ${t.section}`}>
          <div className={`mx-auto grid max-w-6xl gap-3 border-4 border-foreground bg-foreground p-3 ${img ? "lg:grid-cols-[1fr_1.4fr] lg:grid-rows-[auto_1fr]" : ""}`}>
            <div className="relative overflow-hidden bg-muted p-6 text-foreground sm:p-8">
              {p.badge && <p className="w-fit bg-background px-2 py-0.5 text-sm font-bold uppercase">{p.badge}</p>}
              {/* The name sits on a flat burst; the h1 keeps its text. */}
              <div className="relative mt-4">
                <span aria-hidden data-ornament="" className={`absolute -inset-4 bg-primary ${BURST}`} />
                <h1 className="relative px-2 py-8 text-center text-5xl leading-none tracking-wide text-primary-foreground uppercase sm:text-8xl">{p.heading}</h1>
              </div>
              <Ctas p={p} />
            </div>
            {img && (
              <div className="motion-media relative min-h-64 overflow-hidden bg-background lg:row-span-2">
                <img src={img.url} alt={img.alt} className="absolute inset-0 size-full object-cover" />
                {p.subheading && <Balloon className="relative m-4 sm:m-6">{p.subheading}</Balloon>}
              </div>
            )}
            {(lines.length > 0 || (!img && p.subheading)) && (
              <div className="bg-background p-5 text-foreground">
                {!img && p.subheading && <p className="mb-3 text-pretty">{p.subheading}</p>}
                {lines.length > 0 && (
                  <dl className="w-fit border-[3px] border-foreground bg-muted px-4 py-3">
                    {lines.map((l, i) => (
                      <div key={i} className="flex flex-wrap gap-x-2 font-semibold">
                        <dt className="uppercase">{l.name}</dt>
                        <dd className="whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </div>
        </section>
      );
    case "bubble":
      return (
        <section className={`px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16" : "text-center"}`}>
            {img && (
              <div className="relative mx-auto w-full max-w-[17rem] pt-10 sm:max-w-sm lg:max-w-md">
                {/* Two bunny ears behind the blob (decorative). */}
                <span aria-hidden className="absolute top-0 left-[22%] h-24 w-12 -rotate-12 rounded-full border-[6px] border-background bg-muted" />
                <span aria-hidden className="absolute top-0 right-[22%] h-24 w-12 rotate-12 rounded-full border-[6px] border-background bg-muted" />
                <div className="motion-media relative overflow-hidden rounded-[46%_54%_52%_48%/55%_45%_55%_45%] border-[6px] border-background outline-2 outline-border">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
                <span aria-hidden className="absolute -bottom-3 left-1/2 grid -translate-x-1/2 place-items-center rounded-full border-4 border-background bg-card px-4 py-2 text-foreground">
                  <Face />
                </span>
              </div>
            )}
            <div>
              {p.badge && <p className={`w-fit rounded-full bg-muted px-4 py-1 text-sm text-foreground ${img ? "" : "mx-auto"}`}>{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-tight text-balance sm:text-7xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-4 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-8 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-border bg-card px-4 py-1.5 text-sm text-card-foreground">
                      {l.name} <span className="text-muted-foreground tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      );
    case "iris":
      return (
        <section className={`px-6 py-10 sm:py-16 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14" : "text-center"}`}>
            <div className={img ? "order-2 lg:order-1" : ""}>
              {p.badge && <p className={`w-fit rounded-full border-2 border-current px-3 py-0.5 text-sm font-semibold uppercase ${img ? "" : "mx-auto"}`}>{p.badge}</p>}
              {/* Title card: the name on a banner with notched ends. */}
              <div className={`mt-4 w-fit max-w-full border-[3px] border-foreground bg-primary px-3 sm:px-6 py-3 text-primary-foreground [clip-path:polygon(0_0,100%_0,96%_50%,100%_100%,0_100%,4%_50%)] ${img ? "" : "mx-auto"}`}>
                <h1 className="px-2 text-4xl leading-none tracking-wide uppercase sm:px-4 sm:text-7xl">{p.heading}</h1>
              </div>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-7 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-foreground bg-card px-3 py-1 text-sm text-card-foreground">
                      <strong className="font-semibold">{l.name}</strong> <span className="tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="relative order-1 mx-auto w-full max-w-[12rem] sm:max-w-sm lg:order-2 lg:max-w-md">
                {/* The iris: an ink field with a round opening on the photo (small on phones: name + CTA stay in the first screen). */}
                <div className="rounded-[var(--radius)] bg-foreground p-3 sm:p-8">
                  <div className="motion-media overflow-hidden rounded-full border-4 border-card">
                    <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  </div>
                </div>
                <Character body="long" fill={0} className="absolute -bottom-4 -left-10 h-20 w-16 text-foreground sm:-bottom-6 sm:h-36 sm:w-32" />
              </div>
            )}
          </div>
        </section>
      );
    // Pixel art
    case "arcade":
      return (
        <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]" : ""}`}>
            <div>
              {p.badge && <p className="inline-block bg-primary px-2 py-1 font-mono text-xs text-primary-foreground uppercase">{p.badge}</p>}
              <h1 className="mt-5 text-6xl leading-[0.9] break-words sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-6 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
            </div>
            {(img || lines.length > 0) && (
              <figure className="m-3">
                {img && (
                  <div className={`motion-media overflow-hidden ${STEPS}`}>
                    <img src={pixelSrc(img.url)} alt={img.alt} className="aspect-[4/3] w-full object-cover [image-rendering:pixelated]" />
                  </div>
                )}
                {lines.length > 0 && (
                  <dl className={`mt-7 grid grid-cols-2 gap-px bg-border font-mono text-sm sm:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] ${STEPS}`}>
                    {lines.map((l, i) => (
                      <div key={i} className="bg-card px-3 py-2 text-card-foreground">
                        <dt className="text-xs text-ring uppercase">{l.name}</dt>
                        <dd className="site-heading text-xl whitespace-pre-line tabular-nums">{l.price}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </figure>
            )}
          </div>
        </section>
      );
    // Graffiti / Punk
    case "wall":
      if (!img) return null;
      return (
        <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden px-6 pt-28 pb-14 text-white sm:pb-20">
          <img src={img.url} alt={img.alt} className="absolute inset-0 -z-20 size-full object-cover" />
          {/* Same 55% scrim floor as "overlay": white text stays >= 4.7:1 on any photo. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="mx-auto w-full max-w-6xl">
            {p.badge && <p className="w-fit border-2 border-white px-2 py-0.5 font-mono text-xs tracking-[0.3em] uppercase">{p.badge}</p>}
            <h1 className="mt-4 text-7xl leading-[0.9] break-words [text-shadow:5px_5px_0_var(--primary)] sm:text-[min(var(--site-cap,99rem),9rem)]">{p.heading}</h1>
            <Drips className="max-w-md text-primary" />
            {p.subheading && <p className="mt-4 max-w-xl text-lg text-pretty">{p.subheading}</p>}
            <Ctas p={p} />
            {lines.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2 font-mono text-sm uppercase">
                {lines.map((l, i) => (
                  <li key={i} className="border-2 border-dashed border-white/80 px-3 py-1.5 tracking-[0.2em]">
                    {l.name} <span className="text-primary">{l.price}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    // Op art / Psychédélique
    case "swirl":
      return (
        <section className={`relative overflow-hidden px-6 pt-24 pb-14 sm:pt-28 sm:pb-20 ${t.section}`}>
          <div className={`mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : "text-center"}`}>
            {img && (
              <div data-ornament="shape" className={`mx-auto w-full max-w-[15rem] rounded-full p-5 sm:max-w-sm sm:p-8 ${RINGS}`}>
                <div className="motion-media overflow-hidden rounded-full border-4 border-background">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                </div>
              </div>
            )}
            <div className="min-w-0">
              {p.badge && <p className="text-sm tracking-[0.35em] text-ring uppercase">{p.badge}</p>}
              <h1 className="mt-3 text-6xl leading-[0.95] break-words text-primary [text-shadow:4px_4px_0_var(--ring)] sm:text-8xl">{p.heading}</h1>
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted} ${img ? "" : "mx-auto"}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} center={!img} />
              {lines.length > 0 && (
                <ul className={`mt-8 flex flex-wrap gap-2 ${img ? "" : "justify-center"}`}>
                  {lines.map((l, i) => (
                    <li key={i} className="rounded-full border-2 border-ring px-4 py-1 text-sm">
                      {l.name} <span className="text-primary tabular-nums">{l.price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      );
    case "moire":
      return (
        <section className={`relative overflow-hidden px-6 py-12 sm:py-20 ${t.section}`}>
          <div className={`relative mx-auto max-w-6xl ${img ? "grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" : ""}`}>
            <div className="min-w-0">
              {p.badge && <p className="w-fit border-2 border-foreground bg-card px-3 py-1 text-sm font-bold tracking-[0.2em] uppercase">{p.badge}</p>}
              <h1 className="mt-4 text-5xl leading-none font-bold break-words uppercase sm:text-7xl">{p.heading}</h1>
              <span aria-hidden data-ornament="" className="mt-4 block h-4 w-2/3 border-2 border-foreground" style={stripes(8, 0)} />
              {p.subheading && <p className={`mt-5 max-w-md text-lg text-pretty ${t.muted}`}>{p.subheading}</p>}
              <Ctas p={p} onPrimary={p.tone === "primary"} />
              {lines.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {lines.map((l, i) => (
                    <li key={i} className="flex border-2 border-foreground text-sm">
                      <span aria-hidden data-ornament="" className="w-3" style={stripes(4, 0)} />
                      <span className="bg-card px-3 py-1 font-bold uppercase">{l.name} <span className="font-mono font-normal tabular-nums">{l.price}</span></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {img && (
              <div className="relative order-first mx-auto grid w-full max-w-[12rem] place-items-center sm:max-w-md lg:order-none">
                {/* Two stripe fields at a slight angle: the moiré around the lens. */}
                <div aria-hidden data-ornament="" className="absolute inset-0 rounded-full border-2 border-foreground" style={stripes(10)} />
                <div aria-hidden data-ornament="" className="absolute inset-0 rotate-[8deg] rounded-full opacity-60 mix-blend-multiply" style={stripes(10)} />
                <div className="motion-media relative m-[16%] overflow-hidden rounded-full border-4 border-foreground">
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover grayscale contrast-125" />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    default:
      return null;
  }
}
