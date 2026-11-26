import { createElement, type ComponentProps } from "react";

// Shared section color variants, mapped to theme tokens so global site theming applies.
export const TONES = {
  default: { section: "bg-background text-foreground", muted: "text-muted-foreground", card: "bg-card text-card-foreground border-border" },
  muted: { section: "bg-muted text-foreground", muted: "text-muted-foreground", card: "bg-background text-foreground border-border" },
  primary: { section: "bg-primary text-primary-foreground", muted: "text-primary-foreground/80", card: "bg-primary-foreground/10 border-primary-foreground/20" },
} as const;

export type Tone = keyof typeof TONES;

export const toneField = {
  type: "select" as const,
  label: "Color",
  options: [
    { label: "Default", value: "default" },
    { label: "Muted", value: "muted" },
    { label: "Brand", value: "primary" },
  ],
};

/** Returns `value` when it is one of `allowed`, else `allowed[0]` (the pre-variant default render). */
export const pickVariant = <T extends string>(value: unknown, allowed: readonly T[]): T =>
  allowed.includes(value as T) ? (value as T) : allowed[0];

/** Puck radio/select options from a [value, label] list. */
export const variantOptions = (pairs: readonly (readonly [string, string])[]) => pairs.map(([value, label]) => ({ value, label }));

/** Opt-in page title for blocks that can open a subpage (no hero): each page renders exactly one h1. */
export const headingField = {
  type: "radio" as const,
  label: "Titre principal de la page (h1)",
  options: [
    { label: "Non", value: "h2" },
    { label: "Oui", value: "h1" },
  ],
};
/** h1 only when the block opts in (`headingLevel: "h1"`), else the usual h2; same classes either way. */
export const Heading = ({ level, ...props }: { level: unknown } & ComponentProps<"h2">) => createElement(level === "h1" ? "h1" : "h2", props);
