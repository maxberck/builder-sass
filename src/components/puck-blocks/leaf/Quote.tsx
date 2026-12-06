import type { ComponentConfig } from "@measured/puck";
import { cellField, leafClass, LOCKED, type Cell, type LeafPuck } from "./cell";

export type QuoteProps = { quote: string; cite: string; cell?: Cell } & LeafPuck;

export function Quote({ quote, cite, cell, puck }: QuoteProps) {
  return (
    <figure ref={puck?.dragRef} className={leafClass(cell, "border-s-2 border-primary ps-6")}>
      <blockquote className="text-2xl text-balance sm:text-3xl">{quote}</blockquote>
      {cite && <figcaption className="mt-4 text-sm text-muted-foreground">{cite}</figcaption>}
    </figure>
  );
}

export const QuoteConfig: ComponentConfig<QuoteProps> = {
  label: "Citation",
  inline: true,
  permissions: LOCKED,
  fields: {
    quote: { type: "textarea", label: "Citation", contentEditable: true },
    cite: { type: "text", label: "Auteur", contentEditable: true },
    cell: cellField,
  },
  defaultProps: { quote: "Une phrase qui donne envie de pousser la porte.", cite: "Un client" },
  render: Quote,
};
