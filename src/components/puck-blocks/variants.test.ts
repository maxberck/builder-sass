// Run: npx tsx src/components/puck-blocks/variants.test.ts
// Pages saved before the structural variants existed have no variant/layout prop: they must keep the old render.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Navbar, NavbarConfig, navbarVariant, type NavbarProps } from "./Navbar";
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
assert.deepEqual(options(FooterConfig.fields!.variant), ["bill", "brand", "chart", "colophon", "columns", "construct", "ember", "etiquette", "exlibris", "frieze", "gauge", "grid", "kilim", "lace", "ledger", "manifest", "margin", "pediment", "plaque", "postcard", "poster", "receipt", "simple", "stamp", "stipple", "wordmark", "jali", "hud", "paradox", "rebus", "explicit", "velvet", "comic", "spray", "mascot", "endpaper", "mist", "iris", "agitprop", "azulejo", "speed", "overprint", "wycinanki", "morris", "groove", "facet", "cutout", "herbarium", "tazhib", "moire", "cyanotype", "seal", "relief", "toile", "platform", "heraldic", "credits", "nodes", "fields", "scanbed", "poem", "imprint", "shelf", "nightlog", "colossal", "ladder"].sort());
assert.deepEqual(options(ContactFormConfig.fields!.layout), ["ash", "blocks", "docket", "draft", "index", "letter", "logbook", "lot", "plaque", "pop", "postcard", "poster", "slip", "split", "stacked", "tag", "vignette", "workorder", "filigree", "dialog", "easel", "glyph", "rubric", "gilt", "balloon", "stencil", "puffy", "mounted", "veil", "titlecard", "agit", "tile", "dash", "riso", "folk", "printed", "groove", "facet", "fauve", "specimen", "shamseh", "checker", "cyan", "tanzaku", "gouge", "toile", "billet", "charter", "report", "metadata", "band", "darkbed", "verse", "column", "soft", "nightdesk", "oneword", "proof"].sort());
assert.deepEqual(options(FeaturesConfig.fields!.layout), ["cards", "chronology", "lead", "numbered", "ruled"]);
assert.deepEqual(options(HoursAndAddressConfig.fields!.layout), ["board", "card", "ruled"]);
assert.deepEqual(options(ShowcaseHeroConfig.fields!.layout), ["board", "cameo", "centered", "collage", "colonnade", "diptych", "dots", "editorial", "entry", "fragment", "horizon", "label", "lace", "overlay", "pane", "pasted", "plank", "porthole", "poster", "raster", "sheet", "sketch", "souvenir", "split", "spotlight", "vitrail", "construct", "cartouche", "arcade", "easel", "rebus", "initial", "gilt", "panel", "wall", "bubble", "corners", "haze", "iris", "montage", "tilework", "velocity", "riso", "papercut", "wallpaper", "swirl", "cubist", "fauve", "plate", "miniature", "moire", "cyanotype", "woodblock", "linocut", "toile", "sachplakat", "blazon", "witness", "micro", "field", "scan", "concrete", "masthead", "utility", "flash", "stretch", "specimen"].sort());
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
// easel: on a primary-tone section the canvas field falls back to muted so the framed card stays distinct.
assert.ok(el(ContactForm, { ...cf, layout: "easel", tone: "default" }).includes("max-w-5xl px-4 py-12 sm:px-12 sm:py-16 bg-primary"), "easel: blue-hour field");
assert.ok(el(ContactForm, { ...cf, layout: "easel", tone: "primary" }).includes("max-w-5xl px-4 py-12 sm:px-12 sm:py-16 bg-muted"), "easel: primary tone -> muted field");
for (const l of options(FeaturesConfig.fields!.layout)) el(Features, { layout: l, heading: "H", items: [] });
const ha = HoursAndAddressConfig.defaultProps as HoursAndAddressProps;
const oldHours = { ...ha, layout: undefined };
assert.match(el(HoursAndAddress, oldHours), /rounded-\[var\(--radius\)\] border px-6/, "old HoursAndAddress keeps its card");
for (const l of options(HoursAndAddressConfig.fields!.layout)) el(HoursAndAddress, { ...ha, layout: l });
for (const v of ["margin", "postcard", "construct", "poster", "lace", "chart", "etiquette", "exlibris", "kilim", "pediment", "gauge", "stipple", "jali", "hud", "paradox", "rebus", "explicit", "velvet", "comic", "spray", "mascot", "endpaper", "mist", "iris", "agitprop", "azulejo", "speed", "overprint", "wycinanki", "morris", "groove", "facet", "cutout", "herbarium", "tazhib", "moire", "cyanotype", "seal", "relief", "toile", "platform", "heraldic", "credits", "nodes", "fields", "scanbed", "poem", "imprint", "shelf", "nightlog", "colossal", "ladder"]) assert.ok(el(Footer, { variant: v, text: "T", email: "", brand: "B", address: "Rue 1\n1000 Bxl", note: "N", facts: [{ label: "Lundi", value: "Fermé" }] }).includes("Fermé"), `${v} shows facts`);
assert.ok(el(Footer, { variant: "receipt", text: "T", email: "", facts: [{ label: "Lundi", value: "Fermé" }] }).includes("Fermé"), "receipt shows facts");
console.log("variants ok");

// Overlay navbar can be picked by clients above any block: it must carry its own dark backing
// (white text on bg-black/55 over white = 4.8:1), not rely on the hero's scrim.
const overlayNav = renderToStaticMarkup(createElement(Navbar, { variant: "overlay", brand: "B", links: [] }));
assert.match(overlayNav, /bg-black\/55/, "overlay navbar has its own readable backing");
console.log("overlay nav ok");

// Mobile menu: every variant gets a burger + a native popover sheet (one list, each label once, so the inline-edit node
// is never duplicated); the editor keeps the plain list (no popover, no burger) so labels stay editable at any width.
{
  const links = [{ label: "La carte", href: "/carte" }, { label: "Réserver", href: "/contact" }];
  for (const variant of options(NavbarConfig.fields!.variant) as NavbarProps["variant"][]) {
    const live = renderToStaticMarkup(createElement(Navbar, { variant, brand: "B", tagline: "T", links }));
    assert.equal(live.match(/popover="auto"/g)?.length, 1, `${variant}: one popover sheet`);
    assert.equal(live.match(/popovertarget="site-menu"/gi)?.length, 2, `${variant}: open + close triggers`);
    assert.match(live, /popovertargetaction="hide"/i, `${variant}: close trigger`);
    assert.match(live, /class="site-burger[^"]*lg:hidden/, `${variant}: burger hidden from lg`);
    assert.match(live, /class="site-menu lg:contents"/, `${variant}: sheet becomes the inline list from lg`);
    assert.equal(live.match(/La carte/g)?.length, 1, `${variant}: each label rendered once`);
    assert.ok(/aria-label="Pages du site"/.test(live) || />Pages</.test(live), `${variant}: trigger has an accessible name`);
    assert.ok(!/\bbg-white\b|#fff/i.test(live), `${variant}: no pure white surface`);
    const edit = renderToStaticMarkup(createElement(Navbar, { variant, brand: "B", tagline: "T", links, puck: { isEditing: true } }));
    assert.ok(!edit.includes("popover") && !edit.includes("site-burger"), `${variant}: editor keeps the plain list`);
    assert.equal(edit.match(/La carte/g)?.length, 1, `${variant}: editor label once`);
  }
}
console.log("mobile nav ok");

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

// --- Anti-slop hover/motion gate: no scale lifts, float-ups, blurred shadow glows or gimmick loops ---
{
  const dir = new URL("./", import.meta.url);
  const SLOP = /\b(?:group-)?hover:(?:scale-|-translate-y-|shadow-(?:sm|md|lg|xl|2xl)|drop-shadow|blur)|\banimate-(?:bounce|pulse|ping|spin)\b|\btransition-all\b/;
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
    const src = readFileSync(new URL(f, dir), "utf8");
    assert.ok(!SLOP.test(src), `${f}: banned hover/animation class ${src.match(SLOP)?.[0]}`);
  }
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  const start = css.indexOf("@keyframes site-reveal-calm");
  const presets = css.slice(start, css.indexOf('/* Menu "ticket" layout', start));
  assert.ok(start > 0 && presets.includes('data-motion="brutal"'), "motion preset CSS found");
  assert.ok(!/\bscale\(|\bscale:/.test(presets), "motion presets: no scale() on sections, cards or images");
  assert.ok(!/translateY\(-|translate\(-?\d+px,\s*-/.test(presets), "motion presets: no float-up lift");
  // No sideways drift: entrances and hovers never move along X (a translateX(-24px) reveal slipped through once).
  assert.ok(!/translateX\(|translate\(\s*-?[1-9]/.test(presets), "motion presets: no horizontal translate");
  const hovers = [...presets.matchAll(/:hover[^{]*\{([^}]*)\}/g)].map((m) => m[1]).join(";");
  assert.ok(!/transform:\s*translate/.test(hovers), "motion presets: hover never moves a card, image or CTA");
  for (const [, body] of presets.matchAll(/@keyframes site-reveal-\w+\s*\{([^}]*\})\s*\}/g)) assert.ok(!/translateX|translate\(/.test(body), `reveal keyframes: no sideways move (${body.trim()})`);
  assert.match(presets, /@keyframes site-reveal-brutal \{ from \{ clip-path: inset\(0 0 100% 0\); \} \}/, "brutal reveal is the vertical stamp");
  for (const [, value] of presets.matchAll(/box-shadow:\s*([^;]+);/g)) {
    for (const shadow of value.split(/,(?![^(]*\))/)) {
      const lengths = shadow.trim().replace(/^inset\s+/, "").split(/\s+/);
      assert.ok(lengths.length < 3 || /^0(px)?$/.test(lengths[2]) || !/^\d/.test(lengths[2]), `motion presets: blurred shadow "${shadow.trim()}"`);
    }
  }
  assert.ok(!/\bblur\(|drop-shadow\(/.test(presets), "motion presets: no blur/glow filters");
  console.log("anti-slop motion gate ok");
}
