import type { ComponentConfig, PuckComponent, Slot } from "@measured/puck";
import { SLOT_RULES } from "@/config/slots";
import { LOCKED } from "../leaf/cell";

export type GridProps = {
  ratio: "1-1" | "1-2" | "2-1" | "1-2-1" | "3-2";
  align: "start" | "center" | "stretch";
  gap: "sm" | "md" | "lg";
  mobile: "stack" | "reverse" | "two";
  items: Slot;
};

// Literal class names so Tailwind sees them.
const RATIOS = { "1-1": "lg:grid-cols-2", "1-2": "lg:grid-cols-[1fr_2fr]", "2-1": "lg:grid-cols-[2fr_1fr]", "1-2-1": "lg:grid-cols-[1fr_2fr_1fr]", "3-2": "lg:grid-cols-[3fr_2fr]" };
const ALIGNS = { start: "items-start", center: "items-center", stretch: "items-stretch" };
// Reverse is a flex column below lg, where items-* would shrink leaves to their content width: stretch there, align from lg.
const ALIGNS_LG = { start: "lg:items-start", center: "lg:items-center", stretch: "lg:items-stretch" };
const GAPS = { sm: "gap-4", md: "gap-8", lg: "gap-12" };
const MOBILES = { stack: "grid grid-cols-1", reverse: "flex flex-col-reverse lg:grid", two: "grid grid-cols-2" };
const pick = <T extends object>(t: T, k: unknown, d: keyof T): string => String(t[typeof k === "string" && Object.hasOwn(t, k) ? (k as keyof T) : d]);

export const Grid: PuckComponent<GridProps> = ({ ratio, align, gap, mobile, items: Items }) => {
  const cls = [pick(MOBILES, mobile, "stack"), pick(RATIOS, ratio, "1-1"), mobile === "reverse" ? `items-stretch ${pick(ALIGNS_LG, align, "start")}` : pick(ALIGNS, align, "start"), pick(GAPS, gap, "md")].join(" ");
  return <Items className={cls} />;
};

export const GridConfig: ComponentConfig<GridProps> = {
  label: "Grille",
  permissions: LOCKED,
  fields: {
    ratio: { type: "select", label: "Colonnes", options: [{ label: "1 / 1", value: "1-1" }, { label: "1 / 2", value: "1-2" }, { label: "2 / 1", value: "2-1" }, { label: "1 / 2 / 1", value: "1-2-1" }, { label: "3 / 2", value: "3-2" }] },
    align: { type: "radio", label: "Alignement vertical", options: [{ label: "Haut", value: "start" }, { label: "Centre", value: "center" }, { label: "Étiré", value: "stretch" }] },
    gap: { type: "radio", label: "Espacement", options: [{ label: "Serré", value: "sm" }, { label: "Moyen", value: "md" }, { label: "Large", value: "lg" }] },
    mobile: { type: "select", label: "Sur mobile", options: [{ label: "Empilé", value: "stack" }, { label: "Ordre inversé", value: "reverse" }, { label: "Deux colonnes", value: "two" }] },
    items: { type: "slot", allow: [...SLOT_RULES.Grid.items.allow] },
  },
  defaultProps: { ratio: "1-1", align: "start", gap: "md", mobile: "stack", items: [] },
  render: Grid,
};
