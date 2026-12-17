// Run: npx tsx scripts/pair-attributes.ts [min=3]
// Pairs of demos sharing >= min attributes among skeleton, fonts, palette (OKLab bg+primary < 0.05), headers, footer,
// form, motion; the navbar counts half. Same measures as restaurants.test.ts / themes.test.ts, applied to every pair.
import { RESTAURANTS } from "../prisma/restaurants";
import { THEMES } from "../src/components/puck-blocks/tokens/themes";

type R = (typeof RESTAURANTS)[number];
const oklab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const apart = (a: string, b: string) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i]));
const vars = (r: R) => (THEMES as Record<string, Record<string, string>>)[r.theme];
const look = (b: { type: string; props: object }) => {
  const p = b.props as { layout?: string; variant?: string };
  return `${b.type}:${p.layout ?? p.variant ?? ""}`;
};
const find = (r: R, type: string) => r.pages.flatMap((p) => p.content).find((b) => b.type === type);
const skeleton = (r: R) => r.pages[0].content.filter((b) => b.type !== "Navbar" && b.type !== "Footer").map((b) => (b.type === r.signature.split(":")[0] ? "SIG" : b.type)).join(">");
const headers = (r: R) => r.pages.slice(1).map((p) => look(p.content[1]));

const ATTRS: [string, number, (a: R, b: R) => boolean][] = [
  ["skeleton", 1, (a, b) => skeleton(a) === skeleton(b)],
  ["fonts", 1, (a, b) => vars(a)["--site-heading"] === vars(b)["--site-heading"] && vars(a)["--site-body"] === vars(b)["--site-body"]],
  ["palette", 1, (a, b) => apart(vars(a)["--background"], vars(b)["--background"]) + apart(vars(a)["--primary"], vars(b)["--primary"]) < 0.05],
  ["headers", 1, (a, b) => headers(a).filter((h, i) => h === headers(b)[i]).length >= 2],
  ["footer", 1, (a, b) => look(find(a, "Footer")!) === look(find(b, "Footer")!)],
  ["form", 1, (a, b) => look(find(a, "ContactForm")!) === look(find(b, "ContactForm")!)],
  ["motion", 1, (a, b) => a.motion === b.motion],
  ["nav", 0.5, (a, b) => look(find(a, "Navbar")!) === look(find(b, "Navbar")!)],
];

const min = Number(process.argv[2] ?? 3);
const key = (r: R) => r.domain.replace(".localhost", "");
const rows: [number, string][] = [];
for (let i = 0; i < RESTAURANTS.length; i++)
  for (let j = i + 1; j < RESTAURANTS.length; j++) {
    const [a, b] = [RESTAURANTS[i], RESTAURANTS[j]];
    const hit = ATTRS.filter(([, , f]) => f(a, b));
    const score = hit.reduce((s, [, w]) => s + w, 0);
    if (score >= min) rows.push([score, `| ${key(a)} | ${key(b)} | ${score} | ${hit.map(([n]) => n).join(", ")} |`]);
  }
console.log(`| a | b | shared | attributes |\n|---|---|---|---|`);
for (const [, row] of rows.sort((x, y) => y[0] - x[0])) console.log(row);
console.log(`\n${rows.length} pairs share >= ${min} attributes`);
