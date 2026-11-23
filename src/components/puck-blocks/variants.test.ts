// Run: npx tsx src/components/puck-blocks/variants.test.ts
// Pages saved before the structural variants existed have no variant/layout prop: they must keep the old render.
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Navbar, NavbarConfig, navbarVariant } from "./Navbar";
import { Footer, FooterConfig, footerVariant } from "./Footer";
import { ContactForm, ContactFormConfig, contactLayout, type ContactFormProps } from "./ContactForm";
import { Features, FeaturesConfig, featuresLayout } from "./Features";
import { HoursAndAddress, HoursAndAddressConfig, hoursLayout, type HoursAndAddressProps } from "./HoursAndAddress";
import { ShowcaseHeroConfig, heroLayout } from "./ShowcaseHero";
import { StoryConfig, storyLayout } from "./Story";
import { GalleryConfig, galleryLayout } from "./Gallery";
import { MOTIONS, siteMotion, motionField } from "./motion";
import { puckConfig } from "../../config/puck.config";

assert.equal(navbarVariant({}), "bar");
assert.equal(navbarVariant({ variant: "nope" as never }), "bar");
assert.equal(navbarVariant({ variant: "ribbon" }), "ribbon");
assert.equal(footerVariant({}), "simple");
assert.equal(footerVariant({ variant: "wordmark" }), "wordmark");
assert.equal(footerVariant({ variant: "receipt" }), "receipt");
assert.equal(contactLayout({}), "stacked");
assert.equal(contactLayout({ layout: "constructor" as never }), "stacked");
assert.equal(contactLayout({ layout: "logbook" }), "logbook");
assert.equal(featuresLayout({}), "cards");
assert.equal(featuresLayout({ layout: "lead" }), "lead");
assert.equal(hoursLayout({}), "card");
assert.equal(hoursLayout({ layout: "nope" }), "card");
assert.equal(hoursLayout({ layout: "board" }), "board");
assert.equal(heroLayout({}), "centered");
assert.equal(heroLayout({ layout: "editorial" }), "editorial");
assert.equal(heroLayout({ layout: "poster" }), "poster");
assert.equal(storyLayout({}), "split");
assert.equal(storyLayout({ layout: "toString" as never }), "split", "prototype keys are not layouts");
assert.equal(galleryLayout({ layout: "x" as never }), "grid");
assert.equal(galleryLayout({ layout: "featured" }), "featured");

// Every variant the renderer knows is selectable in the editor (and nothing else).
const options = (f: unknown) => ((f as { options: { value: string }[] }).options ?? []).map((o) => o.value).sort();
assert.deepEqual(options(NavbarConfig.fields!.variant), ["bar", "centered", "minimal", "overlay", "ribbon"]);
assert.deepEqual(options(FooterConfig.fields!.variant), ["bill", "brand", "colophon", "columns", "ember", "frieze", "grid", "ledger", "manifest", "plaque", "receipt", "simple", "stamp", "wordmark"]);
assert.deepEqual(options(ContactFormConfig.fields!.layout), ["ash", "docket", "index", "letter", "logbook", "plaque", "pop", "slip", "split", "stacked", "tag", "vignette", "workorder"]);
assert.deepEqual(options(FeaturesConfig.fields!.layout), ["cards", "chronology", "lead", "numbered", "ruled"]);
assert.deepEqual(options(HoursAndAddressConfig.fields!.layout), ["board", "card", "ruled"]);
assert.deepEqual(options(ShowcaseHeroConfig.fields!.layout), ["board", "cameo", "centered", "collage", "colonnade", "diptych", "dots", "editorial", "entry", "fragment", "horizon", "label", "overlay", "pane", "plank", "porthole", "poster", "raster", "sheet", "split", "spotlight", "vitrail"]);
assert.deepEqual(options(StoryConfig.fields!.layout), ["overlap", "quote", "split"]);
assert.deepEqual(options(GalleryConfig.fields!.layout), ["featured", "grid", "masonry", "notebook", "strip"]);

// Old pages (no layout/variant, no facts) and empty arrays render every variant without crashing.
const el = (C: unknown, p: object) => renderToStaticMarkup(createElement(C as never, p));
const cf = ContactFormConfig.defaultProps as ContactFormProps;
const oldContact = { ...cf, layout: undefined };
assert.match(el(ContactForm, oldContact), /rounded-xl border p-4/, "old ContactForm keeps its highlight cards");
for (const v of options(FooterConfig.fields!.variant)) el(Footer, { variant: v, text: "T", email: "a@b.c", brand: "B" });
for (const l of options(ContactFormConfig.fields!.layout)) {
  const out = el(ContactForm, { ...cf, layout: l, highlights: [] });
  for (const f of ['name="name"', 'name="email"', 'name="message"', 'name="website"']) assert.ok(out.includes(f), `${l}: ${f}`);
}
for (const l of options(FeaturesConfig.fields!.layout)) el(Features, { layout: l, heading: "H", items: [] });
const ha = HoursAndAddressConfig.defaultProps as HoursAndAddressProps;
const oldHours = { ...ha, layout: undefined };
assert.match(el(HoursAndAddress, oldHours), /rounded-\[var\(--radius\)\] border px-6/, "old HoursAndAddress keeps its card");
for (const l of options(HoursAndAddressConfig.fields!.layout)) el(HoursAndAddress, { ...ha, layout: l });
assert.ok(el(Footer, { variant: "receipt", text: "T", email: "", facts: [{ label: "Lundi", value: "Fermé" }] }).includes("Fermé"), "receipt shows facts");
console.log("variants ok");

// Overlay navbar can be picked by clients above any block: it must carry its own dark backing
// (white text on bg-black/55 over white = 4.8:1), not rely on the hero's scrim.
const overlayNav = renderToStaticMarkup(createElement(Navbar, { variant: "overlay", brand: "B", links: [] }));
assert.match(overlayNav, /bg-black\/55/, "overlay navbar has its own readable backing");
console.log("overlay nav ok");

// Page-level motion (root field): old pages have none and render no attribute; the editor never reveals.
assert.equal(siteMotion(undefined), "none");
assert.equal(siteMotion("toString"), "none");
assert.equal(siteMotion("brutal"), "brutal");
assert.deepEqual(options(motionField), [...MOTIONS].sort());
const root = (p: object) => renderToStaticMarkup(createElement(puckConfig.root!.render as never, p, null));
assert.ok(!root({}).includes("data-motion"), "old pages: no motion attribute");
assert.ok(!root({ motion: "none" }).includes("data-motion"), "none: no motion attribute");
assert.ok(root({ motion: "calm" }).includes('data-motion="calm"'));
assert.ok(!root({ motion: "calm" }).includes("data-editing"), "live site: no editor flag");
assert.ok(root({ motion: "calm", puck: { isEditing: true } }).includes("data-editing"), "editor flag set");
console.log("motion ok");
