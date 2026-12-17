import type { ComponentConfig, PuckComponent, Slot } from "@measured/puck";
import { SLOT_RULES } from "@/config/slots";
import { LOCKED } from "../leaf/cell";

export type SwitcherProps = { threshold: "sm" | "md" | "lg"; items: Slot };

// Stacked below the container's width, one row above it: a container query, no script.
const ROWS = {
  sm: "@sm:grid-flow-col @sm:grid-cols-none @sm:auto-cols-fr",
  md: "@md:grid-flow-col @md:grid-cols-none @md:auto-cols-fr",
  lg: "@lg:grid-flow-col @lg:grid-cols-none @lg:auto-cols-fr",
};

export const Switcher: PuckComponent<SwitcherProps> = ({ threshold, items: Items }) => {
  const row = typeof threshold === "string" && Object.hasOwn(ROWS, threshold) ? ROWS[threshold] : ROWS.md;
  return (
    <div className="@container">
      <Items className={`grid grid-cols-1 gap-8 ${row}`} />
    </div>
  );
};

export const SwitcherConfig: ComponentConfig<SwitcherProps> = {
  label: "Rangée adaptative",
  permissions: LOCKED,
  fields: {
    threshold: { type: "radio", label: "Passe en rangée dès", options: [{ label: "Petit", value: "sm" }, { label: "Moyen", value: "md" }, { label: "Grand", value: "lg" }] },
    items: { type: "slot", allow: [...SLOT_RULES.Switcher.items.allow] },
  },
  defaultProps: { threshold: "md", items: [] },
  render: Switcher,
};
