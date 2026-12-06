import type { ComponentConfig, PuckComponent, Slot } from "@measured/puck";
import { SLOT_RULES } from "@/config/slots";
import { LOCKED } from "../leaf/cell";

export type SplitProps = {
  side: "left" | "right";
  asideWidth: "narrow" | "half";
  stickyAside: boolean;
  mobile: "main-first" | "aside-first";
  main: Slot;
  aside: Slot;
};

// Columns follow visual order on lg (the aside is moved with `order`), so the narrow one is first when the aside is on the left.
const COLS = {
  "left-narrow": "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
  "right-narrow": "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  "left-half": "lg:grid-cols-2",
  "right-half": "lg:grid-cols-2",
};

export const Split: PuckComponent<SplitProps> = ({ side, asideWidth, stickyAside, mobile, main: Main, aside: Aside }) => {
  const key = `${side === "right" ? "right" : "left"}-${asideWidth === "half" ? "half" : "narrow"}` as keyof typeof COLS;
  const first = mobile === "aside-first";
  return (
    <div className={`grid grid-cols-1 gap-8 lg:gap-12 ${COLS[key]}`}>
      <Main className={["min-w-0 space-y-6", first && "max-lg:order-2", side === "left" && "lg:order-2"].filter(Boolean).join(" ")} />
      <Aside
        className={["min-w-0 space-y-6", first && "max-lg:order-1", side === "left" && "lg:order-1", stickyAside === true && "lg:sticky lg:top-24 lg:self-start"].filter(Boolean).join(" ")}
      />
    </div>
  );
};

export const SplitConfig: ComponentConfig<SplitProps> = {
  label: "Principal et latéral",
  permissions: LOCKED,
  fields: {
    side: { type: "radio", label: "Côté du bloc latéral", options: [{ label: "Gauche", value: "left" }, { label: "Droite", value: "right" }] },
    asideWidth: { type: "radio", label: "Largeur du bloc latéral", options: [{ label: "Étroit", value: "narrow" }, { label: "Moitié", value: "half" }] },
    stickyAside: { type: "radio", label: "Latéral fixe au défilement", options: [{ label: "Non", value: false }, { label: "Oui", value: true }] },
    mobile: { type: "radio", label: "Sur mobile", options: [{ label: "Principal d'abord", value: "main-first" }, { label: "Latéral d'abord", value: "aside-first" }] },
    main: { type: "slot", allow: [...SLOT_RULES.Split.main.allow] },
    aside: { type: "slot", allow: [...SLOT_RULES.Split.aside.allow] },
  },
  defaultProps: { side: "right", asideWidth: "narrow", stickyAside: false, mobile: "main-first", main: [], aside: [] },
  render: Split,
};
