// Run: npx tsx src/components/puck-blocks/variants.test.ts
// Pages saved before the structural variants existed have no variant/layout prop: they must keep the old render.
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Navbar, NavbarConfig, navbarVariant } from "./Navbar";
import { FooterConfig, footerVariant } from "./Footer";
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
assert.deepEqual(options(FooterConfig.fields!.variant), ["columns", "simple", "wordmark"]);
assert.deepEqual(options(ShowcaseHeroConfig.fields!.layout), ["board", "centered", "diptych", "editorial", "entry", "horizon", "overlay", "pane", "poster", "sheet", "split", "spotlight"]);
assert.deepEqual(options(StoryConfig.fields!.layout), ["overlap", "quote", "split"]);
assert.deepEqual(options(GalleryConfig.fields!.layout), ["featured", "grid", "masonry", "notebook", "strip"]);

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
