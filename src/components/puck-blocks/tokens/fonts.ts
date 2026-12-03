import type { CSSProperties } from "react";
import { THEMES } from "./themes";

// Faces the presets already self-host (src/app/fonts.ts), derived from THEMES so no font is declared twice.
export type FontEntry = { label: string; css: string; word?: string };

// Real typeface names (src/app/fonts/LICENSES.txt); keys not listed are the key in title case.
const LABELS: Record<string, string> = {
  "abril": "Abril Fatface", "albert": "Albert Sans", "archivo-black": "Archivo Black", "archivo-narrow": "Archivo Narrow",
  "atkinson": "Atkinson Hyperlegible", "baskerville": "Libre Baskerville", "big-shoulders": "Big Shoulders",
  "bodoni": "Bodoni Moda", "bricolage": "Bricolage Grotesque", "caslon-display": "Libre Caslon Display", "caslon-text": "Libre Caslon Text",
  "cormorant": "Cormorant Garamond", "crimson": "Crimson Pro", "dela-gothic": "Dela Gothic One", "della-respira": "Della Respira",
  "dm-sans": "DM Sans", "dm-serif": "DM Serif Display", "eb-garamond": "EB Garamond", "exo": "Exo 2", "familjen": "Familjen Grotesk",
  "geist-mono": "Geist Mono", "gilda": "Gilda Display", "gothic-a1": "Gothic A1", "goudy": "Sorts Mill Goudy", "grenze": "Grenze Gotisch",
  "hanken": "Hanken Grotesk", "im-fell": "IM Fell English", "inter-tight": "Inter Tight", "instrument": "Instrument Sans",
  "instrument-serif": "Instrument Serif", "jakarta": "Plus Jakarta Sans", "jetbrains": "JetBrains Mono", "josefin": "Josefin Sans",
  "lobster-two": "Lobster Two", "luckiest": "Luckiest Guy", "mincho": "Zen Old Mincho", "mochiy": "Mochiy Pop One",
  "mplus-rounded": "M PLUS Rounded 1c", "noto-serif-display": "Noto Serif Display", "old-standard": "Old Standard TT",
  "paytone": "Paytone One", "pixelify": "Pixelify Sans", "playfair": "Playfair Display", "plex-sans": "IBM Plex Sans",
  "plex-serif": "IBM Plex Serif", "public-sans": "Public Sans", "red-hat": "Red Hat Text", "rozha": "Rozha One", "rubik-mono": "Rubik Mono One",
  "schibsted": "Schibsted Grotesk", "sedgwick": "Sedgwick Ave Display", "source-sans": "Source Sans 3", "source-serif": "Source Serif 4",
  "space-grotesk": "Space Grotesk", "special-elite": "Special Elite", "spectral-sc": "Spectral SC", "spline": "Spline Sans",
  "stardos": "Stardos Stencil", "vazirmatn": "Vazirmatn", "work-sans": "Work Sans", "yeseva": "Yeseva One", "young-serif": "Young Serif",
  "yuji": "Yuji Syuku", "zen-kaku": "Zen Kaku Gothic New", "libre-franklin": "Libre Franklin", "league-gothic": "League Gothic",
};
const titled = (k: string) => k.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

const KEY = /^var\(--font-([a-z0-9-]+)\)/;
export const FONTS: Record<string, FontEntry> = {};
for (const vars of Object.values(THEMES) as Record<string, string>[]) {
  for (const prop of ["--site-heading", "--site-body"]) {
    const css = vars[prop];
    const key = css && KEY.exec(css)?.[1];
    if (!key) continue;
    const entry = (FONTS[key] ??= { label: LABELS[key] || titled(key), css }); // first theme's fallback stack wins
    const word = Number(vars["--site-word"]);
    // the cap must hold for the widest use of a face as heading
    if (prop === "--site-heading" && vars["--site-word"] && !(Number(entry.word) >= word)) entry.word = vars["--site-word"];
  }
}

export const fontOptions = [
  { value: "", label: "Thème" },
  ...Object.entries(FONTS).map(([value, f]) => ({ value, label: f.label })).sort((a, b) => a.label.localeCompare(b.label, "fr")),
];

const known = (k?: string) => (k && Object.hasOwn(FONTS, k) ? FONTS[k] : undefined);

// Per-block override: custom properties re-declared on the block root so its text follows the picked faces.
export function fontVars(heading?: string, body?: string): (CSSProperties & Record<`--${string}`, string>) | null {
  const [h, b] = [known(heading), known(body)];
  if (!h && !b) return null;
  const out: CSSProperties & Record<`--${string}`, string> = {};
  if (h) {
    out["--site-heading"] = h.css;
    if (h.word) out["--site-word"] = h.word;
  }
  if (b) {
    out["--site-body"] = b.css;
    out.fontFamily = "var(--site-body)";
  }
  return out;
}
