import type { ComponentConfig } from "@measured/puck";
import { footerSites21to25 } from "./FooterSites21to25";
import { ItemActions, type Editable } from "./editing";
import { pickVariant, variantOptions } from "./tones";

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
  const { brand, address, text, email, note } = props;
  const facts = props.facts ?? [];
  const mail = email && <a href={`mailto:${email}`} className="underline-offset-4 hover:text-primary hover:underline">{email}</a>;
  const late = footerSites21to25(footerVariant(props), props, mail);
  if (late) return late;
  switch (footerVariant(props)) {
    case "columns":
      return (
        <footer className="border-t border-border bg-card px-6 py-12 text-sm text-card-foreground">
          <div className={`mx-auto grid max-w-6xl gap-8 ${facts.length ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            <div>
              <p className="site-heading text-2xl">{brand}</p>
              {note && <p className="site-heading mt-3 max-w-xs text-base whitespace-pre-line text-muted-foreground italic">{note}</p>}
            </div>
            {address && <p className="whitespace-pre-line text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="space-y-3">
                {facts.map((f, i) => (
                  <div key={i} className="border-b border-dashed border-border pb-3 last:border-0">
                    <dt className="site-heading text-base italic">{f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-muted-foreground">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="space-y-2 text-muted-foreground sm:text-right">
              {mail && <p>{mail}</p>}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    case "wordmark":
      return (
        <footer className="overflow-hidden bg-background px-6 pt-12 pb-6 text-foreground">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground">
            <p>{text}</p>
            {mail}
          </div>
          {/* Decorative: the brand is already announced by the navbar. */}
          <p aria-hidden className="site-heading mx-auto mt-8 max-w-6xl text-[min(var(--site-cap,99rem),clamp(3rem,13vw,11rem))] leading-[0.85] break-words">{brand}</p>
        </footer>
      );
    case "colophon":
      // A book's last page: one narrow column, hairline, small caps, lots of air.
      return (
        <footer className="bg-background px-6 pt-24 pb-12 text-center text-foreground">
          <div className="mx-auto max-w-xs">
            <span aria-hidden className="mx-auto block h-px w-12 bg-foreground/40" />
            {brand && <p className="site-heading mt-8 text-xl tracking-wide">{brand}</p>}
            {address && <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-6 space-y-1 text-sm">
                {facts.map((f, i) => (
                  <div key={i}>
                    <dt className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading mt-8 text-sm italic text-muted-foreground">{note}</p>}
            <p className="mt-10 text-xs uppercase tracking-[0.2em] text-muted-foreground">{text}</p>
            {mail && <p className="mt-2 text-sm">{mail}</p>}
          </div>
        </footer>
      );
    case "ledger":
      // Fact sheet: brand over full-width ruled rows, label column / value column.
      return (
        <footer className="border-t-2 border-foreground bg-background px-6 py-12 text-foreground">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[1fr_2fr]">
              <div>
                {brand && <p className="site-heading text-3xl uppercase sm:text-4xl">{brand}</p>}
                {address && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{address}</p>}
              </div>
              <dl className="border-t border-foreground/30">
                {facts.map((f, i) => (
                  <div key={i} className="grid gap-1 border-b border-foreground/30 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{f.label}</dt>
                    <dd className="tabular-nums whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
                {mail && (
                  <div className="grid gap-1 border-b border-foreground/30 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">E-mail</dt>
                    <dd className="break-all">{mail}</dd>
                  </div>
                )}
              </dl>
            </div>
            <p className="mt-8 text-xs text-muted-foreground">{text}</p>
          </div>
        </footer>
      );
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
    case "receipt":
      // Till receipt: mono, dashed rules, dotted leaders between label and value.
      return (
        <footer className="bg-muted px-6 py-14 text-foreground">
          <div className="mx-auto max-w-md bg-card px-6 py-8 font-mono text-sm text-card-foreground shadow-[6px_6px_0_var(--foreground)]">
            {brand && <p className="site-heading text-center text-3xl">{brand}</p>}
            {address && <p className="mt-2 whitespace-pre-line text-center text-xs uppercase">{address}</p>}
            <div className="my-5 border-t-2 border-dashed border-current/40" />
            <ul className="space-y-2">
              {facts.map((f, i) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span className="shrink-0 uppercase">{f.label}</span>
                  <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-current/40" />
                  <span className="text-right tabular-nums">{f.value}</span>
                </li>
              ))}
            </ul>
            <div className="my-5 border-t-2 border-dashed border-current/40" />
            {note && <p className="text-center uppercase">{note}</p>}
            {mail && <p className="mt-2 text-center break-all">{mail}</p>}
            <p className="mt-4 text-center text-xs opacity-80">{text}</p>
          </div>
        </footer>
      );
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
    case "manifest":
      // Utilitarian shipping label: hard frame, coded cells, a printed (decorative) barcode.
      return (
        <footer className="bg-muted px-4 py-12 text-foreground sm:px-6">
          <div className="mx-auto max-w-4xl border-2 border-foreground bg-card font-mono text-sm text-card-foreground">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground px-4 py-3">
              {brand && <p className="site-heading text-3xl uppercase sm:text-4xl">{brand}</p>}
              {note && <p className="text-xs uppercase tracking-wider">{note}</p>}
            </div>
            {address && (
              <div className="border-b-2 border-foreground px-4 py-3">
                <p className="text-xs uppercase text-muted-foreground">00 · Adresse</p>
                <p className="mt-1 whitespace-pre-line">{address}</p>
              </div>
            )}
            <dl className="grid sm:grid-cols-2">
              {facts.map((f, i) => (
                <div key={i} className="border-b-2 border-foreground px-4 py-3 sm:odd:border-r-2">
                  <dt className="text-xs uppercase text-muted-foreground">{`${String(i + 1).padStart(2, "0")} · ${f.label}`}</dt>
                  <dd className="mt-1 whitespace-pre-line tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-end justify-between gap-4 px-4 py-4">
              <div>
                {mail && <p className="break-all">{mail}</p>}
                <p className="mt-1 text-xs">{text}</p>
              </div>
              <span aria-hidden data-ornament="" className="block h-10 w-40 bg-[repeating-linear-gradient(90deg,var(--foreground)_0_2px,transparent_2px_4px,var(--foreground)_4px_7px,transparent_7px_9px)]" />
            </div>
          </div>
        </footer>
      );
    case "grid":
      // Swiss index: thick rule, brand flush left over 8 columns, numbered fact columns.
      return (
        <footer className="bg-background px-6 pt-10 pb-8 text-foreground">
          <div className="mx-auto max-w-6xl border-t-4 border-foreground pt-6">
            <div className="grid gap-8 lg:grid-cols-12">
              {brand && <p className="site-heading text-[min(var(--site-cap,99rem),clamp(2.5rem,8vw,6rem))] leading-[0.9] font-bold tracking-tight lg:col-span-8">{brand}</p>}
              {address && <p className="whitespace-pre-line text-sm lg:col-span-4 lg:text-right">{address}</p>}
            </div>
            {facts.length > 0 && (
              <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {facts.map((f, i) => (
                  <div key={i} className="border-t border-foreground pt-3">
                    <dt className="text-sm font-bold"><span className="text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span> {f.label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-sm tabular-nums">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10 flex flex-wrap justify-between gap-3 text-xs">
              <p>{text}</p>
              {mail}
            </div>
          </div>
        </footer>
      );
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
    case "brand":
      // South West: the brand burnt as a round branding-iron mark, facts on hard ruled rows.
      return (
        <footer className="bg-muted px-6 py-14 text-foreground">
          <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[auto_1fr]">
            {brand && (
              <p className="site-heading mx-auto grid size-40 place-items-center rounded-full border-[6px] border-double border-primary p-4 text-center text-2xl leading-none text-primary uppercase">
                {brand}
              </p>
            )}
            <div className="min-w-0">
              {address && <p className="whitespace-pre-line">{address}</p>}
              {facts.length > 0 && (
                <dl className="mt-5 border-t-4 border-foreground">
                  {facts.map((f, i) => (
                    <div key={i} className="flex flex-wrap justify-between gap-x-6 border-b border-foreground/30 py-2">
                      <dt className="font-mono text-xs uppercase">{f.label}</dt>
                      <dd className="text-sm whitespace-pre-line">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {note && <p className="mt-5 font-mono text-sm uppercase">{note}</p>}
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                {mail}
                <p>{text}</p>
              </div>
            </div>
          </div>
        </footer>
      );
    case "bill":
      // Victorian playbill: one centred column, lines in alternating sizes, ornament rules.
      return (
        <footer className="bg-card px-6 py-16 text-center text-card-foreground">
          <div className="mx-auto max-w-xl">
            <p aria-hidden className="text-primary">✦ ✦ ✦</p>
            {brand && <p className="site-heading mt-4 text-4xl uppercase sm:text-5xl">{brand}</p>}
            {address && <p className="site-heading mt-3 text-lg whitespace-pre-line italic">{address}</p>}
            {facts.length > 0 && (
              <dl className="mt-6 border-y border-double border-current py-4">
                {facts.map((f, i) => (
                  <div key={i} className={i % 2 ? "site-heading text-lg italic" : "text-sm tracking-[0.25em] uppercase"}>
                    <dt className="inline">{f.label}</dt> <dd className="inline whitespace-pre-line">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {note && <p className="site-heading mt-5 text-xl">{note}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {mail}
              <p>{text}</p>
            </div>
          </div>
        </footer>
      );
    default:
      return (
        <footer className="border-t border-border bg-muted px-6 py-8 text-center text-sm text-muted-foreground">
          <p>{text}</p>
          {mail && <span className="mt-2 inline-block">{mail}</span>}
        </footer>
      );
  }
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
