// Run: npx tsx src/components/puck-blocks/signatures.test.ts
// Signature layouts and blocks (docs/superpowers/specs/2026-11-22-restaurant-signatures-design.md):
// empty arrays, default props and old saved pages must all render cleanly.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ShowcaseHero, ShowcaseHeroConfig, type ShowcaseHeroProps } from "./ShowcaseHero";
import { Gallery, type GalleryProps } from "./Gallery";
import { Menu, type MenuProps } from "./Menu";
import { Manifesto, ManifestoConfig, type ManifestoProps } from "./Manifesto";
import { Courses, CoursesConfig, type CoursesProps } from "./Courses";
import { SplitScene, SplitSceneConfig, type SplitSceneProps } from "./SplitScene";
import { Bento, BentoConfig, type BentoProps } from "./Bento";
import { puckConfig } from "../../config/puck.config";

const html = <P extends object>(C: FunctionComponent<P>, p: P) => renderToStaticMarkup(createElement(C, p));

// --- ShowcaseHero: board / spotlight / poster ---
const hero: ShowcaseHeroProps = {
  badge: "B", heading: "H", subheading: "S", primaryLabel: "P", primaryHref: "/p", secondaryLabel: "", secondaryHref: "",
  images: [{ url: "https://x/y.jpg", alt: "A" }], tone: "default",
};
const board = html(ShowcaseHero, { ...hero, layout: "board", board: [{ name: "Cacio e pepe", price: "16 €" }, { name: "Vitello tonnato", price: "14 €" }] });
for (const s of ["Cacio e pepe", "16 €", "Vitello tonnato", "14 €"]) assert.ok(board.includes(s), `board shows ${s}`);
const emptyBoard = html(ShowcaseHero, { ...hero, layout: "board", board: [] });
assert.ok(!emptyBoard.includes("<ul"), "empty board: no list");
assert.ok(emptyBoard.includes(">H</h1>"), "empty board: heading still shown");
assert.ok(html(ShowcaseHero, { ...hero, layout: "spotlight" }).includes("sm:[writing-mode:vertical-rl]"), "spotlight: vertical name");
assert.ok(html(ShowcaseHero, { ...hero, layout: "poster" }).includes("rounded-t-full"), "poster: arched photo");
for (const layout of ["board", "spotlight", "poster"] as const) html(ShowcaseHero, { ...(ShowcaseHeroConfig.defaultProps as ShowcaseHeroProps), layout });
// Pages saved before this change (no `board`) render exactly as before.
const snap = JSON.parse(readFileSync(new URL("./hero.snap.json", import.meta.url), "utf8")) as Record<string, string>;
for (const layout of ["split", "overlay", "centered"] as const) assert.equal(html(ShowcaseHero, { ...hero, layout }), snap[layout], `${layout}: unchanged markup`);
console.log("hero signatures ok");

// --- Gallery: notebook ---
const pic = (n: number, note = "") => ({ url: `https://x/${n}.jpg`, caption: `Photo ${n}`, note });
const nb = html(Gallery, { heading: "Carnet", intro: "", layout: "notebook", tone: "default", images: [pic(1, "Marché d'Aligre : 4 bottes de cime di rapa"), pic(2), pic(3, "Ragù : 6 h, pas moins"), pic(4), pic(5)] } as GalleryProps);
const spans = ["lg:col-span-4 lg:row-span-2", "lg:col-span-2 lg:row-span-1", "lg:col-span-2 lg:row-span-2"].filter((c) => nb.includes(c));
assert.ok(spans.length >= 3, `notebook: >= 3 print sizes (${spans.length})`);
for (const n of ["Marché d'Aligre", "Ragù : 6 h"]) assert.ok(nb.includes(n.replace("'", "&#x27;")), `notebook note ${n}`);
assert.equal((nb.match(/data-note/g) ?? []).length, 2, "notebook: one slip per non-empty note");
assert.match(nb, /rotate-/, "notebook: tilted prints");
const nbBare = html(Gallery, { heading: "Carnet", intro: "", layout: "notebook", tone: "default", images: [pic(1)] } as GalleryProps);
assert.ok(!nbBare.includes("data-note"), "notebook: no slip without a note");

// --- Menu: ticket ---
const dish = (section: string, name: string, price: string) => ({ section, name, description: "", price, allergens: "", pairing: "", image: "" });
const menu: MenuProps = { eyebrow: "", heading: "Au comptoir", intro: "", layout: "ticket", footnote: "", tone: "default",
  items: [dish("Sortie du four · 7 h", "Miche de seigle", "6,40 €"), dish("Sortie du four · 7 h", "Baguette", "1,30 €"), dish("Le soir", "Côte de cochon", "24 €")] };
const ticket = html(Menu, menu);
assert.ok(ticket.includes("font-mono") && ticket.includes("tabular-nums"), "ticket: mono + tabular prices");
assert.ok(ticket.indexOf("Sortie du four") < ticket.indexOf("Le soir"), "ticket: sections in first-seen order");
assert.equal((ticket.match(/Sortie du four/g) ?? []).length, 1, "ticket: one header per section");
const emptyTicket = html(Menu, { ...menu, items: [] });
assert.ok(emptyTicket.includes("Au comptoir") && !emptyTicket.includes("<ul"), "ticket: empty list renders header only");
console.log("notebook + ticket ok");

// --- Manifesto ---
const mani: ManifestoProps = { lines: [{ text: "Pain." }, { text: "Feu." }, { text: "7 h – 23 h." }], sub: "S", ctaLabel: "Venir", ctaHref: "/contact", ticker: [{ text: "Seigle 7 h 10" }, { text: "Baguette 7 h 40" }], tone: "default" };
const m = html(Manifesto, mani);
assert.equal((m.match(/<h1/g) ?? []).length, 1, "manifesto: one h1");
for (const l of mani.lines) assert.ok(m.includes(`<span class="block">${l.text}</span>`), `manifesto line ${l.text}`);
assert.equal((m.match(/Seigle 7 h 10/g) ?? []).length, 2, "ticker items duplicated for the loop");
assert.match(m, /<div aria-hidden="true" class="site-ticker-copy[^"]*">.*Seigle 7 h 10/, "second ticker copy is aria-hidden");
assert.ok(!html(Manifesto, { ...mani, ticker: [] }).includes("site-ticker"), "no ticker when empty");
const noLines = html(Manifesto, { ...mani, lines: [] });
assert.ok(!noLines.includes("<h1") && noLines.includes(">S<"), "no lines: no h1, sub still shown");
html(Manifesto, ManifestoConfig.defaultProps as ManifestoProps);
assert.ok("Manifesto" in puckConfig.components && puckConfig.categories!.Hero.components!.includes("Manifesto"), "Manifesto registered in Hero");
console.log("manifesto ok");

// --- Courses ---
const course = (name: string, producer = "", origin = "") => ({ name, note: "N", producer, origin });
const crs: CoursesProps = { eyebrow: "", heading: "Le menu", intro: "", footnote: "", tone: "default",
  courses: [course("Pain de seigle, beurre fumé", "Ferme Vanderstraeten", "Tielt-Winge"), course("Huître, oseille"), course("Cabillaud, beurre noisette")] };
const c = html(Courses, crs);
assert.equal((c.match(/<li/g) ?? []).length, 3, "courses: one li per course");
for (const n of ["01", "02", "03"]) assert.ok(c.includes(`>${n}<`), `course number ${n}`);
assert.equal((c.match(/lg:ml-auto/g) ?? []).length, 1, "courses: every second course sits on the right at lg");
assert.ok(c.includes("Ferme Vanderstraeten · Tielt-Winge"), "producer · origin");
assert.ok(!html(Courses, { ...crs, courses: [] }).includes("<ol"), "courses: empty -> no list");
html(Courses, CoursesConfig.defaultProps as CoursesProps);
assert.ok(puckConfig.categories!.Restaurant.components!.includes("Courses"), "Courses registered in Restaurant");
console.log("courses ok");

// --- SplitScene ---
const scene: SplitSceneProps = { heading: "Le comptoir", image: "https://x/bar.jpg", imageAlt: "Comptoir", side: "left", ctaLabel: "", ctaHref: "", tone: "default",
  items: [{ title: "12 places", body: "B" }, { title: "40 sakés", body: "B" }] };
const sc = html(SplitScene, scene);
assert.match(sc, /lg:sticky lg:top-0/, "splitscene: sticky photo at lg");
assert.ok(!sc.includes("lg:order-2"), "splitscene left: photo first");
assert.ok(html(SplitScene, { ...scene, side: "right" }).includes("lg:order-2"), "splitscene right: photo second");
assert.ok(!html(SplitScene, { ...scene, items: [] }).includes("<ol"), "splitscene: empty -> no list");
assert.ok(!html(SplitScene, { ...scene, image: "" }).includes("<img"), "splitscene: no image -> no img");
html(SplitScene, SplitSceneConfig.defaultProps as SplitSceneProps);

// --- Bento ---
const tile = (time: string, image = "") => ({ time, title: `T ${time}`, body: "B", dish: "D", image });
const bento: BentoProps = { eyebrow: "", heading: "Une journée", tone: "default", tiles: [tile("7 h", "https://x/a.jpg"), tile("12 h"), tile("19 h"), tile("23 h")] };
const tiles = html(Bento, bento).split("<li").slice(1);
assert.equal(tiles.length, 4, "bento: 4 tiles");
assert.match(tiles[0], /lg:col-span-2 lg:row-span-2/, "bento: tile 1 is the 2x2 anchor");
assert.match(tiles[1], /lg:row-span-2/, "bento: tile 2 tall");
assert.match(tiles[2], /lg:col-span-2/, "bento: tile 3 wide");
assert.match(tiles[3], /bg-primary/, "bento: tile 4 inverse");
assert.match(html(Bento, { ...bento, tiles: [tile("7 h")] }), /lg:col-span-2 lg:row-span-2/, "bento: single tile is still the anchor");
assert.ok(!html(Bento, { ...bento, tiles: [] }).includes("<ul"), "bento: empty -> no grid");
html(Bento, BentoConfig.defaultProps as BentoProps);
for (const b of ["SplitScene", "Bento"] as const) assert.ok(puckConfig.categories!.Features.components!.includes(b), `${b} registered in Features`);
console.log("splitscene + bento ok");

// --- Final review fixes ---
// Reduced motion: the static ticker run must wrap, or overflow:hidden cuts every item after the first.
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
const reduceBlock = css.slice(css.indexOf(".site-ticker-track { width: auto"));
assert.match(reduceBlock.slice(0, 400), /\.site-ticker-run \{[^}]*flex-wrap: wrap/, "reduced motion: ticker run wraps");
assert.match(m, /class="site-ticker-run flex"/, "ticker run carries the wrap hook class");
// Notebook on mobile (2 cols): print 4 spans both columns so no half row is left empty.
const nbFigs = nb.split("<figure").slice(1);
assert.match(nbFigs[3], /class="[^"]*(^|\s)col-span-2\s/, "notebook: 4th print full width on mobile");
// No photo -> no empty half: grid columns only when an image exists.
assert.ok(!html(SplitScene, { ...scene, image: "" }).includes("lg:grid-cols-2"), "splitscene without image: single column");
assert.ok(!html(ShowcaseHero, { ...hero, layout: "board", images: [{ url: "", alt: "" }], board: [] }).includes("lg:grid-cols-[1fr_1.15fr]"), "board without image: single column");
assert.ok(!html(ShowcaseHero, { ...hero, layout: "editorial", images: [] }).includes("lg:grid-cols-5"), "editorial without image: single column");
// Bento at sm (2 cols): wide tile spans 2 and the grid is dense, so no empty cell.
const bentoHtml = html(Bento, bento);
assert.match(bentoHtml, /<ul class="[^"]*grid-flow-dense/, "bento: dense grid");
assert.match(bentoHtml.split("<li").slice(1)[2], /sm:col-span-2/, "bento: wide tile spans 2 at sm");
// New chalkboard lines show up immediately in the editor.
const boardField = ShowcaseHeroConfig.fields!.board as { defaultItemProps?: { name?: string } };
assert.ok(boardField.defaultItemProps?.name, "board: new lines have a default name");
console.log("review fixes ok");
