import { pickVariant, variantOptions } from "./tones";

// Page-level motion presets (Puck root `motion`). The root wrapper gets data-motion; all motion is CSS in globals.css
// (scroll reveal on block <section>s + hover on .motion-card / .motion-media / .motion-cta). "none" = no attribute.
export const MOTIONS = ["none", "calm", "warm", "dramatic", "brutal", "deco"] as const;
export type SiteMotion = (typeof MOTIONS)[number];

export const siteMotion = (value: unknown): SiteMotion => pickVariant(value, MOTIONS);

export const motionField = {
  type: "select" as const,
  label: "Motion",
  options: variantOptions([
    ["none", "None"],
    ["calm", "Calm (fade, underline)"],
    ["warm", "Warm (tint)"],
    ["dramatic", "Dramatic (light)"],
    ["brutal", "Brutal (stamp reveal, hard press)"],
    ["deco", "Deco (symmetric)"],
  ]),
};

// Puck root `ornaments`: "none" hides the drawn ornaments of the older layouts (CSS on data-ornament, globals.css). Opt-in:
// pages saved before it (client clones) have no value and keep them.
export const ORNAMENTS = ["full", "none"] as const;
export type SiteOrnaments = (typeof ORNAMENTS)[number];
export const siteOrnaments = (value: unknown): SiteOrnaments => pickVariant(value, ORNAMENTS);
export const ornamentsField = {
  type: "radio" as const,
  label: "Drawn ornaments",
  options: variantOptions([
    ["full", "Show"],
    ["none", "Hide (type, photos and data only)"],
  ]),
};
