import type { ComponentConfig } from "@measured/puck";
import { ItemActions, type Editable } from "@/components/puck-blocks/editing";
import { buttonField, ctaWith, type ButtonStyle } from "@/components/puck-blocks/tokens/buttons";
import { TONES, glue, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";

// « Combien êtes-vous ? »: the guest picks a party size, set as giant type, and reads what it changes: the table, the time it is
// kept, the notice. Native radios (arrow keys) and CSS, no JS; every answer is open in the editor so all of it can be edited.
export type Party = { size: string; table: string; stay: string; lead: string; note: string; actionLabel: string; actionHref: string; actionStyle?: ButtonStyle };
export type ConvivesProps = { eyebrow: string; heading: string; intro: string; tableLabel: string; stayLabel: string; leadLabel: string; parties: Party[]; footnote: string; tone: Tone } & Editable;

const blank: Party = { size: "8", table: "Table à convenir", stay: "", lead: "", note: "", actionLabel: "", actionHref: "" };

export function Convives({ eyebrow, heading, intro, tableLabel, stayLabel, leadLabel, parties, footnote, tone, puck, id }: ConvivesProps) {
  const t = TONES[tone] ?? TONES.default;
  const list = (parties ?? []).filter((p) => p.size);
  const open = !!puck?.isEditing;
  // A label would take the caret of its inline text to the radio.
  const Size = open ? "div" : "label";
  return (
    <section className={`px-6 py-20 sm:py-24 ${t.section}`}>
      <div className="mx-auto max-w-6xl">
        {eyebrow && <p className="text-xs tracking-[0.3em] uppercase">{eyebrow}</p>}
        {heading && <h2 className="mt-3 text-3xl leading-tight sm:text-4xl">{glue(heading)}</h2>}
        {intro && <p className={`mt-4 max-w-prose ${t.muted}`}>{intro}</p>}
        {list.length > 0 && (
          <fieldset className="mt-8 min-w-0">
            <legend className="sr-only">Nombre de convives</legend>
            {/* Sizes first, on one wrapping line; the answers follow (order-1), full width. */}
            <div className={open ? "space-y-8" : "flex flex-wrap gap-x-8 gap-y-2"}>
              {list.map((p, i) => (
                <div key={i} className={open ? "" : "group contents"}>
                  <Size className="site-heading relative block min-w-0 cursor-pointer border-b-4 border-current/25 pb-2 text-[min(var(--site-cap,99rem),clamp(3.5rem,10vw,8rem))] leading-none tabular-nums group-has-[:checked]:border-current hover:border-current/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-current">
                    {/* No id in a style thumbnail: several share the page, so no group. */}
                    {!open && <input type="radio" name={id && `${id}-size`} defaultChecked={i === 0} className="sr-only" />}
                    {p.size}
                  </Size>
                  <div className={open ? "mt-4" : "order-1 hidden basis-full pt-6 group-has-[:checked]:block"}>
                    <dl className="flex flex-wrap gap-x-10 gap-y-6 [&>*]:min-w-min [&>*]:flex-[1_1_26%]">
                      {[[tableLabel, p.table], [stayLabel, p.stay], [leadLabel, p.lead]].map(([label, value], k) =>
                        value && (
                          <div key={k} className="border-t border-current/40 pt-3">
                            <dt className={`text-sm ${t.muted}`}>{label}</dt>
                            <dd className="mt-1 text-lg font-medium">{value}</dd>
                          </div>
                        ),
                      )}
                    </dl>
                    {p.note && <p className={`mt-6 max-w-prose ${t.muted}`}>{p.note}</p>}
                    {p.actionLabel && <a href={p.actionHref} className={ctaWith("mt-6 min-h-11", p.actionStyle, "motion-cta mt-6 inline-flex min-h-11 items-center bg-foreground px-5 py-2 text-sm font-medium text-background")}>{p.actionLabel}</a>}
                    {open && id && <div><ItemActions id={id} prop="parties" index={parties.indexOf(p)} /></div>}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>
        )}
        {open && id && <div className="mt-4"><ItemActions id={id} prop="parties" blank={blank} addLabel="+ Ajouter une taille de table" /></div>}
        {footnote && <p className={`mt-10 text-sm ${t.muted}`}>{footnote}</p>}
      </div>
    </section>
  );
}

export const ConvivesConfig: ComponentConfig<ConvivesProps> = {
  label: "Combien êtes-vous ?",
  fields: {
    eyebrow: { type: "text", label: "Surtitre", contentEditable: true },
    heading: { type: "text", label: "Titre", contentEditable: true },
    intro: { type: "textarea", label: "Introduction", contentEditable: true },
    parties: {
      type: "array",
      label: "Tailles de table",
      arrayFields: {
        size: { type: "text", label: "Convives", contentEditable: true },
        table: { type: "text", label: "Table", contentEditable: true },
        stay: { type: "text", label: "Durée", contentEditable: true },
        lead: { type: "text", label: "Délai", contentEditable: true },
        note: { type: "textarea", label: "Précision", contentEditable: true },
        actionLabel: { type: "text", label: "Texte du bouton", contentEditable: true },
        actionHref: { type: "text", label: "Lien du bouton" },
        actionStyle: buttonField("Bouton d'action"),
      },
      defaultItemProps: blank,
      getItemSummary: (item) => item.size || "Taille de table",
    },
    tableLabel: { type: "text", label: "Intitulé de la table", contentEditable: true },
    stayLabel: { type: "text", label: "Intitulé de la durée", contentEditable: true },
    leadLabel: { type: "text", label: "Intitulé du délai", contentEditable: true },
    footnote: { type: "text", label: "Note de bas", contentEditable: true },
    tone: toneField,
  },
  defaultProps: {
    eyebrow: "Réserver",
    heading: "Combien êtes-vous ?",
    intro: "",
    tableLabel: "Votre table",
    stayLabel: "Gardée",
    leadLabel: "À prévenir",
    parties: [
      { size: "1", table: "Au comptoir", stay: "1 h 15", lead: "Sans réserver", note: "", actionLabel: "", actionHref: "" },
      { size: "2", table: "Près de la fenêtre", stay: "1 h 45", lead: "Le jour même, avant 11 h", note: "", actionLabel: "Réserver à deux", actionHref: "/contact" },
      { size: "3–4", table: "Table ronde", stay: "2 h", lead: "24 h à l’avance", note: "", actionLabel: "Réserver une table", actionHref: "/contact" },
      { size: "5+", table: "Grande table", stay: "La soirée", lead: "72 h à l’avance", note: "Une seule table par service.", actionLabel: "Écrire pour un groupe", actionHref: "/contact" },
    ],
    footnote: "",
    tone: "default",
  },
  render: Convives,
};
