import { createElement, type ReactNode } from "react";

// Per-button style: a bounded set built on theme tokens only (pairs themes.test.ts measures).
// No known value on any axis = the block keeps its own classes (`fallback`), so old pages render byte-identical.
export type ButtonStyle = { look?: "" | "solid" | "outline" | "text"; size?: "" | "sm" | "md" | "lg"; radius?: "" | "theme" | "square" | "pill" };
export type CtaAlign = "" | "start" | "center" | "end";

const LOOKS = {
  solid: (onPrimary: boolean) => (onPrimary ? "bg-primary-foreground text-primary motion-cta" : "bg-primary text-primary-foreground motion-cta"),
  outline: () => "border border-current/25 hover:bg-current/5",
  text: () => "underline underline-offset-4 decoration-current/40 hover:decoration-current",
};
const SIZES = { sm: "px-4 py-2 text-sm", md: "px-6 py-3", lg: "px-8 py-4 text-lg" };
const RADII = { theme: "rounded-[var(--radius)]", square: "rounded-none", pill: "rounded-full" };
const ALIGNS = { start: "justify-start", center: "justify-center", end: "justify-end" };

const known = <T extends object>(table: T, v: unknown): v is keyof T => typeof v === "string" && Object.hasOwn(table, v);

export function ctaClass(style: ButtonStyle | undefined, fallback: string, onPrimary = false): string {
  const { look, size, radius } = style ?? {};
  const l = known(LOOKS, look), s = known(SIZES, size), r = known(RADII, radius);
  if (!l && !s && !r) return fallback;
  return [
    "inline-flex items-center gap-2 font-medium",
    LOOKS[l ? look : "solid"](onPrimary),
    SIZES[s ? size : "md"],
    RADII[r ? radius : "theme"],
  ].join(" ");
}

export function alignClass(align: CtaAlign | undefined, fallback: string): string {
  return known(ALIGNS, align) ? ALIGNS[align] : fallback;
}

export const buttonField = (label: string) => ({
  type: "object" as const,
  label,
  objectFields: {
    look: { type: "select" as const, label: "Apparence", options: [{ label: "Par défaut", value: "" }, { label: "Plein", value: "solid" }, { label: "Contour", value: "outline" }, { label: "Texte", value: "text" }] },
    size: { type: "select" as const, label: "Taille", options: [{ label: "Par défaut", value: "" }, { label: "Petit", value: "sm" }, { label: "Moyen", value: "md" }, { label: "Grand", value: "lg" }] },
    radius: { type: "select" as const, label: "Coins", options: [{ label: "Par défaut", value: "" }, { label: "Thème", value: "theme" }, { label: "Carrés", value: "square" }, { label: "Arrondis", value: "pill" }] },
  },
});

export const alignField = {
  type: "radio" as const,
  label: "Alignement des boutons",
  options: [{ label: "Par défaut", value: "" }, { label: "Gauche", value: "start" }, { label: "Centre", value: "center" }, { label: "Droite", value: "end" }],
};

/** `base` plus the alignment, for a row that has no justify class of its own (nothing added, not even a space, when unset). */
export const withAlign = (base: string, align: CtaAlign | undefined) => [base, rowAlign(align, "")].filter(Boolean).join(" ");

/** A button row's justify when set, plus `w-full`: in a column with items-center/start the row would shrink to its buttons. */
export const rowAlign = (align: CtaAlign | undefined, fallback: string) => (known(ALIGNS, align) ? `w-full ${ALIGNS[align]}` : fallback);

/** A set style replaces the whole class; `keep` holds the classes the button needs to sit in its layout (margin, self-alignment). */
export function ctaWith(keep: string, style: ButtonStyle | undefined, fallback: string, onPrimary = false): string {
  const c = ctaClass(style, fallback, onPrimary);
  return c === fallback ? c : `${keep} ${c}`;
}

/** A lone button with no row of its own: wrapped in a justified row only when an alignment is set (else returned as is). */
export function alignRow(align: CtaAlign | undefined, node: ReactNode): ReactNode {
  const a = alignClass(align, "");
  return a && node ? createElement("div", { className: `flex w-full ${a}` }, node) : node;
}
