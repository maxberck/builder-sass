// Run: npx tsx src/components/puck-blocks/themes.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FONTS, fontOptions, fontVars } from "./tokens/fonts";
import { REQUIRED_THEME_VARS, THEMES, themeStyle } from "./tokens/themes";

for (const [name, vars] of Object.entries(THEMES)) {
  if (name === "default") continue;
  for (const v of REQUIRED_THEME_VARS) assert.ok((vars as Record<string, string>)[v], `${name} defines ${v}`);
}
assert.ok(Object.keys(THEMES).length >= 6, "default + 5 restaurant presets");

// Pages saved before themes existed have no root theme: they must keep the global look.
assert.deepEqual(themeStyle(undefined), {});
assert.deepEqual(themeStyle("unknown"), {});
assert.deepEqual(themeStyle("toString"), {}, "prototype keys are not presets");
assert.equal((themeStyle("izakaya") as Record<string, string>)["--background"], THEMES.izakaya["--background"]);

// WCAG 2.1 contrast (relative luminance of sRGB hex colors).
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
assert.ok(contrast("#000000", "#ffffff") > 20.9 && contrast("#777777", "#ffffff") < 4.5, "contrast helper sanity");
const PAIRS = [["--foreground", "--background"], ["--card-foreground", "--card"], ["--primary-foreground", "--primary"], ["--muted-foreground", "--background"], ["--muted-foreground", "--muted"], ["--primary", "--background"]] as const;
for (const [name, vars] of Object.entries(THEMES)) {
  if (name === "default") continue;
  const v = vars as Record<string, string>;
  for (const [fg, bg] of PAIRS) {
    const ratio = contrast(v[fg], v[bg]);
    assert.ok(ratio >= 4.5, `${name}: ${fg} on ${bg} = ${ratio.toFixed(2)} (< 4.5)`);
  }
}

// No pure white surface (anti-slop: tinted paper or deep non-black only, brand-color-typography-director step 4).
for (const [name, vars] of Object.entries(THEMES)) {
  if (name === "default") continue;
  const v = vars as Record<string, string>;
  for (const s of ["--background", "--card", "--muted"]) assert.doesNotMatch(v[s].toLowerCase(), /^#f{3}(f{3})?$/, `${name}: ${s} is pure white`);
}
// Sites 56-65 on: the ring (data marks, rules) reads at 3:1 on the page and on the muted band.
for (const name of ["fumoir", "fermenterie", "lambic", "grotte", "dosage", "edition", "glacier", "matinal", "durbuy", "lamian", "maregraphe", "delacroix", "clepsydre", "koz"]) {
  const v = (THEMES as Record<string, Record<string, string>>)[name];
  assert.ok(v, `${name} preset exists`);
  for (const bg of ["--background", "--muted"]) assert.ok(contrast(v["--ring"], v[bg]) >= 3, `${name}: --ring on ${bg} < 3:1`);
}

// Palettes stay apart (2026-11-30: 29 of 65 presets were a red primary on cream paper). Distance = OKLab, background + primary.
const oklab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const apart = (a: string, b: string) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i]));
const MIN_APART = 0.03;
const presets = Object.entries(THEMES).filter(([n]) => n !== "default") as [string, Record<string, string>][];
let nearest: [number, string] = [9, ""];
for (let i = 0; i < presets.length; i++)
  for (let j = i + 1; j < presets.length; j++) {
    const [[an, a], [bn, b]] = [presets[i], presets[j]];
    const d = apart(a["--primary"], b["--primary"]) + apart(a["--background"], b["--background"]);
    if (d < nearest[0]) nearest = [d, `${an} / ${bn}`];
  }
assert.ok(nearest[0] >= MIN_APART, `palettes too close: ${nearest[1]} (${nearest[0].toFixed(3)} < ${MIN_APART})`);
const redOnPaper = presets.filter(([, v]) => {
  const [bg, p] = [oklab(v["--background"]), oklab(v["--primary"])];
  const hue = ((Math.atan2(p[2], p[1]) * 180) / Math.PI + 360) % 360;
  return bg[0] >= 0.5 && Math.hypot(p[1], p[2]) >= 0.04 && hue < 45;
});
assert.ok(redOnPaper.length <= 16, `${redOnPaper.length} presets are a red primary on light paper (max 16): ${redOnPaper.map(([n]) => n).join(", ")}`);
assert.equal(new Set(presets.map(([, v]) => `${v["--site-heading"]}|${v["--site-body"]}`)).size, presets.length, "one font pairing per preset");

// Font catalog (tokens/fonts.ts): the faces the presets already self-host, picked per block.
const declared = new Set([...readFileSync(new URL("../../app/fonts.ts", import.meta.url), "utf8").matchAll(/variable: "--font-([a-z0-9-]+)"/g)].map((m) => m[1]));
for (const [k, f] of Object.entries(FONTS)) {
  assert.ok(f.css.startsWith(`var(--font-${k})`), `${k} css starts with its variable`);
  assert.ok(declared.has(k), `--font-${k} is declared in src/app/fonts.ts`);
}
for (const [name, vars] of Object.entries(THEMES) as [string, Record<string, string>][])
  for (const v of ["--site-heading", "--site-body"])
    if (vars[v]) assert.ok(FONTS[/var\(--font-([a-z0-9-]+)\)/.exec(vars[v])![1]], `${name} ${v} has a catalog entry`);
const labels = Object.values(FONTS).map((f) => f.label);
assert.equal(new Set(labels).size, labels.length, "font labels are unique");
assert.ok(labels.every((l) => !/[()]/.test(l)), "font labels have no parentheses");
assert.deepEqual(fontOptions[0], { value: "", label: "Thème" });
assert.equal(fontOptions.length, Object.keys(FONTS).length + 1);
assert.equal(fontVars("", ""), null);
assert.equal(fontVars("nope"), null);
assert.equal(fontVars("toString", "constructor"), null, "prototype keys are not fonts");
const pv = fontVars("playfair") as Record<string, string>;
assert.ok(pv["--site-heading"] && !("fontFamily" in pv), "heading only: no body family");
const bv = fontVars(undefined, "lora") as Record<string, string>;
assert.equal(bv.fontFamily, "var(--site-body)");
assert.ok(!("--site-heading" in bv));

console.log(`themes ok (nearest palettes ${nearest[1]} ${nearest[0].toFixed(3)}, ${redOnPaper.length} red on paper)`);
