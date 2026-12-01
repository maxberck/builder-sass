import { pickVariant, variantOptions } from "./tones";

// Page-level motion presets (Puck root `motion`). The root wrapper gets data-motion; all motion is CSS in globals.css
// (scroll reveal on block <section>s + hover on .motion-card / .motion-media / .motion-cta). "none" = no attribute.
export const MOTIONS = ["none", "calm", "warm", "dramatic", "brutal", "deco", "ink", "lift"] as const;
export type SiteMotion = (typeof MOTIONS)[number];

export const siteMotion = (value: unknown): SiteMotion => pickVariant(value, MOTIONS);

export const motionField = {
  type: "select" as const,
  label: "Motion",
  options: variantOptions([
    ["none", "Aucune"],
    ["calm", "Calme (fondu, soulignement)"],
    ["warm", "Chaleureuse (teinte)"],
    ["dramatic", "Théâtrale (lumière)"],
    ["brutal", "Franche (tampon, appui net)"],
    ["deco", "Art déco (symétrique)"],
    ["ink", "Encre (impression, inversion)"],
    ["lift", "Levée (bord franc)"],
  ]),
};

// Puck root `ornaments`: "none" hides the drawn ornaments of the older layouts (CSS on data-ornament, globals.css). Opt-in:
// pages saved before it (client clones) have no value and keep them.
export const ORNAMENTS = ["full", "none"] as const;
export type SiteOrnaments = (typeof ORNAMENTS)[number];
export const siteOrnaments = (value: unknown): SiteOrnaments => pickVariant(value, ORNAMENTS);
export const ornamentsField = {
  type: "radio" as const,
  label: "Ornements dessinés",
  options: variantOptions([
    ["full", "Afficher"],
    ["none", "Masquer"],
  ]),
};
