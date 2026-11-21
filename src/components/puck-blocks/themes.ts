import type { CSSProperties } from "react";

// Site-wide presets picked in the Puck root. They override the shadcn tokens on the page wrapper,
// so every block (written against bg-background, text-primary…) follows the restaurant's identity.
// Fonts come from next/font variables declared in src/app/layout.tsx.
export const REQUIRED_THEME_VARS = [
  "--background", "--foreground", "--card", "--card-foreground", "--primary", "--primary-foreground",
  "--muted", "--muted-foreground", "--border", "--input", "--ring", "--radius", "--site-heading", "--site-body",
] as const;

type ThemeVars = Partial<Record<(typeof REQUIRED_THEME_VARS)[number], string>>;

const sans = "var(--font-instrument), ui-sans-serif, system-ui, sans-serif";

export const THEMES = {
  default: {},
  // Nordic fine dining: bone paper, ink, sage. Square corners, light serif display.
  nordique: {
    "--background": "#f3f1ec", "--foreground": "#1d211f", "--card": "#fbfaf7", "--card-foreground": "#1d211f",
    "--primary": "#3f5546", "--primary-foreground": "#f3f1ec", "--muted": "#e7e4dc", "--muted-foreground": "#585e59",
    "--border": "#d9d5cb", "--input": "#cfcabe", "--ring": "#3f5546", "--radius": "0rem",
    "--site-heading": "var(--font-fraunces), Georgia, serif", "--site-body": sans,
  },
  // Rustic trattoria: cream, espresso, terracotta. Soft corners, high-contrast serif.
  trattoria: {
    "--background": "#f6eee2", "--foreground": "#2b1d14", "--card": "#fffaf2", "--card-foreground": "#2b1d14",
    "--primary": "#a63f24", "--primary-foreground": "#fff7ee", "--muted": "#ecdcc5", "--muted-foreground": "#65503f",
    "--border": "#dcc7aa", "--input": "#cdb595", "--ring": "#a63f24", "--radius": "0.75rem",
    "--site-heading": "var(--font-playfair), Georgia, serif", "--site-body": "var(--font-lora), Georgia, serif",
  },
  // Tokyo izakaya: charcoal night, rice-paper text, lantern vermilion (ink text on it: white fails 4.5:1 on a near-black page). Square, mincho display.
  izakaya: {
    "--background": "#121112", "--foreground": "#ece6da", "--card": "#1c1a1b", "--card-foreground": "#ece6da",
    "--primary": "#e5533a", "--primary-foreground": "#140b09", "--muted": "#1f1c1c", "--muted-foreground": "#a89f92",
    "--border": "#332e2c", "--input": "#3d3735", "--ring": "#e5533a", "--radius": "0rem",
    "--site-heading": "var(--font-mincho), 'Hiragino Mincho ProN', serif", "--site-body": sans,
  },
  // Wood-fired bakery-bistro: wheat, soot, ember. Generous rounding, chunky grotesque.
  fournil: {
    "--background": "#efe6d6", "--foreground": "#231a12", "--card": "#f8f2e6", "--card-foreground": "#231a12",
    "--primary": "#a8481a", "--primary-foreground": "#fbf4e8", "--muted": "#e3d6bf", "--muted-foreground": "#645240",
    "--border": "#d4c3a5", "--input": "#c6b391", "--ring": "#a8481a", "--radius": "1.25rem",
    "--site-heading": "var(--font-bricolage), ui-sans-serif, sans-serif", "--site-body": sans,
  },
  // Belle-époque brasserie: cream linen, bottle green, brass. Tight corners, display serif.
  brasserie: {
    "--background": "#f4efe3", "--foreground": "#14241c", "--card": "#fbf8f0", "--card-foreground": "#14241c",
    "--primary": "#1f3b2d", "--primary-foreground": "#efe3c2", "--muted": "#e8e0cc", "--muted-foreground": "#4f5a4a",
    "--border": "#cfc5ab", "--input": "#c2b796", "--ring": "#1f3b2d", "--radius": "0.25rem",
    "--site-heading": "var(--font-dm-serif), Georgia, serif", "--site-body": sans,
  },
} satisfies Record<string, ThemeVars>;

export type ThemePreset = keyof typeof THEMES;

/** Inline CSS variables for a preset; unknown or missing theme = {} (global look, pre-theme pages unchanged). */
export const themeStyle = (theme: string | undefined): CSSProperties =>
  (theme && Object.hasOwn(THEMES, theme) ? THEMES[theme as ThemePreset] : {}) as CSSProperties;

export const themeField = {
  type: "select" as const,
  label: "Site theme",
  options: [
    { label: "Default", value: "default" },
    { label: "Nordique (fine dining)", value: "nordique" },
    { label: "Trattoria", value: "trattoria" },
    { label: "Izakaya (dark)", value: "izakaya" },
    { label: "Fournil (bakery-bistro)", value: "fournil" },
    { label: "Brasserie", value: "brasserie" },
  ],
};
