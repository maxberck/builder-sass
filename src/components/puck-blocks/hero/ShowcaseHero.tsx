import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { pickVariant, TONES, toneField, variantOptions, type Tone, glue } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { alignField, rowAlign, buttonField, ctaClass, type ButtonStyle, type CtaAlign } from "@/components/puck-blocks/tokens/buttons";
import { heroContext } from "./layouts/context";
import { heroSober } from "./layouts/sober";
import { heroEditorial } from "./layouts/editorial";
import { heroBold } from "./layouts/bold";
import { heroIllustrated } from "./layouts/illustrated";
import { heroPrint } from "./layouts/print";
import { heroHeritage } from "./layouts/heritage";

// `centered` is drawn here, the other layouts in layouts/<aesthetic group>.tsx (each returns null for a layout it does not draw).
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
  ["bifolio", "Bifolio (copy centred 45 | photo 55, fold rule)"],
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
  primaryStyle?: ButtonStyle;
  secondaryStyle?: ButtonStyle;
  ctaAlign?: CtaAlign;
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
      {heroBody({ ...props, heading: glue(props.heading, MEASURED.has(heroLayout(props)) ? Infinity : undefined) })}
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
  const ctx = heroContext(props, shown, t);
  const more =
    heroSober(layout, ctx) ??
    heroEditorial(layout, ctx) ??
    heroBold(layout, ctx) ??
    heroIllustrated(layout, ctx) ??
    heroPrint(layout, ctx) ??
    heroHeritage(layout, ctx);
  if (more) return more;
  return (
    <section className={`px-6 py-20 ${t.section}`}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        {badge && <span className="rounded-full border border-current/20 px-3 py-1 text-xs font-medium">{badge}</span>}
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">{heading}</h1>
        {subheading && <p className={`text-lg text-balance ${t.muted}`}>{subheading}</p>}
        <div className={`flex flex-wrap ${rowAlign(props.ctaAlign, "justify-center")} gap-3`}>
          {primaryLabel && (
            <a
              href={primaryHref}
              className={ctaClass(props.primaryStyle, `motion-cta inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium ${invert ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80"}`, invert)}
            >
              {primaryLabel}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          )}
          {secondaryLabel && (
            <a href={secondaryHref} className={ctaClass(props.secondaryStyle, "rounded-lg border border-current/20 px-5 py-2.5 font-medium hover:bg-current/5", invert)}>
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
  label: "Ouverture",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    badge: { type: "text", label: "Badge", contentEditable: true },
    heading: { type: "text", label: "Heading", contentEditable: true },
    subheading: { type: "textarea", label: "Subheading", contentEditable: true },
    primaryLabel: { type: "text", label: "Primary button label", contentEditable: true },
    primaryHref: { type: "text", label: "Primary button link" },
    primaryStyle: buttonField("Bouton principal"),
    secondaryLabel: { type: "text", label: "Secondary button label", contentEditable: true },
    secondaryHref: { type: "text", label: "Secondary button link" },
    secondaryStyle: buttonField("Bouton secondaire"),
    ctaAlign: alignField,
    images: {
      type: "array",
      label: "Images",
      arrayFields: { url: { type: "text", label: "Image URL" }, alt: { type: "text", label: "Description (alt)" } },
      getItemSummary: (item) => item.alt || "Image",
    },
    boardTitle: { type: "text", label: "Titre de la liste", contentEditable: true },
    board: {
      type: "array",
      label: "Lignes de la liste",
      arrayFields: { name: { type: "text", label: "Dish / label", contentEditable: true }, price: { type: "textarea", label: "Price / time / value", contentEditable: true } },
      defaultItemProps: blankLine,
      getItemSummary: (item) => item.name || "Line",
    },
    note: { type: "textarea", label: "Note", contentEditable: true },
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
