import type { ComponentConfig } from "@measured/puck";
import { buttonField, ctaClass, type ButtonStyle } from "@/components/puck-blocks/tokens/buttons";
import type { ReactNode } from "react";
import { ContactFormFields, type FieldsLook } from "./ContactFormFields";
import { TONES, toneField, headingField, Heading, pickVariant, variantOptions, type Tone } from "@/components/puck-blocks/tokens/tones";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { boxed, contactContext } from "./layouts/context";
import { contactSober } from "./layouts/sober";
import { contactEditorial } from "./layouts/editorial";
import { contactBold } from "./layouts/bold";
import { contactIllustrated } from "./layouts/illustrated";
import { contactPrint } from "./layouts/print";
import { contactHeritage } from "./layouts/heritage";

// `stacked` is drawn here, the other layouts in layouts/<aesthetic group>.tsx (each returns null for a layout it does not draw).
// Adapted from Astryx "contact-form": intro + highlights + form, one submit.
// Submissions go to POST /api/contact and land in the site owner's dashboard inbox (ContactMessage).
const LAYOUTS = [
  ["stacked", "Stacked (highlight cards + boxed form)"],
  ["split", "Split (ruled notes left, hairline form right)"],
  ["letter", "Letter (salutation, underlined fields, P.-S.)"],
  ["slip", "Slip (hard-framed order slip)"],
  ["plaque", "Plaque (symmetric double frame)"],
  ["logbook", "Logbook (ruled register rows, mono labels)"],
  ["vignette", "Vignette (curved-corner card, fleurons)"],
  ["workorder", "Work order (coded fields, hard frame)"],
  ["index", "Index (Swiss grid, numbered notes)"],
  ["pop", "Pop (outlined pills, offset shadow)"],
  ["ash", "Ash (one quiet column)"],
  ["tag", "Tag (kraft tag, punched hole, mono captions)"],
  ["docket", "Docket (numbered order slip, tick list)"],
  ["draft", "Draft (graph paper, circled notes)"],
  ["postcard", "Postcard (message | stamp + dotted fields)"],
  ["blocks", "Blocks (Bauhaus frame, shape-marked notes)"],
  ["poster", "Poster (torn pasted heading, ticket notes)"],
  ["lot", "Lot (auction order slip, numbered articles)"],
  ["filigree", "Filigree (medallion card, double gold hairlines)"],
  ["dialog", "Dialog (pixel text box, ▶ captions)"],
  ["easel", "Easel (form on a canvas over a sky field)"],
  ["glyph", "Glyph (pictogram notes, stamp-ring submit)"],
  ["rubric", "Rubric (manuscript ruling, ¶ notes)"],
  ["gilt", "Gilt (form in a carved gilt frame, numbered cartels)"],
  ["balloon", "Balloon (notes in speech balloons, comic panel form)"],
  ["stencil", "Stencil (stencil captions, thick underline inputs)"],
  ["puffy", "Puffy (soft pill inputs, chip notes with a face)"],
  ["mounted", "Mounted (form on an album page, photo corners)"],
  ["veil", "Veil (pale card rising out of mist, hairline inputs)"],
  ["titlecard", "Title card (cartoon banner, character, ink inputs)"],
  ["agit", "Agit (red slanted header, numbered black blocks)"],
  ["tile", "Tile (form on a glazed card in a tile border)"],
  ["dash", "Dash (speed-line band, oblique captions)"],
  ["riso", "Riso (overprinted heading, two-ink dashed inputs)"],
  ["folk", "Folk (rosette, paired pills, rounded inputs)"],
  ["printed", "Printed (double-ruled panel in a leaf border)"],
  ["groove", "Groove (ring frame, pill inputs, round chips)"],
  ["facet", "Facet (slanted notes, angular clipped inputs)"],
  ["fauve", "Fauve (scalloped awning header, flat colour notes)"],
  ["specimen", "Specimen (herbarium label notes, drawn ear)"],
  ["shamseh", "Shamseh (gold-ruled centred panel, hairline inputs)"],
  ["checker", "Checker (striped bar, black / white note cells)"],
  ["cyan", "Cyan (form on a paper print, exposure strip)"],
  ["tanzaku", "Tanzaku (notes on hanging slips, red seal)"],
  ["gouge", "Gouge (heading carved from a black block, gouged rows)"],
  ["toile", "Toile (oval vignette, italic notes, rounded inputs)"],
  ["billet", "Billet (train ticket with a perforated stub)"],
  ["charter", "Charter (sealed charter, articles, double-ruled inputs)"],
  ["report", "Report (numbered findings, underline inputs)"],
  ["metadata", "Metadata (coded fields, mono metadata table)"],
  ["band", "Band (heading, straw notes band, form on a kriek field)"],
  ["darkbed", "Dark bed (form on the black bed, hairline inputs)"],
  ["verse", "Verse (notes as lines of a poem, boxed inputs)"],
  ["column", "Column (readers' letters column, ruled sidebar)"],
  ["soft", "Soft (soft card, rounded inputs on a tray)"],
  ["nightdesk", "Night desk (time-stamped notes, boxed inputs)"],
  ["oneword", "One word (huge heading, ruled notes)"],
  ["proof", "Proof (proof sheet, corps-labelled notes)"],
  ["sentence", "Sentence (fields run on as one sentence)"],
  ["ledger", "Ledger (one ruled row per field)"],
  ["photo", "Photo (photo half, form half)"],
  ["fieldrow", "Field row (all fields on one line)"],
  ["inverse", "Inverse (dark field, huge heading)"],
  ["sidebar", "Sidebar (form, notes in a right column)"],
  ["footnotes", "Footnotes (3-column form, notes as footnotes)"],
  ["narrow", "Narrow (narrow form flush left)"],
  ["halves", "Halves (brand half, form half)"],
  ["message", "Message (large message, details right)"],
  ["cells", "Cells (bordered cells)"],
  ["after", "After (form first, heading under it)"],
  ["spine", "Spine (vertical heading beside the form)"],
  ["three", "Three (heading, form, notes columns)"],
] as const;
export type ContactFormLayout = (typeof LAYOUTS)[number][0];

export type ContactFormProps = {
  layout?: ContactFormLayout;
  anchorId: string;
  heading: string;
  intro: string;
  highlights: { title: string; description: string }[];
  showPhone: boolean;
  submitLabel: string;
  submitStyle?: ButtonStyle;
  tone: Tone;
  headingLevel?: "h2" | "h1";
  /** `photo` layout. */
  image?: string;
  imageAlt?: string;
  /** Set by the /demo preview route only (not an editor field): the form shows but can't submit. */
  preview?: boolean;
} & Editable;

export const contactLayout = (p: Pick<ContactFormProps, "layout">) => pickVariant(p.layout, LAYOUTS.map((l) => l[0]));
// Underline only: the focus mark is a ring-coloured shadow under the line (no layout shift).

export function ContactForm(props: ContactFormProps) {
  const { puck, id } = props;
  // Highlights render in 48 layouts, so their editor-only add/remove strip sits after the section (a fragment: no public markup).
  return (
    <>
      {contactBody(props)}
      {puck?.isEditing && id && (
        <div className="flex flex-wrap gap-x-2 px-6 pb-4">
          {(props.highlights ?? []).map((h, i) => (
            <ItemActions key={i} id={id} prop="highlights" index={i} removeLabel={`Supprimer la note ${i + 1}`} />
          ))}
          <ItemActions id={id} prop="highlights" blank={blankHighlight} addLabel="+ Ajouter une note" />
        </div>
      )}
    </>
  );
}

const blankHighlight = { title: "Nouvelle note", description: "" };

function contactBody(props: ContactFormProps) {
  const { anchorId, heading, intro, highlights = [], showPhone, submitLabel, tone, preview } = props;
  const t = TONES[tone] ?? TONES.default;
  // On the brand band a bg-primary button would vanish into the section: invert it.
  const btn = tone === "primary" ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/80";
  const fields = (inputClass: string, buttonClass: string, look: FieldsLook = {}) => {
    const own = `motion-cta ${buttonClass}`;
    const styled = ctaClass(props.submitStyle, own, tone === "primary");
    // A set style replaces the layout's look but keeps where the button sits in the form (self-alignment, margins, span).
    const keep = buttonClass.split(" ").filter((c) => /^(?:[a-z]+:)*-?(?:justify-self|self|place-self|col|row|order|m[trblxy]?|w)-/.test(c));
    const sized = styled !== own;
    return <ContactFormFields showPhone={showPhone} submitLabel={submitLabel} preview={preview} inputClass={inputClass} buttonClass={sized ? [...keep, styled].join(" ") : own} sized={sized} {...look} />;
  };
  const section = (inner: ReactNode, pad = "py-16") => (
    <section id={anchorId || undefined} className={`px-6 ${pad} ${t.section}`}>{inner}</section>
  );

  const layout = contactLayout(props);
  const ctx = contactContext({ p: props, t, btn, fields, section });
  const late =
    contactSober(layout, ctx) ??
    contactEditorial(layout, ctx) ??
    contactBold(layout, ctx) ??
    contactIllustrated(layout, ctx) ??
    contactPrint(layout, ctx) ??
    contactHeritage(layout, ctx);
  if (late) return late;
  return section(
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <Heading level={props.headingLevel} className="text-3xl font-bold sm:text-4xl">{heading}</Heading>
        {intro && <p className={`mt-3 ${t.muted}`}>{intro}</p>}
      </div>
      {highlights.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {highlights.map((h, i) => (
            <div key={i} className={`rounded-xl border p-4 ${t.card}`}>
              <p className="font-semibold">{h.title}</p>
              <p className={`mt-1 text-sm ${t.muted}`}>{h.description}</p>
            </div>
          ))}
        </div>
      )}
      {fields(boxed, `rounded-lg ${btn}`)}
    </div>,
  );
}

export const ContactFormConfig: ComponentConfig<ContactFormProps> = {
  label: "Formulaire de contact",
  fields: {
    layout: { type: "select", label: "Style", options: variantOptions(LAYOUTS) },
    anchorId: { type: "text", label: "Anchor id (for #links)" },
    heading: { type: "text", label: "Heading", contentEditable: true },
    intro: { type: "textarea", label: "Intro", contentEditable: true },
    highlights: {
      type: "array",
      label: "Highlights",
      arrayFields: { title: { type: "text", contentEditable: true }, description: { type: "textarea", contentEditable: true } },
      defaultItemProps: blankHighlight,
      getItemSummary: (item) => item.title || "Highlight",
    },
    showPhone: {
      type: "radio",
      label: "Phone field",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    submitLabel: { type: "text", label: "Submit label", contentEditable: true },
    submitStyle: buttonField("Bouton d'envoi"),
    tone: toneField,
    headingLevel: headingField,
    image: { type: "text", label: "URL de la photo" },
    imageAlt: { type: "text", label: "Description de la photo" },
  },
  defaultProps: {
    layout: "stacked",
    anchorId: "contact",
    heading: "Parlons de votre projet",
    intro: "Décrivez votre besoin, nous revenons vers vous sous 24 heures.",
    highlights: [
      { title: "Réponse rapide", description: "Retour sous un jour ouvrable." },
      { title: "Sur mesure", description: "Un devis adapté à votre besoin." },
      { title: "Sans engagement", description: "Premier échange gratuit." },
    ],
    showPhone: true,
    submitLabel: "Envoyer le message",
    tone: "default",
  },
  render: ContactForm,
};
