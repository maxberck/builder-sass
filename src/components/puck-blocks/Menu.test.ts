// Run: npx tsx src/components/puck-blocks/Menu.test.ts
import assert from "node:assert/strict";
import { groupMenu } from "./menu/Menu";

const dish = (section: string, name: string) => ({ section, name, description: "", price: "", allergens: "", pairing: "" });

const groups = groupMenu([dish("Entrées", "a"), dish("Plats", "b"), dish(" Entrées ", "c"), dish("", "d")]);
assert.deepEqual(groups.map((g) => g.title), ["Entrées", "Plats", ""], "first-seen section order, trimmed titles");
assert.deepEqual(groups[0].items.map((i) => i.name), ["a", "c"], "dishes keep their order inside a section");
assert.deepEqual(groups[2].items.map((i) => i.name), ["d"], "dishes without a section go to an untitled group");
assert.deepEqual(groupMenu([]), []);

console.log("menu ok");
