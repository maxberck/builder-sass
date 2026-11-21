// Run: npx tsx src/lib/demo.test.ts
import assert from "node:assert/strict";
import { demoData, demoSiteKey, findDemoPage, prefixDemoLinks } from "./demo";
import { RESTAURANTS } from "../../prisma/restaurants";

const base = "/demo/kuro-izakaya";
const links = (href: string) => prefixDemoLinks({ links: [{ href }] }, base).links[0].href;
assert.equal(links("/carte"), "/demo/kuro-izakaya/carte");
assert.equal(links("/"), "/demo/kuro-izakaya");
assert.equal(links("/contact#reservation"), "/demo/kuro-izakaya/contact#reservation");
for (const keep of ["#reservation", "mailto:a@b.example", "tel:+3225379204", "https://www.openstreetmap.org/x", "//evil.example/x", ""])
  assert.equal(links(keep), keep, `unchanged: ${keep}`);
assert.equal(prefixDemoLinks({ primaryHref: "/carte", mapUrl: "/x" }, base).primaryHref, "/demo/kuro-izakaya/carte", "any *Href key");
assert.equal(prefixDemoLinks({ mapUrl: "/x" }, base).mapUrl, "/x", "non-href keys untouched");

const input = { links: [{ href: "/carte" }] };
prefixDemoLinks(input, base);
assert.equal(input.links[0].href, "/carte", "does not mutate the seed data");

assert.equal(demoSiteKey(RESTAURANTS[2]), "kuro-izakaya");
assert.equal(findDemoPage("nope", undefined), null);
assert.equal(findDemoPage("toString", undefined), null);
assert.equal(findDemoPage("kuro-izakaya", ["x"]), null);
assert.equal(findDemoPage("kuro-izakaya", ["carte", "x"]), null);
assert.equal(findDemoPage("kuro-izakaya", undefined)?.page.slug, "/");
assert.equal(findDemoPage("kuro-izakaya", ["carte"])?.page.slug, "/carte");

const data = demoData(findDemoPage("kuro-izakaya", ["contact"])!);
assert.equal((data.root.props as { theme?: string }).theme, "izakaya");
const form = data.content.find((b) => b.type === "ContactForm");
assert.equal((form?.props as { preview?: boolean }).preview, true, "contact form disabled in previews");
const nav = data.content[0].props as { links: { href: string }[] };
assert.equal(nav.links[1].href, "/demo/kuro-izakaya/carte");

console.log("demo ok");
