import { createElement } from "react";
import type { ComponentConfig, PuckComponent, Slot } from "@measured/puck";
import { SLOT_RULES } from "@/config/slots";
import { TONES, toneField, type Tone } from "@/components/puck-blocks/tokens/tones";
import { LOCKED } from "../leaf/cell";

export type BandProps = {
  as: "section" | "aside" | "div";
  tone: Tone;
  space: "sm" | "md" | "lg";
  width: "content" | "wide" | "full";
  content: Slot;
};

// Literal class names so Tailwind sees them.
const SPACES = { sm: "py-10", md: "py-16 sm:py-20", lg: "py-20 sm:py-28" };
const WIDTHS = { content: "max-w-5xl", wide: "max-w-7xl", full: "max-w-none" };
const TAGS = { section: "section", aside: "aside", div: "div" } as const;
const pick = <T extends object>(t: T, k: unknown, d: keyof T): T[keyof T] => t[typeof k === "string" && Object.hasOwn(t, k) ? (k as keyof T) : d];

/** What the style carousel shows inside a Band thumbnail: static, no id (src/app/editor/[siteId]/bandPreview.tsx). */
export const BAND_PREVIEW_CHILDREN = [
  { type: "Prose", props: { id: "band-preview-0", eyebrow: "Aperçu", heading: "Une bande de page", level: "h2", body: "Le fond et la couleur du texte suivent le ton choisi.", cta: { label: "", href: "#" } } },
];

export const Band: PuckComponent<BandProps> = ({ as, tone, space, width, content: Content }) => {
  const t = pick(TONES, tone, "default");
  // createElement: a tag picked in render trips react-hooks/static-components.
  return createElement(pick(TAGS, as, "section"), { className: `px-6 ${t.section} ${pick(SPACES, space, "md")}` }, <Content className={`mx-auto flex flex-col gap-8 ${pick(WIDTHS, width, "content")}`} />);
};

export const BandConfig: ComponentConfig<BandProps> = {
  label: "Bande",
  permissions: LOCKED,
  fields: {
    as: { type: "radio", label: "Balise", options: [{ label: "Section", value: "section" }, { label: "Encart", value: "aside" }, { label: "Bloc", value: "div" }] },
    tone: toneField,
    space: { type: "radio", label: "Espacement vertical", options: [{ label: "Serré", value: "sm" }, { label: "Moyen", value: "md" }, { label: "Large", value: "lg" }] },
    width: { type: "radio", label: "Largeur", options: [{ label: "Contenu", value: "content" }, { label: "Large", value: "wide" }, { label: "Pleine", value: "full" }] },
    content: { type: "slot", allow: [...SLOT_RULES.Band.content.allow] },
  },
  defaultProps: { as: "section", tone: "default", space: "md", width: "content", content: [] },
  render: Band,
};
