// Run: npx tsx src/components/puck-blocks/themes.test.ts
import assert from "node:assert/strict";
import { REQUIRED_THEME_VARS, THEMES, themeStyle } from "./themes";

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
for (const name of ["fumoir", "fermenterie", "lambic", "grotte", "dosage", "edition", "glacier", "matinal", "durbuy", "lamian"]) {
  const v = (THEMES as Record<string, Record<string, string>>)[name];
  assert.ok(v, `${name} preset exists`);
  for (const bg of ["--background", "--muted"]) assert.ok(contrast(v["--ring"], v[bg]) >= 3, `${name}: --ring on ${bg} < 3:1`);
}

console.log("themes ok");
