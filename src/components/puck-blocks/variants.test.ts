// Run: npx tsx src/components/puck-blocks/variants.test.ts
// Pages saved before the structural variants existed have no variant/layout prop: they must keep the old render.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Navbar, NavbarConfig, navbarVariant, type NavbarProps } from "./navigation/Navbar";
import { Footer, FooterConfig, footerVariant } from "./footer/Footer";
import { ContactForm, ContactFormConfig, contactLayout, type ContactFormProps } from "./contact/ContactForm";
import { Features, FeaturesConfig, featuresLayout } from "./editorial/Features";
import { HoursAndAddress, HoursAndAddressConfig, hoursLayout, type HoursAndAddressProps } from "./info/HoursAndAddress";
import { ShowcaseHeroConfig, heroLayout } from "./hero/ShowcaseHero";
import { StoryConfig, storyLayout } from "./editorial/Story";
import { GalleryConfig, galleryLayout } from "./editorial/Gallery";
import { MOTIONS, siteMotion, motionField, siteOrnaments } from "./tokens/motion";
import { puckConfig } from "@/config/puck.config";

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
assert.deepEqual(options(NavbarConfig.fields!.variant), ["action", "bar", "centered", "contents", "dock", "drawer", "index", "minimal", "overlay", "rail", "ribbon", "split", "stacked"]);
assert.deepEqual(options(FooterConfig.fields!.variant), ["addressled", "agitprop", "azulejo", "bill", "brand", "chart", "colophon", "colossal", "columns", "comic", "construct", "corners", "credits", "cutout", "cyanotype", "ember", "endpaper", "etiquette", "exlibris", "explicit", "facet", "fields", "frieze", "gauge", "grid", "groove", "halfsplit", "heraldic", "herbarium", "hoursled", "hud", "imprint", "index2", "iris", "jali", "kilim", "lace", "ladder", "ledger", "letterfoot", "lowright", "manifest", "margin", "mascot", "mist", "moire", "morris", "nightlog", "nodes", "oneline", "overprint", "paradox", "pediment", "photoband", "plaque", "platform", "poem", "postcard", "poster", "rebus", "receipt", "relief", "scanbed", "seal", "shelf", "simple", "slashes", "speed", "spinefoot", "spray", "stackrows", "stamp", "statement", "stipple", "tablefoot", "tazhib", "toile", "velvet", "wordmark", "wycinanki"].sort());
assert.deepEqual(options(ContactFormConfig.fields!.layout), ["after", "agit", "ash", "balloon", "band", "billet", "blocks", "cells", "charter", "checker", "column", "cyan", "darkbed", "dash", "dialog", "docket", "draft", "easel", "facet", "fauve", "fieldrow", "filigree", "folk", "footnotes", "gilt", "glyph", "gouge", "groove", "halves", "index", "inverse", "ledger", "letter", "logbook", "lot", "message", "metadata", "mounted", "narrow", "nightdesk", "oneword", "photo", "plaque", "pop", "postcard", "poster", "printed", "proof", "puffy", "report", "riso", "rubric", "sentence", "shamseh", "sidebar", "slip", "soft", "specimen", "spine", "split", "stacked", "stencil", "tag", "tanzaku", "three", "tile", "titlecard", "toile", "veil", "verse", "vignette", "workorder"].sort());
assert.deepEqual(options(FeaturesConfig.fields!.layout), ["cards", "chronology", "lead", "margin", "numbered", "photos", "ruled", "sentence", "years"]);
assert.deepEqual(options(HoursAndAddressConfig.fields!.layout), ["address", "board", "card", "halves", "ruled", "table"]);
assert.deepEqual(options(ShowcaseHeroConfig.fields!.layout), ["arcade", "aside", "band", "bandsplit", "bifolio", "bigprice", "blazon", "block", "board", "bubble", "cameo", "cartouche", "centered", "clockline", "collage", "colonnade", "concrete", "construct", "corners", "crown", "cubist", "cyanotype", "diptych", "dots", "easel", "editorial", "entry", "facade", "facts", "fauve", "field", "flash", "folio", "fragment", "gaugeline", "gilt", "gutter", "haze", "horizon", "initial", "inlay", "iris", "label", "lace", "ledgerside", "linocut", "masthead", "micro", "miniature", "mirror", "moire", "montage", "overlay", "pane", "panel", "panelright", "papercut", "pasted", "plank", "plate", "porthole", "poster", "quarter", "raster", "rebus", "riso", "sachplakat", "scan", "sheet", "sheetorder", "sketch", "skyline", "souvenir", "specimen", "split", "spotlight", "stackline", "stretch", "swirl", "tilework", "title", "toile", "tower", "tray", "trio", "triple", "utility", "velocity", "vitrail", "wall", "wallpaper", "window", "witness", "woodblock"].sort());
assert.deepEqual(options(StoryConfig.fields!.layout), ["columns", "inset", "overlap", "quote", "split"]);
assert.deepEqual(options(GalleryConfig.fields!.layout), ["featured", "grid", "masonry", "notebook", "staggered", "strip"]);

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
// is never duplicated), in the editor too. A style thumbnail (editing, no id) has the burger but wires nothing: several share a page.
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
    assert.match(live, /class="site-burger[^"]*"[^>]*><span aria-hidden/, `${variant}: a drawn burger, with or without its word`);
    const edit = renderToStaticMarkup(createElement(Navbar, { variant, brand: "B", tagline: "T", links, puck: { isEditing: true }, id: "nav" }));
    assert.equal(edit, live, `${variant}: the editor shows the published bar`);
    const thumb = renderToStaticMarkup(createElement(Navbar, { variant, brand: "B", tagline: "T", links, puck: { isEditing: true } }));
    assert.ok(thumb.includes("site-burger") && !/popovertarget="|id="site-menu"/i.test(thumb), `${variant}: thumbnail wires nothing`);
    assert.equal(edit.match(/La carte/g)?.length, 1, `${variant}: editor label once`);
  }
  // `note` is the fact of `contents`; the other looks leave it out. `drawer` and `dock` hold tagline and button once.
  const full = { brand: "B", tagline: "Slogan", links: [{ ...links[0], note: "18 plats" }, links[1]], actionLabel: "Appeler", actionHref: "/contact" };
  for (const variant of options(NavbarConfig.fields!.variant) as NavbarProps["variant"][])
    assert.equal(renderToStaticMarkup(createElement(Navbar, { ...full, variant })).includes("18 plats"), variant === "contents", `${variant}: note`);
  for (const variant of ["dock", "drawer"] as const) for (const s of ["Slogan", "Appeler"])
    assert.equal(renderToStaticMarkup(createElement(Navbar, { ...full, variant })).split(s).length, 2, `${variant}: ${s} once`);
  for (const variant of ["dock", "contents", "drawer"] as const) renderToStaticMarkup(createElement(Navbar, { variant, brand: "B", links: [] }));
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
assert.ok(!root({}).includes("data-ornaments") && !root({ ornaments: "full" }).includes("data-ornaments"), "old pages keep their ornaments");
assert.ok(root({ ornaments: "none" }).includes('data-ornaments="none"'));
assert.equal(siteOrnaments("toString"), "full");
console.log("motion ok");

// --- Anti-slop hover/motion gate: no scale lifts, float-ups, blurred shadow glows or gimmick loops ---
{
  const dir = new URL("./", import.meta.url);
  const SLOP = /\b(?:group-)?hover:(?:scale-|-translate-y-|shadow-(?:sm|md|lg|xl|2xl)|drop-shadow|blur)|\banimate-(?:bounce|pulse|ping|spin)\b|\btransition-all\b/;
  // Recursive: blocks live in family folders. The count keeps the gate from passing on an empty list.
  const sources = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
  assert.ok(sources.length > 100, `gate reads every block (${sources.length} files)`);
  for (const f of sources) {
    const src = readFileSync(new URL(f, dir), "utf8");
    // Resting surfaces too: no blurred shadow, no blur / glass, no sideways scroller (native scrollbar or slide chrome).
    assert.ok(!/\bshadow-(?:2xs|xs|sm|md|lg|xl|2xl)\b|backdrop-|\bblur-/.test(src), `${f}: blurred shadow, blur or glass`);
    for (const [, v] of src.matchAll(/\bshadow-\[([^\]]+)\]/g))
      for (const part of v.replace(/_/g, " ").split(/,(?![^(]*\))/)) assert.match(part.trim().replace(/^inset /, ""), /^-?\d+(px)? -?\d+(px)? 0(px)?( |$)/, `${f}: shadow with a blur (${part})`);
    assert.ok(!/overflow-x-(?:auto|scroll)|snap-x|scrollbar/.test(src), `${f}: sideways scroller`);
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
  // Reveal window (2026-11-30: `entry 80%` left up to 55 % of the screen blank): a fixed 120px, and brutal shows its first step at once.
  assert.match(css, /animation-range: entry 0px entry 120px;/, "reveal ends 120px after a section enters");
  assert.match(css, /site-reveal-brutal; animation-timing-function: steps\(3, start\)/, "brutal: first stamp step is immediate");
  assert.match(presets, /@keyframes site-reveal-brutal \{ from \{ clip-path: inset\(0 0 100% 0\); \} \}/, "brutal reveal is the vertical stamp");
  assert.match(presets, /@keyframes site-reveal-lift \{ from \{ clip-path: inset\(120px -32px -32px\); \} to \{ clip-path: inset\(-32px\); \} \}/, "lift: a px edge with two inset ends (a share or `none` would blank the screen or jump)");
  for (const m of MOTIONS.filter((m) => m !== "none")) assert.ok(css.includes(`[data-motion="${m}"]:not([data-editing]) > :is(section, [data-font]):nth-child(n + 3)`) && css.includes(`@keyframes site-reveal-${m} `) && css.includes(`[data-motion="${m}"] .site-menu:popover-open {`), `${m}: reveal and sheet entrance`);
  for (const [, value] of presets.matchAll(/box-shadow:\s*([^;]+);/g)) {
    for (const shadow of value.split(/,(?![^(]*\))/)) {
      const lengths = shadow.trim().replace(/^inset\s+/, "").split(/\s+/);
      assert.ok(lengths.length < 3 || /^0(px)?$/.test(lengths[2]) || !/^\d/.test(lengths[2]), `motion presets: blurred shadow "${shadow.trim()}"`);
    }
  }
  assert.ok(!/\bblur\(|drop-shadow\(/.test(presets), "motion presets: no blur/glow filters");
  console.log("anti-slop motion gate ok");
}
