import { createElement, type ComponentProps } from "react";

// Shared section color variants, mapped to theme tokens so global site theming applies.
export const TONES = {
  default: { section: "bg-background text-foreground", muted: "text-muted-foreground", card: "bg-card text-card-foreground border-border" },
  muted: { section: "bg-muted text-foreground", muted: "text-muted-foreground", card: "bg-background text-foreground border-border" },
  primary: { section: "bg-primary text-primary-foreground", muted: "text-primary-foreground", card: "bg-primary-foreground/10 border-primary-foreground/20" },
} as const;

export type Tone = keyof typeof TONES;

export const toneField = {
  type: "select" as const,
  label: "Couleur",
  options: [
    { label: "Défaut", value: "default" },
    { label: "Doux", value: "muted" },
    { label: "Marque", value: "primary" },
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
/** French typography for headings: a short word (« de », « à », « au »…) is tied to the next one by a non-breaking space, and a
 *  trailing street number to its street, so a balanced heading never ends a line on it (« TABLE DE / DURBUY » → « TABLE / DE DURBUY »).
 *  `max` caps a tied unit's length: shared blocks keep 10 characters, what `--site-word` (themes.ts) sizes phone headings for; a
 *  longer unit in a wide display face would split mid-word (2026-11-29: « de la Senne » in Ultra). Code measured live for its sites (the 56-65
 *  openings, forms and signatures) passes `Infinity`. Strings only: in the editor a heading is an inline node and stays as typed. */
const SHORT = /^(à|de|du|des|le|la|les|en|et|au|aux|un|une|sur|par)$/i;
export function glue<T>(text: T, max = 10): T {
  if (typeof text !== "string") return text;
  const words = text.split(/ +/);
  const units: string[] = [];
  for (const w of words) {
    const last = units[units.length - 1];
    const prev = last?.split("\u00a0").pop() ?? "";
    const fits = (cap: number) => last !== undefined && last.length + 1 + w.length <= cap;
    const number = w === words[words.length - 1] && /^\d{1,4}[a-z]?$/i.test(w);
    const tie = SHORT.test(prev) ? fits(max) : number && fits(max);
    if (tie) units[units.length - 1] = `${last}\u00a0${w}`;
    else units.push(w);
  }
  return units.join(" ") as T;
}

/** h1 only when the block opts in (`headingLevel: "h1"`), else the usual h2; same classes either way. */
export const Heading = ({ level, children, ...props }: { level: unknown } & ComponentProps<"h2">) => createElement(level === "h1" ? "h1" : "h2", props, glue(children));
