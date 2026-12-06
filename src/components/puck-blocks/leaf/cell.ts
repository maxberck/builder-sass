// Where a leaf sits in its parent's grid. Empty choices add no class, so a leaf alone keeps its own layout.
export type Cell = { span?: "" | "1" | "2" | "full"; align?: "" | "start" | "center" | "end"; sticky?: boolean };

const SPANS = { "1": "col-span-1", "2": "col-span-2", full: "col-span-full" };
const ALIGNS = { start: "self-start", center: "self-center", end: "self-end" };
const known = <T extends object>(t: T, v: unknown): v is keyof T => typeof v === "string" && Object.hasOwn(t, v);

export function cellClass(cell: Cell | undefined): string {
  const { span, align, sticky } = cell ?? {};
  return [known(SPANS, span) && SPANS[span], known(ALIGNS, align) && ALIGNS[align], sticky === true && "sticky top-24"].filter(Boolean).join(" ");
}

export const cellField = {
  type: "object" as const,
  label: "Place dans la grille",
  objectFields: {
    span: { type: "select" as const, label: "Largeur", options: [{ label: "Par défaut", value: "" }, { label: "1 colonne", value: "1" }, { label: "2 colonnes", value: "2" }, { label: "Pleine largeur", value: "full" }] },
    align: { type: "select" as const, label: "Alignement vertical", options: [{ label: "Par défaut", value: "" }, { label: "Haut", value: "start" }, { label: "Centre", value: "center" }, { label: "Bas", value: "end" }] },
    sticky: { type: "radio" as const, label: "Reste visible au défilement", options: [{ label: "Non", value: false }, { label: "Oui", value: true }] },
  },
};

/** Puck's own render props a leaf reads: the drag handle (null on the public site). */
export type LeafPuck = { puck?: { isEditing?: boolean; dragRef?: ((el: Element | null) => void) | null } };

export const LOCKED = { drag: false, delete: false, duplicate: false, insert: false } as const;

/** Root class of a leaf: shrinkable in its grid, plus its cell. */
export const leafClass = (cell: Cell | undefined, extra = "") => ["min-w-0", extra, cellClass(cell)].filter(Boolean).join(" ");
