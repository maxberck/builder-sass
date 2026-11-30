import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { Ctas } from "./HeroParts";
import { moreHero } from "./HeroLayouts";
import { pickVariant, TONES, toneField, variantOptions, type Tone, glue } from "./tones";
import { ItemActions, type Editable } from "./editing";

// Adapted from Astryx "centered-hero" (1 image, wide 16:9) and "gallery-hero" (2+ images, 4:5 grid).
// "overlay": first image full-bleed behind the text, dark scrim, copy bottom-left (ambiance photo).
// "split": copy left, first image right. "editorial": asymmetric, photo bleeds to the right edge over 3/5, light oversized heading left.
// "board": photo + "ardoise du jour" (the `board` lines) as the opening. "spotlight": black field, one small lit photo, vertical name
// (extra images = small dim frames, after 11 Bar). "poster": symmetric framed poster, arched photo, faint fan rays behind (Art Deco).
// Sites 6-10 (One Page Love research, uxplanet-style-architect §4c): "horizon" = huge name over a thin panoramic band + tide times
// (`board`); "diptych" = two photos, one door each, name on the seam (The Devonshire); "entry" = the name as a dictionary entry
// (Nowa); "sheet" = statement paragraph + fact sheet (`board`) + photo row running off the edge (Monte); "pane" = framed column of
// order rows (`board`) beside a tall photo with a status pill (`badge`) and an address card (`note`) (Le Petit Bleu).
const LAYOUTS = [
  ["centered", "Centered"],
  ["overlay", "Full-bleed photo"],
  ["split", "Split (text | photo)"],
  ["editorial", "Editorial (big type, small photo)"],
  ["board", "Chalkboard (photo | today's dishes)"],
  ["spotlight", "Spotlight (dark, one lit photo)"],
  ["poster", "Poster (framed, arched photo)"],
  ["horizon", "Horizon (big name, thin panorama, times)"],
  ["diptych", "Diptych (two photos, two doors)"],
  ["entry", "Dictionary entry"],
  ["sheet", "Fact sheet (statement + facts + photo row)"],
  ["pane", "Pane (framed orders | photo with status)"],
  ["vitrail", "Vitrail (curved window photo, today's case)"],
  ["label", "Spec plate (coded fields, crop-marked photo)"],
  ["raster", "Raster (Swiss grid, flush-left name, index)"],
  ["collage", "Collage (circle photo among shapes, sticker)"],
  ["fragment", "Fragment (torn photo, text in the empty space)"],
  ["plank", "Plank (branded name over a wide photo, hanging tag)"],
  ["cameo", "Cameo (oval framed photo, name on a ribbon)"],
  ["porthole", "Porthole (riveted round photo, brass dial)"],
  ["dots", "Dots (halftone photo, name in the empty space)"],
  ["colonnade", "Colonnade (carved name, photo cut into columns)"],
  ["sketch", "Sketch (photo overdrawn with pencil construction lines)"],
  ["souvenir", "Souvenir (postcard photo, stamp, postmark)"],
  ["construct", "Construct (Bauhaus grid, primary shapes, numbered rows)"],
  ["pasted", "Pasted (name on paper strips, photocopied photo)"],
  ["lace", "Lace (round photo in a doily, today's card)"],
  ["cartouche", "Cartouche (name in a filigree medallion over the photo, tiers)"],
  ["arcade", "Arcade (pixelated photo in a stepped frame, HUD row)"],
  ["easel", "Easel (a painting of the photo on the photo, caption)"],
  ["rebus", "Rebus (name spelled with pictograms, round photo, stamp)"],
  ["initial", "Initial (illuminated letter over the photo, rubric lines)"],
  ["gilt", "Gilt (photo in a carved gilt frame on damask, acts)"],
  ["panel", "Panel (comic page: name in a burst, speech balloon, caption box)"],
  ["wall", "Wall (sprayed name with drips over a full-bleed wall)"],
  ["bubble", "Bubble (photo in a soft blob with ears, pastel chips)"],
  ["corners", "Corners (prints mounted with photo corners, trip stops)"],
  ["haze", "Haze (photo dissolving into mist, thin floating name)"],
  ["iris", "Iris (cartoon iris on the photo, title-card banner)"],
  ["montage", "Montage (round photo, red diagonal, stacked caps)"],
  ["tilework", "Tilework (photo in a glazed tile border, oven times)"],
  ["velocity", "Velocity (full-bleed photo, speed lines, oblique name)"],
  ["riso", "Riso (one-ink photo off-register, overprinted name)"],
  ["papercut", "Papercut (round photo in a paper-cut rosette)"],
  ["wallpaper", "Wallpaper (arched photo in a printed leaf border)"],
  ["swirl", "Swirl (round photo in vibrating rings, night field)"],
  ["cubist", "Cubist (photo cut into shifted shards, angular tags)"],
  ["fauve", "Fauve (photo in a cut-out shape on flat colour fields)"],
  ["plate", "Plate (photo as a botanical specimen plate, drawn ear)"],
  ["miniature", "Miniature (photo in a gold-ruled illuminated panel)"],
  ["moire", "Moiré (round photo in bending black-and-white stripes)"],
  ["cyanotype", "Cyanotype (photo printed in Prussian blue, pinned sheet)"],
  ["woodblock", "Woodblock (bokashi sky, vertical title cartouche, seal)"],
  ["linocut", "Linocut (carved black block, one-ink print)"],
  ["toile", "Toile (oval medallion photo on a toile repeat)"],
  ["sachplakat", "Sachplakat (one object on a flat poster field)"],
  ["blazon", "Blazon (photo in a shield, name on a motto ribbon)"],
  ["witness", "Witness (documentary photo, caption bar)"],
  ["micro", "Micro (label grid, figure, metadata table)"],
  ["field", "Field (stacked colour fields, name, CTAs, photo)"],
  ["scan", "Scan (photo on a black scanner bed, caption list)"],
  ["concrete", "Concrete (type only, words sized by dose)"],
  ["masthead", "Masthead (newspaper front page, drop-cap lede)"],
  ["utility", "Utility (soft card with spec table, rounded photo)"],
  ["flash", "Flash (night flash photo, camera date stamp)"],
  ["stretch", "Stretch (name across the full measure, photo band)"],
  ["specimen", "Specimen (name on a size ladder, specimen plate)"],
  ["title", "Page header: one big line of type"],
  ["facts", "Page header: heading beside a data table"],
  ["band", "Page header: type, short photo strip"],
  ["tower", "Tower (photo full height left)"],
  ["crown", "Crown (name across, photo band)"],
  ["triple", "Triple (data, copy, photo)"],
  ["quarter", "Quarter (copy and photo on opposite corners)"],
  ["gutter", "Gutter (narrow copy, small photo low right)"],
  ["inlay", "Inlay (wide photo, solid panel)"],
  ["trio", "Trio (three photos of unequal height)"],
  ["skyline", "Skyline (panorama, copy in columns)"],
  ["mirror", "Mirror (square photo bleeding left, copy right-aligned)"],
  ["stackline", "Stack line (lines as full-width rows)"],
  ["folio", "Folio (centred photo between data columns)"],
  ["bandsplit", "Band split (brand band, photo + list)"],
  ["ledgerside", "Ledger side (photo half, numbers)"],
  ["window", "Window (large square, copy on the diagonal)"],
  ["clockline", "Clock line (hours as numerals on top)"],
  ["panelright", "Panel right (photo 3/5, brand panel)"],
  ["block", "Block (brand field, inset photo)"],
  ["tray", "Tray (2x2 cells)"],
  ["facade", "Facade (photo, copy, photo)"],
  ["gaugeline", "Gauge line (data row, panorama)"],
  ["sheetorder", "Order sheet (rows, two photos)"],
  ["aside", "Aside (wide photo, copy right, data row)"],
  ["bigprice", "Big price (one giant number, photo right)"],
] as const;
export type HeroLayout = (typeof LAYOUTS)[number][0];

export type ShowcaseHeroProps = {
  layout?: HeroLayout;
  badge: string;
  heading: string;
  subheading: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  images: { url: string; alt: string }[];
  /** "board" layout only: title and lines of the chalkboard. */
  boardTitle?: string;
  board?: { name: string; price: string }[];
  /** "pane": card in the photo's corner (address); "collage": the sticker; "label": the plate number; "sketch": the dimension
   *  line; "souvenir": the stamp; "construct": the yellow square; "pasted": the poster ticket;
   *  "easel": the italic caption; "rebus": the stamp ring. Line breaks kept. */
  note?: string;
  tone: Tone;
} & Editable;

/** Openings measured live with uncapped heading glue (sites 56-65 and the overlay page header they use). */
const MEASURED = new Set<string>(["overlay", "title", "facts", "band", "witness", "micro", "field", "scan", "concrete", "masthead", "utility", "flash", "stretch", "specimen"]);

export const heroLayout = (p: Pick<ShowcaseHeroProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));

export function ShowcaseHero(props: ShowcaseHeroProps) {
  const { puck, id } = props;
  // Board lines render in 17 layouts, so their editor-only add/remove strip sits after the hero (a fragment: no public markup).
  return (
    <>
      {heroBody({ ...props, heading: glue(props.heading, MEASURED.has(heroLayout(props)) ? Infinity : 13) })}
      {puck?.isEditing && id && (
        <div className="flex flex-wrap gap-x-2 bg-background px-6 pb-4">
          {(props.board ?? []).map((b, i) => (
            <ItemActions key={i} id={id} prop="board" index={i} removeLabel={`Supprimer la ligne ${i + 1}`} />
          ))}
          <ItemActions id={id} prop="board" blank={blankLine} addLabel="+ Ajouter une ligne" />
        </div>
      )}
    </>
  );
}

const blankLine = { name: "Nouveau plat", price: "" };

function heroBody(props: ShowcaseHeroProps) {
  const { badge, heading, subheading, primaryLabel, primaryHref, secondaryLabel, secondaryHref, images, tone } = props;
  const t = TONES[tone] ?? TONES.default;
  const shown = images.filter((img) => img.url);
  const wide = shown.length === 1;
  const invert = tone === "primary";
  const layout = heroLayout(props);
  const more = moreHero(layout, props, shown, t);
  if (more) return more;
  if (layout === "split" && shown[0]) {
    return (
      <section className={`px-6 py-14 sm:py-20 ${t.section}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            {badge && <p className={`text-sm font-medium ${t.muted}`}>{badge}</p>}
            <h1 className="mt-3 text-5xl leading-[1.02] text-balance sm:text-6xl">{heading}</h1>
            {subheading && <p className={`mt-6 max-w-lg text-lg text-pretty ${t.muted}`}>{subheading}</p>}
            <Ctas p={props} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
          <img src={shown[0].url} alt={shown[0].alt} className="aspect-[4/5] w-full rounded-[var(--radius)] object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
        </div>
      </section>
    );
  }
  if (layout === "editorial") {
    return (
      <section className={`${t.section}`}>
        <div className={shown[0] ? "lg:grid lg:min-h-[88svh] lg:grid-cols-5" : "mx-auto max-w-3xl"}>
          {shown[0] && (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
            <img src={shown[0].url} alt={shown[0].alt} className="aspect-[16/9] w-full object-cover lg:col-span-3 lg:col-start-3 lg:row-start-1 lg:aspect-auto lg:h-full" />
          )}
          <div className="flex flex-col justify-end px-6 py-8 lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:py-20 lg:pr-12 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))]">
            <div className="border-y border-current/30 py-6 sm:py-8">
              {badge && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{badge}</p>}
              <h1 className="mt-6 text-[clamp(2.75rem,4.4vw,4.75rem)] leading-[0.95] font-light text-balance break-words">{heading}</h1>
            </div>
            {subheading && <p className={`mt-6 max-w-md text-lg text-pretty sm:mt-8 ${t.muted}`}>{subheading}</p>}
            <Ctas p={props} />
          </div>
        </div>
      </section>
    );
  }
  if (layout === "board") {
    const lines = (props.board ?? []).filter((l) => l.name);
    return (
      <section className={`px-4 py-6 sm:px-6 sm:py-16 ${t.section}`}>
        <div className={`mx-auto grid max-w-6xl gap-4 sm:gap-6 ${shown[0] ? "lg:grid-cols-[1fr_1.15fr]" : ""}`}>
          {shown[0] && (
            <div className="motion-media overflow-hidden rounded-[var(--radius)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
              <img src={shown[0].url} alt={shown[0].alt} className="aspect-[16/9] size-full object-cover sm:aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]" />
            </div>
          )}
          <div className="flex flex-col gap-8 rounded-[var(--radius)] bg-foreground p-6 text-background sm:p-12">
            <div>
              {badge && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{badge}</p>}
              <h1 className="mt-4 text-4xl leading-[1.02] text-balance break-words sm:text-6xl">{heading}</h1>
              {subheading && <p className="mt-5 max-w-lg text-lg text-pretty">{subheading}</p>}
              <Ctas p={props} />
            </div>
            {lines.length > 0 && (
              <div className="border-t border-dashed border-background/40 pt-6">
                {props.boardTitle && <p className="site-heading text-2xl italic">{props.boardTitle}</p>}
                <ul className="mt-3">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-baseline gap-3 py-1.5">
                      <span className="site-heading min-w-0 break-words text-lg">{l.name}</span>
                      <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-background/40" />
                      {l.price && <span className="shrink-0 font-mono tabular-nums">{l.price}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }
  if (layout === "spotlight") {
    const [lit, ...dim] = shown;
    return (
      <section className="flex min-h-[85svh] items-center overflow-hidden bg-black px-6 pt-24 pb-16 text-white sm:pt-28">
        <div className="mx-auto grid w-full max-w-6xl gap-10 sm:grid-cols-[auto_1fr] sm:items-center lg:gap-16">
          <h1 className="site-heading text-5xl leading-none break-words sm:max-h-[70svh] sm:text-7xl sm:[writing-mode:vertical-rl] lg:text-8xl">{heading}</h1>
          <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-end">
            {lit && (
              <div className="ml-auto w-3/5 sm:ml-0 sm:w-auto lg:order-2">
                <div className="motion-media overflow-hidden rounded-[var(--radius)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                  <img src={lit.url} alt={lit.alt} className="aspect-[4/5] w-full object-cover" />
                </div>
                {dim.length > 0 && (
                  <div className="mt-4 hidden gap-3 sm:flex">
                    {dim.slice(0, 3).map((img, i) => (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs
                      <img key={i} src={img.url} alt={img.alt} className="aspect-[3/4] w-16 object-cover opacity-55 sm:w-20" />
                    ))}
                  </div>
                )}
              </div>
            )}
            <div>
              {badge && <p className="text-xs font-semibold tracking-[0.3em] text-white/80 uppercase">{badge}</p>}
              {subheading && <p className="mt-4 max-w-md text-lg text-pretty text-white/85">{subheading}</p>}
              <Ctas p={props} />
            </div>
          </div>
        </div>
      </section>
    );
  }
  if (layout === "poster") {
    // Fan ornaments: conic-gradient rays on --primary, decorative only.
    const fan = "[background:repeating-conic-gradient(from_90deg_at_0_0,var(--primary)_0deg_2deg,transparent_2deg_9deg)]";
    return (
      <section className={`relative isolate overflow-hidden px-4 py-6 sm:px-6 sm:py-16 ${t.section}`}>
        <div aria-hidden data-ornament="" className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[180%] max-w-[120rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.10] [background:repeating-conic-gradient(var(--primary)_0deg_0.6deg,transparent_0.6deg_10deg)]" />
        <div className={`relative mx-auto max-w-3xl border-4 border-double border-primary p-2 sm:p-3 ${t.section}`}>
          <div aria-hidden data-ornament="" className={`absolute top-2 left-2 size-14 sm:size-20 ${fan}`} />
          <div aria-hidden data-ornament="" className={`absolute top-2 right-2 size-14 -scale-x-100 sm:size-20 ${fan}`} />
          <div className="border border-primary/60 px-5 py-8 text-center sm:px-12 sm:py-14">
            {badge && (
              <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.35em] uppercase">
                <span aria-hidden className="h-px w-8 bg-primary" />
                {badge}
                <span aria-hidden className="h-px w-8 bg-primary" />
              </p>
            )}
            <h1 className="mt-6 text-[clamp(2.4rem,8vw,5.25rem)] leading-[0.95] tracking-wide text-balance break-words uppercase">{heading}</h1>
            {shown[0] && (
              <div className="mx-auto mt-8 w-full max-w-[11rem] rounded-t-full sm:mt-10 sm:max-w-xs border border-primary/60 p-2">
                <div className="motion-media overflow-hidden rounded-t-full">
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                  <img src={shown[0].url} alt={shown[0].alt} className="aspect-[3/4] w-full rounded-t-full object-cover" />
                </div>
              </div>
            )}
            {subheading && <p className={`mx-auto mt-6 max-w-lg text-lg text-pretty sm:mt-8 ${t.muted}`}>{subheading}</p>}
            <Ctas p={props} center />
          </div>
        </div>
      </section>
    );
  }
  const lines = (props.board ?? []).filter((l) => l.name);
  if (layout === "horizon") {
    return (
      <section className={`py-10 sm:py-16 ${t.section}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {badge && <p className="text-xs font-semibold tracking-[0.3em] uppercase">{badge}</p>}
          <h1 className="mt-4 text-[clamp(3.5rem,13vw,10rem)] leading-[0.95] break-words uppercase">{heading}</h1>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
        {shown[0] && <img src={shown[0].url} alt={shown[0].alt} className="mt-6 aspect-[2/1] w-full object-cover sm:mt-8 sm:aspect-[3/1] lg:aspect-[5/1]" />}
        <div className={`mx-auto mt-8 max-w-6xl gap-10 px-4 sm:px-6 ${lines.length ? "lg:flex lg:items-end lg:justify-between" : ""}`}>
          <div className="max-w-xl">
            {subheading && <p className={`text-lg text-pretty ${t.muted}`}>{subheading}</p>}
            <Ctas p={props} />
          </div>
          {lines.length > 0 && (
            <div className="mt-10 lg:mt-0">
              {props.boardTitle && <p className={`text-xs tracking-[0.25em] uppercase ${t.muted}`}>{props.boardTitle}</p>}
              <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-4 border-t border-current/30 pt-4">
                {lines.map((l, i) => (
                  <div key={i}>
                    <dt className={`text-xs tracking-[0.2em] uppercase ${t.muted}`}>{l.name}</dt>
                    <dd className="font-mono text-2xl tabular-nums sm:text-3xl">{l.price}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>
    );
  }
  if (layout === "diptych") {
    const pair = shown.slice(0, 2);
    const doors = [[primaryLabel, primaryHref], [secondaryLabel, secondaryHref]];
    const title = (
      <>
        <h1 className="text-[clamp(2.75rem,7vw,5.5rem)] leading-none tracking-wide text-balance break-words uppercase">{heading}</h1>
        {badge && <p className="site-heading mt-2 text-lg italic sm:text-xl">{badge}</p>}
        {subheading && <p className="mt-5 max-w-md text-pretty">{subheading}</p>}
      </>
    );
    if (!pair.length) {
      return (
        <section className={`px-6 py-20 text-center ${t.section}`}>
          <div className="mx-auto flex max-w-3xl flex-col items-center">{title}<Ctas p={props} center /></div>
        </section>
      );
    }
    return (
      <section className="bg-primary p-2 sm:p-3">
        <div className="relative text-white">
          <div className={`grid gap-2 sm:gap-3 ${pair.length === 2 ? "md:grid-cols-2" : ""}`}>
            {pair.map((img, i) => (
              <div key={i} className={`motion-media relative isolate flex items-end justify-center overflow-hidden px-4 ${i === 0 ? "min-h-[62svh] pt-64 sm:pt-72 md:pt-0" : "min-h-[44svh]"} pb-10 md:min-h-[88svh] md:pb-16`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={img.url} alt={img.alt} className="absolute inset-0 -z-20 size-full object-cover" />
                {/* Same 55% scrim floor as "overlay": white text stays >= 4.7:1 on any photo. */}
                <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
                {doors[i][0] && (
                  <a href={doors[i][1]} className="motion-cta border border-white/70 bg-black/40 px-6 py-3 text-sm font-semibold tracking-[0.3em] uppercase hover:bg-black/60">
                    {doors[i][0]}
                  </a>
                )}
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-24 text-center sm:pt-28">{title}</div>
        </div>
      </section>
    );
  }
  if (layout === "entry") {
    const defs = typeof subheading === "string" ? subheading.split(/\n\s*\n/).map((d) => d.trim()).filter(Boolean) : [subheading];
    return (
      <section className={`px-6 py-16 sm:py-24 ${t.section}`}>
        <div className={`mx-auto max-w-5xl ${shown[0] ? "lg:flex lg:items-start lg:gap-16" : ""}`}>
          <div className="min-w-0 flex-1">
            <h1 className="text-[clamp(3rem,11vw,7.5rem)] leading-[0.9] break-words">{heading}</h1>
            {badge && <p className="mt-4 font-mono text-sm sm:text-base">{badge}</p>}
            {defs.length > 0 && (
              <ol className="mt-8 max-w-2xl space-y-4 border-t border-current/25 pt-8">
                {defs.map((d, i) => (
                  <li key={i} className="flex gap-4 text-lg text-pretty sm:text-xl">
                    <span className="shrink-0 pt-1 font-mono text-sm">{i + 1}.</span>
                    <span className="whitespace-pre-line">{d}</span>
                  </li>
                ))}
              </ol>
            )}
            <Ctas p={props} />
          </div>
          {shown[0] && (
            <figure className="mt-12 w-44 shrink-0 sm:w-56 lg:mt-2 lg:w-60">
              <div className="motion-media overflow-hidden border border-current/30 bg-card p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={shown[0].url} alt={shown[0].alt} className="aspect-[3/4] w-full object-cover" />
              </div>
              <figcaption className={`mt-2 font-mono text-xs ${t.muted}`}>{shown[0].alt}</figcaption>
            </figure>
          )}
        </div>
      </section>
    );
  }
  if (layout === "sheet") {
    const widths = ["w-[78%] sm:w-[46%]", "w-[52%] sm:w-[24%]", "w-[60%] sm:w-[32%]"];
    return (
      <section className={`overflow-hidden pt-14 pb-12 sm:pt-20 ${t.section}`}>
        <div className={`mx-auto max-w-6xl px-6 ${lines.length ? "lg:flex lg:gap-20" : ""}`}>
          <div className="min-w-0 lg:flex-[1.4]">
            {badge && <p className={`text-xs tracking-[0.3em] uppercase ${t.muted}`}>{badge}</p>}
            <h1 className="mt-3 text-5xl leading-none break-words sm:text-6xl">{heading}</h1>
            {subheading && <p className="site-heading mt-6 max-w-2xl text-2xl leading-snug font-light text-pretty sm:text-[2rem]">{subheading}</p>}
            <Ctas p={props} />
          </div>
          {lines.length > 0 && (
            <dl className="mt-10 border-t border-current/20 lg:mt-2 lg:flex-1">
              {lines.map((l, i) => (
                <div key={i} className="flex gap-6 border-b border-current/20 py-3.5">
                  <dt className={`w-28 shrink-0 text-sm ${t.muted}`}>{l.name}</dt>
                  <dd className="min-w-0 whitespace-pre-line break-words">{l.price}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {shown.length > 0 && (
          <div className="mt-12 flex gap-3 pl-6 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))]">
            {shown.map((img, i) => (
              <div key={i} className={`motion-media shrink-0 overflow-hidden rounded-[var(--radius)] ${widths[i % 3]}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
                <img src={img.url} alt={img.alt} className="h-56 w-full object-cover sm:h-80" />
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }
  if (layout === "pane") {
    const pill = badge && <p className="rounded-full bg-foreground/85 px-4 py-1.5 text-sm whitespace-nowrap text-background"><span aria-hidden>● </span>{badge}</p>;
    const card = props.note && <p className="max-w-[16rem] rounded-[var(--radius)] bg-card px-4 py-3 text-sm whitespace-pre-line text-card-foreground">{props.note}</p>;
    return (
      <section className={`p-2 sm:p-3 ${t.section}`}>
        <div className={`grid gap-2 sm:gap-3 ${shown[0] ? "lg:grid-cols-2" : ""}`}>
          <div className="rounded-[calc(var(--radius)*1.5)] border border-primary/50 p-1.5">
            <div className="flex h-full flex-col rounded-[var(--radius)] border border-primary/50 bg-card px-6 py-10 text-card-foreground sm:px-10 sm:py-14">
              {!shown[0] && (pill || card) && <div className="mb-8 flex flex-wrap items-start gap-3">{pill}{card}</div>}
              <h1 className="text-5xl leading-[0.95] text-balance break-words sm:text-6xl">{heading}</h1>
              {subheading && <p className="mt-5 max-w-md text-lg text-pretty">{subheading}</p>}
              {lines.length > 0 && (
                <ul className="mt-8 divide-y divide-current/15 border-y border-current/15">
                  {lines.map((l, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-4 py-4">
                      <span className="site-heading min-w-0 text-xl break-words">{l.name}</span>
                      {l.price && <span className="max-w-[40%] shrink-0 text-right font-mono text-sm tabular-nums">{l.price}</span>}
                    </li>
                  ))}
                </ul>
              )}
              <Ctas p={props} />
            </div>
          </div>
          {shown[0] && (
            <div className="motion-media relative isolate min-h-[60svh] overflow-hidden rounded-[var(--radius)] lg:min-h-[86svh]">
              {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
              <img src={shown[0].url} alt={shown[0].alt} className="absolute inset-0 -z-10 size-full object-cover" />
              {pill && <div className="absolute top-4 left-1/2 -translate-x-1/2">{pill}</div>}
              {card && <div className="absolute right-3 bottom-3 left-3 flex justify-end">{card}</div>}
            </div>
          )}
        </div>
      </section>
    );
  }
  if (layout === "overlay" && shown[0]) {
    return (
      <section className="relative isolate flex min-h-[85svh] items-end overflow-hidden px-6 py-16 text-white sm:py-24">
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs */}
        <img src={shown[0].url} alt={shown[0].alt} className="absolute inset-0 -z-20 size-full object-cover" />
        {/* Scrim: a 55% black floor everywhere keeps opaque white text >= 4.7:1 even on a pure-white photo (WCAG AA). */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-black/55" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-2xl">
            {badge && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white">{badge}</p>}
            <h1 className="mt-4 text-[min(2.5rem,8.4vw)] text-balance sm:text-7xl">{heading}</h1>
            {subheading && <p className="mt-6 max-w-xl text-lg text-pretty text-white">{subheading}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {primaryLabel && (
                <a href={primaryHref} className="motion-cta inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/85">
                  {primaryLabel}
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              )}
              {secondaryLabel && (
                <a href={secondaryHref} className="rounded-[var(--radius)] border border-white/40 px-6 py-3 font-medium hover:bg-white/10">
                  {secondaryLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        {badge && <span className="rounded-full border border-current/20 px-3 py-1 text-xs font-medium">{badge}</span>}
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">{heading}</h1>
        {subheading && <p className={`text-lg text-balance ${t.muted}`}>{subheading}</p>}
        <div className="flex flex-wrap justify-center gap-3">
          {primaryLabel && (
            <a
              href={primaryHref}
              className={`motion-cta inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium ${invert ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80"}`}
            >
              {primaryLabel}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          )}
          {secondaryLabel && (
            <a href={secondaryHref} className="rounded-lg border border-current/20 px-5 py-2.5 font-medium hover:bg-current/5">
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
      {shown.length > 0 && (
        <div className={`mx-auto mt-12 grid max-w-6xl gap-4 ${wide ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {shown.map((img, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- arbitrary client URLs, next/image needs allowlisted hosts
            <img key={i} src={img.url} alt={img.alt} className={`w-full rounded-2xl object-cover ${wide ? "aspect-video" : "aspect-[4/5]"}`} />
          ))}
        </div>
      )}
    </section>
  );
}

export const ShowcaseHeroConfig: ComponentConfig<ShowcaseHeroProps> = {
  fields: {
    layout: { type: "radio", label: "Layout", options: variantOptions(LAYOUTS) },
    badge: { type: "text", label: "Badge", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    subheading: { type: "textarea", label: "Subheading", contentEditable: true },
    primaryLabel: { type: "text", label: "Primary button label", contentEditable: true },
    primaryHref: { type: "text", label: "Primary button link" },
    secondaryLabel: { type: "text", label: "Secondary button label", contentEditable: true },
    secondaryHref: { type: "text", label: "Secondary button link" },
    images: {
      type: "array",
      label: "Images (1 = wide banner, 2+ = gallery)",
      arrayFields: { url: { type: "text", label: "Image URL" }, alt: { type: "text", label: "Description (alt)" } },
      getItemSummary: (item) => item.alt || "Image",
    },
    boardTitle: { type: "text", label: "Lines title (chalkboard, horizon, vitrail, plank, cameo, porthole, sketch, souvenir postmark, lace card, cartouche tiers, rebus times, tilework card, plate label)", contentEditable: true },
    board: {
      type: "array",
      label: "Lines (chalkboard, horizon, sheet, pane, vitrail case, label fields, raster index, collage, plank times, cameo bill, porthole plate, colonnade, sketch callouts, souvenir postmark, construct rows, pasted strips, lace card, cartouche tiers, arcade HUD, easel line, rebus times, initial offices, gilt acts, panel caption, wall stencils, bubble chips, corners stops, haze seasons, iris chips, montage plates, tilework oven times, velocity times, riso chips, papercut orders, wallpaper bottles, swirl chips, cubist tags, fauve awnings, plate label, miniature list, moire tabs, cyanotype glasses, woodblock dates, linocut chips, toile milkings, sachplakat departures, blazon tinctures, witness caption facts, micro metadata, field facts, scan captions, concrete recipe words, masthead contents, utility spec table, flash hours, stretch big facts, specimen captions)",
      arrayFields: { name: { type: "text", label: "Dish / label", contentEditable: true }, price: { type: "textarea", label: "Price / time / value", contentEditable: true } },
      defaultItemProps: blankLine,
      getItemSummary: (item) => item.name || "Line",
    },
    note: { type: "textarea", label: "Note (pane address, collage sticker, plate n°, plank tag, porthole dial, sketch dimension, souvenir stamp, construct square, pasted ticket, easel caption, rebus stamp, witness caption, micro figure label, scan line, masthead dateline, flash date stamp)", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    layout: "centered",
    badge: "",
    heading: "Little joys, everywhere you go",
    subheading: "Sometimes all it takes is one small thing to turn your whole day around.",
    primaryLabel: "Get started",
    primaryHref: "#contact",
    secondaryLabel: "Learn more",
    secondaryHref: "#",
    images: [{ url: "", alt: "" }],
    tone: "default",
  },
  render: ShowcaseHero,
};
