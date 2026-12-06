import type { ComponentConfig } from "@measured/puck";
import { cellField, leafClass, LOCKED, type Cell, type LeafPuck } from "./cell";

export type FactProps = { value: string; label: string; cell?: Cell } & LeafPuck;

export function Fact({ value, label, cell, puck }: FactProps) {
  return (
    <div ref={puck?.dragRef} className={leafClass(cell)}>
      <p className="text-5xl sm:text-6xl">{value}</p>
      {label && <p className="mt-2 text-sm text-muted-foreground">{label}</p>}
    </div>
  );
}

export const FactConfig: ComponentConfig<FactProps> = {
  label: "Chiffre",
  inline: true,
  permissions: LOCKED,
  fields: {
    value: { type: "text", label: "Valeur", contentEditable: true },
    label: { type: "text", label: "Légende", contentEditable: true },
    cell: cellField,
  },
  defaultProps: { value: "12", label: "Années de métier" },
  render: Fact,
};
