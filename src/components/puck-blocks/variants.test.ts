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

assert.equal(navbarVariant({}), "bar");
assert.equal(navbarVariant({ variant: "nope" as never }), "bar");
assert.equal(navbarVariant({ variant: "ribbon" }), "ribbon");
assert.equal(footerVariant({}), "simple");
assert.equal(footerVariant({ variant: "wordmark" }), "wordmark");
assert.equal(heroLayout({}), "centered");
assert.equal(heroLayout({ layout: "editorial" }), "editorial");
assert.equal(storyLayout({}), "split");
assert.equal(storyLayout({ layout: "toString" as never }), "split", "prototype keys are not layouts");
assert.equal(galleryLayout({ layout: "x" as never }), "grid");
assert.equal(galleryLayout({ layout: "featured" }), "featured");

// Every variant the renderer knows is selectable in the editor (and nothing else).
const options = (f: unknown) => ((f as { options: { value: string }[] }).options ?? []).map((o) => o.value).sort();
assert.deepEqual(options(NavbarConfig.fields!.variant), ["bar", "centered", "minimal", "overlay", "ribbon"]);
assert.deepEqual(options(FooterConfig.fields!.variant), ["columns", "simple", "wordmark"]);
assert.deepEqual(options(ShowcaseHeroConfig.fields!.layout), ["centered", "editorial", "overlay", "split"]);
assert.deepEqual(options(StoryConfig.fields!.layout), ["overlap", "quote", "split"]);
assert.deepEqual(options(GalleryConfig.fields!.layout), ["featured", "grid", "masonry", "strip"]);

console.log("variants ok");

// Overlay navbar can be picked by clients above any block: it must carry its own dark backing
// (white text on bg-black/55 over white = 4.8:1), not rely on the hero's scrim.
const overlayNav = renderToStaticMarkup(createElement(Navbar, { variant: "overlay", brand: "B", links: [] }));
assert.match(overlayNav, /bg-black\/55/, "overlay navbar has its own readable backing");
console.log("overlay nav ok");
