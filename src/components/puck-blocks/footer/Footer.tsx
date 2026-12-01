import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { pickVariant, variantOptions } from "@/components/puck-blocks/tokens/tones";
import { footerContext } from "./layouts/context";
import { footerSober } from "./layouts/sober";
import { footerEditorial } from "./layouts/editorial";
import { footerBold } from "./layouts/bold";
import { footerIllustrated } from "./layouts/illustrated";
import { footerPrint } from "./layouts/print";
import { footerHeritage } from "./layouts/heritage";

// `simple` is drawn here, the other variants in layouts/<aesthetic group>.tsx (each returns null for one it does not draw).
const VARIANTS = [
  ["simple", "Simple (centered line)"],
  ["columns", "Columns (brand, address, contact)"],
  ["wordmark", "Wordmark (oversized brand)"],
  ["colophon", "Colophon (narrow centered column, small caps)"],
  ["ledger", "Ledger (fact rows: label / value)"],
  ["plaque", "Plaque (symmetric double frame)"],
  ["receipt", "Receipt (mono, dotted leaders)"],
  ["frieze", "Frieze (curved top edge, mosaic band)"],
  ["manifest", "Manifest (shipping label, coded cells)"],
  ["grid", "Grid (Swiss index on 12 columns)"],
  ["stamp", "Stamp (round loyalty stamp, pills)"],
  ["ember", "Ember (one quiet line on dark)"],
  ["brand", "Brand (branding-iron mark, ruled facts)"],
  ["bill", "Bill (Victorian playbill, stacked lines)"],
  ["margin", "Margin (dashed margin column, pencil annotations)"],
  ["postcard", "Postcard (message | stamp + ruled address)"],
  ["construct", "Construct (Bauhaus grid, shape-marked facts)"],
  ["poster", "Poster (torn pasted brand, ticket facts)"],
  ["lace", "Lace (scalloped edge, dotted columns)"],
  ["chart", "Chart (rope rule, compass, tide-table facts)"],
  ["etiquette", "Étiquette (wine label, spaced caps, hairline columns)"],
  ["exlibris", "Ex-libris (library catalogue card)"],
  ["kilim", "Kilim (woven band, loose facts, fringe)"],
  ["pediment", "Pediment (carved pediment, fluted fact columns)"],
  ["gauge", "Gauge (riveted brass plate, dial)"],
  ["stipple", "Stipple (dotted brand over a dot field)"],
  ["jali", "Jali (gold lattice band, arched fact niches)"],
  ["hud", "HUD (pixel score bar, stepped frame)"],
  ["paradox", "Paradox (sky band, cloud, captioned plates)"],
  ["rebus", "Rebus (pictogram brand, glyph = value facts)"],
  ["explicit", "Explicit (manuscript closing, ¶ ruled facts)"],
  ["velvet", "Velvet (crimson curtain, gold fringe, gilt-ruled facts)"],
  ["comic", "Comic (last panel: brand in a burst, « Fin », caption-box facts)"],
  ["spray", "Spray (sprayed brand with drips, tally-marked facts)"],
  ["mascot", "Mascot (round face, wavy pastel band, pill facts)"],
  ["endpaper", "Endpaper (marbled band, facts on cornered labels)"],
  ["mist", "Mist (page fading into a pale band, floating facts)"],
  ["iris", "Iris (brand in a cartoon iris, waving character, chips)"],
  ["agitprop", "Agitprop (red slanted plate, black fact blocks)"],
  ["azulejo", "Azulejo (glazed tile band, facts in tiles)"],
  ["speed", "Speed (speed-line band, oblique brand, italic rows)"],
  ["overprint", "Overprint (two-ink brand off-register, stamped rows)"],
  ["wycinanki", "Wycinanki (scalloped paper-cut band, rosette, pairs)"],
  ["morris", "Morris (printed leaf band, double-ruled brand panel)"],
  ["groove", "Groove (vibrating ring band, round fact pills)"],
  ["facet", "Facet (shard band, slanted fact cells)"],
  ["cutout", "Cut-out (scalloped awning band, flat colour chips)"],
  ["herbarium", "Herbarium (specimen sheet, drawn ear, ruled label)"],
  ["tazhib", "Tazhib (gold-ruled lapis panel, symmetric facts)"],
  ["moire", "Moiré (tightening stripe band, alternating cells)"],
  ["cyanotype", "Cyanotype (exposure strip band, pinned print list)"],
  ["seal", "Seal (keyline frame, vertical brand, red seal)"],
  ["relief", "Relief (carved black block, gouged fact rows)"],
  ["toile", "Toile (toile repeat, oval vignettes, italic pairs)"],
  ["platform", "Platform (poster stripe, departures board facts)"],
  ["heraldic", "Heraldic (shields, motto ribbon, armorial roll)"],
  ["credits", "Credits (photo-report credits, caption note)"],
  ["nodes", "Nodes (numbered hairline cells, mono brand)"],
  ["fields", "Fields (three stacked colour fields)"],
  ["scanbed", "Scan bed (black bed, scan index rows)"],
  ["poem", "Poem (brand stacked big, facts as one sentence)"],
  ["imprint", "Imprint (newspaper « ours », two narrow columns)"],
  ["shelf", "Shelf (soft rounded panel, rounded labels)"],
  ["nightlog", "Night log (time-stamped mono rows)"],
  ["colossal", "Colossal (brand across the full width, ruled facts)"],
  ["ladder", "Ladder (brand on a size ladder, caption rows)"],
  ["hoursled", "Hours first (facts huge)"],
  ["addressled", "Address first"],
  ["photoband", "Photo band + one line"],
  ["oneline", "One ruled line"],
  ["index2", "Two index columns"],
  ["halfsplit", "Brand half / data half"],
  ["stackrows", "Facts as full-width rows"],
  ["corners", "Four corners"],
  ["spinefoot", "Vertical brand"],
  ["statement", "House line as statement"],
  ["tablefoot", "Table"],
  ["lowright", "Giant brand low right"],
  ["slashes", "Facts with slashes, centred"],
  ["letterfoot", "Letter (address, note, brand between rules)"],
] as const;
export type FooterVariant = (typeof VARIANTS)[number][0];

export type FooterFact = { label: string; value: string };
export type FooterProps = {
  variant?: FooterVariant;
  brand?: string;
  address?: string;
  /** Label/value rows (ledger, receipt, plaque, colophon). */
  facts?: FooterFact[];
  /** One house line (colophon, plaque, receipt). */
  note?: string;
  /** `photoband`. */
  image?: string;
  imageAlt?: string;
  text: string;
  email: string;
} & Editable;

export const footerVariant = (p: Pick<FooterProps, "variant">) => pickVariant(p.variant, VARIANTS.map((v) => v[0]));

export function Footer(props: FooterProps) {
  const { puck, id } = props;
  // Facts render in 20+ variants, so their editor-only add/remove strip sits after the footer (a fragment: no public markup).
  return (
    <>
      {footerBody(props)}
      {puck?.isEditing && id && (
        <div className="flex flex-wrap gap-x-2 bg-background px-6 pb-4">
          {(props.facts ?? []).map((f, i) => <ItemActions key={i} id={id} prop="facts" index={i} removeLabel={`Supprimer « ${f.label || i + 1} »`} />)}
          <ItemActions id={id} prop="facts" blank={blankFact} addLabel="+ Ajouter une info" />
        </div>
      )}
    </>
  );
}

const blankFact: FooterFact = { label: "Info", value: "" };

function footerBody(props: FooterProps) {
  const { text, email } = props;
  const mail = email && <a href={`mailto:${email}`} className="underline-offset-4 hover:text-primary hover:underline">{email}</a>;
  const variant = footerVariant(props);
  const ctx = footerContext(props, mail);
  const late =
    footerSober(variant, ctx) ??
    footerEditorial(variant, ctx) ??
    footerBold(variant, ctx) ??
    footerIllustrated(variant, ctx) ??
    footerPrint(variant, ctx) ??
    footerHeritage(variant, ctx);
  if (late) return late;
  return (
    <footer className="border-t border-border bg-muted px-6 py-8 text-center text-sm text-muted-foreground">
      <p>{text}</p>
      {mail && <span className="mt-2 inline-block">{mail}</span>}
    </footer>
  );
}

export const FooterConfig: ComponentConfig<FooterProps> = {
  label: "Pied de page",
  // Structural block: clients edit text but can't move or remove it.
  permissions: { delete: false, drag: false, duplicate: false },
  fields: {
    variant: { type: "select", label: "Style", options: variantOptions(VARIANTS) },
    brand: { type: "text", label: "Nom de l’établissement", contentEditable: true },
    address: { type: "textarea", label: "Address" },
    facts: {
      type: "array",
      label: "Informations pratiques",
      arrayFields: { label: { type: "text" }, value: { type: "textarea", contentEditable: true } },
      defaultItemProps: blankFact,
      getItemSummary: (item) => item.label || "Fact",
    },
    note: { type: "text", label: "Phrase de la maison", contentEditable: true },
    text: { type: "text", label: "Text", contentEditable: true },
    email: { type: "text", label: "Contact email" },
    image: { type: "text", label: "URL de la photo" },
    imageAlt: { type: "text", label: "Description de la photo" },
  },
  defaultProps: { variant: "simple", text: `© ${new Date().getFullYear()} My Business`, email: "" },
  render: Footer,
};
