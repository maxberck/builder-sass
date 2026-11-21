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

console.log("themes ok");
