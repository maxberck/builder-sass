import type { ComponentConfig } from "@measured/puck";
import { buttonField, ctaClass, type ButtonStyle } from "@/components/puck-blocks/tokens/buttons";
import { cellField, leafClass, LOCKED, type Cell, type LeafPuck } from "./cell";

export type ProseProps = {
  eyebrow: string;
  heading: string;
  level: "h2" | "h3";
  body: string;
  cta?: { label: string; href: string; style?: ButtonStyle };
  cell?: Cell;
} & LeafPuck;

export function Prose({ eyebrow, heading, level, body, cta, cell, puck }: ProseProps) {
  const H = level === "h3" ? "h3" : "h2"; // never h1: the page's one h1 is the opening block's
  return (
    <div ref={puck?.dragRef} className={leafClass(cell)}>
      {eyebrow && <p className="text-xs tracking-[0.25em] text-muted-foreground uppercase">{eyebrow}</p>}
      {heading && <H className="mt-3 text-3xl text-balance sm:text-4xl">{heading}</H>}
      {body && <p className="mt-4 max-w-prose text-pretty whitespace-pre-line text-muted-foreground">{body}</p>}
      {typeof cta?.label === "string" && cta.label && (
        <a href={typeof cta.href === "string" ? cta.href : "#"} className={`mt-6 ${ctaClass(cta.style, "inline-flex items-center gap-2 rounded-[var(--radius)] bg-primary px-6 py-3 font-medium text-primary-foreground motion-cta")}`}>
          {cta.label}
        </a>
      )}
    </div>
  );
}

export const ProseConfig: ComponentConfig<ProseProps> = {
  label: "Texte",
  inline: true,
  permissions: LOCKED,
  fields: {
    eyebrow: { type: "text", label: "Surtitre", contentEditable: true },
    heading: { type: "text", label: "Titre", contentEditable: true },
    level: { type: "radio", label: "Niveau du titre", options: [{ label: "Titre 2", value: "h2" }, { label: "Titre 3", value: "h3" }] },
    body: { type: "textarea", label: "Texte (ligne vide = nouveau paragraphe)", contentEditable: true },
    cta: {
      type: "object",
      label: "Bouton",
      objectFields: { label: { type: "text", label: "Libellé" }, href: { type: "text", label: "Lien" }, style: buttonField("Style du bouton") },
    },
    cell: cellField,
  },
  defaultProps: { eyebrow: "Surtitre", heading: "Un titre", level: "h2", body: "Quelques lignes pour présenter ce qui compte.", cta: { label: "", href: "#" } },
  render: Prose,
};
